import type { Ayar } from '../lib/ayar';
import { UYGULAMA } from '../lib/kimlik';
import { yol } from '../lib/yol';
import { zilDosyasi } from '../lib/zil';

let ses: AudioContext | null = null;
let oynatici: HTMLAudioElement | null = null;
let calan: { bitis: number; adres: string } | null = null;

/** Tarayıcı sesi yalnız dokunuşla açar; sete dokununca hazırlanır. */
export function sesiHazirla() {
  oynatici ??= new Audio();
  try {
    // iPhone, uygulamaya geri dönünce eski ses bağlamını susturabiliyor; çalışmıyorsa yenisi açılır.
    if (ses && ses.state !== 'running') {
      void ses.close().catch(() => undefined);
      ses = null;
    }
    ses ??= new AudioContext();
    if (ses.state !== 'running') void ses.resume().catch(() => undefined);
  } catch {
    ses = null;
  }
}

/** Dinlenmenin dolduğunu bildirir; ayarda açılınca da örnek olarak çalar. */
export function cal({ ses: sesli, titresim }: Pick<Ayar, 'ses' | 'titresim'>) {
  if (titresim) navigator.vibrate?.([200, 100, 200]);
  if (!sesli || ses?.state !== 'running') return;
  for (const i of [0, 1, 2]) {
    const t = ses.currentTime + i * 0.25;
    const o = ses.createOscillator();
    const g = ses.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g);
    g.connect(ses.destination);
    o.start(t);
    o.stop(t + 0.2);
  }
}

/** Geri sayımı ses dosyası olarak başlatır; kilit ekranında kalan süresiyle görünür. */
export function kilitliBaslat(bitis: number, baslik: string) {
  kilitliDurdur();
  const kalan = bitis - Date.now();
  if (kalan <= 0) return;
  oynatici ??= new Audio();
  const adres = URL.createObjectURL(new Blob([zilDosyasi(kalan)], { type: 'audio/wav' }));
  calan = { bitis, adres };
  oynatici.src = adres;
  // İzin verilmezse uygulama açıkken çalan ses yine çalışır.
  void oynatici.play().catch(() => undefined);
  if ('mediaSession' in navigator)
    navigator.mediaSession.metadata = new MediaMetadata({
      title: baslik,
      artist: UYGULAMA.ad,
      artwork: [{ src: yol('ikon-512.png'), sizes: '512x512', type: 'image/png' }],
    });
}

export function kilitliDurdur() {
  if (!calan) return;
  oynatici?.pause();
  oynatici?.removeAttribute('src');
  URL.revokeObjectURL(calan.adres);
  calan = null;
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
}

/** iPhone'da yalnız ana ekrana eklenen uygulamada vardır. */
export const bildirimVar = (): boolean => 'Notification' in globalThis;
export const bildirimIzni = async (): Promise<boolean> =>
  bildirimVar() && (await Notification.requestPermission()) === 'granted';

const ETIKET = `${UYGULAMA.id}-sayac`;
const isci = () => navigator.serviceWorker?.getRegistration();

/** Uygulamaya dönülünce ya da yeni sayım başlayınca eski bildirim kalkar. */
export async function bildirimiKaldir() {
  if (!bildirimVar() || Notification.permission !== 'granted') return;
  for (const b of (await (await isci())?.getNotifications({ tag: ETIKET })) ?? []) b.close();
}

async function bildir(baslik: string, metin: string) {
  if (!bildirimVar() || Notification.permission !== 'granted') return;
  try {
    await bildirimiKaldir();
    await (
      await isci()
    )?.showNotification(baslik, {
      body: metin,
      tag: ETIKET,
      icon: yol('ikon-192.png'),
    });
  } catch {
    // Bildirim gösterilemezse ses ve ekran yeter.
  }
}

let sonCalan = 0;
/** Elle bitirilen süre için ses çalmaz. */
export const calmadanGec = (bitis: number) => {
  sonCalan = bitis;
};

/** Aynı sürenin bitişini iki ekran birden bildirse de bir kez çalar; geç kalan hiç çalmaz. */
export function birKezCal(
  bitis: number,
  ayar: Pick<Ayar, 'ses' | 'titresim' | 'bildirim'>,
  baslik: string,
) {
  if (sonCalan === bitis || Date.now() - bitis > 3000) return;
  sonCalan = bitis;
  // Dosya zaten çalıyorsa ikinci ses eklenmez.
  const dosyada = calan?.bitis === bitis && oynatici?.paused === false;
  cal({ ses: ayar.ses && !dosyada, titresim: ayar.titresim });
  if (ayar.bildirim && document.visibilityState === 'hidden')
    void bildir(baslik, 'Sıradaki sete geç.');
}
