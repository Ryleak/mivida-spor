import { useEffect, useState } from 'preact/hooks';
import type { Ayar } from '../lib/ayar';
import { KRONOMETRE_ANAHTARI, kronometreOku, type Kronometre } from '../lib/kronometre';

const dinleyiciler = new Set<() => void>();
// Depolama kapalıysa süre yalnız bellekte tutulur.
let bellek: string | null = null;
const oku = (tarih: string): Kronometre => {
  try {
    return kronometreOku(localStorage.getItem(KRONOMETRE_ANAHTARI) ?? bellek, tarih);
  } catch {
    return kronometreOku(bellek, tarih);
  }
};

/** Antrenman saati; bütün ekranlarda aynıdır. */
export function useKronometre(
  tarih: string,
): [Kronometre, (f: (k: Kronometre) => Kronometre) => void] {
  const [, ciz] = useState(0);
  useEffect(() => {
    const f = () => ciz((n) => n + 1);
    dinleyiciler.add(f);
    return () => {
      dinleyiciler.delete(f);
    };
  }, []);
  return [
    oku(tarih),
    (f) => {
      bellek = JSON.stringify(f(oku(tarih)));
      try {
        localStorage.setItem(KRONOMETRE_ANAHTARI, bellek);
      } catch {
        // Yer yoksa bellektekiyle sürer.
      }
      for (const d of dinleyiciler) d();
    },
  ];
}

let ses: AudioContext | null = null;
/** Tarayıcı sesi yalnız dokunuşla açar; sete dokununca hazırlanır. */
export function sesiHazirla() {
  try {
    ses ??= new AudioContext();
    if (ses.state !== 'running') void ses.resume();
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

let sonCalan = 0;
/** Aynı sürenin bitişini iki ekran birden bildirse de bir kez çalar; geç kalan hiç çalmaz. */
export function birKezCal(bitis: number, ayar: Pick<Ayar, 'ses' | 'titresim'>) {
  if (sonCalan === bitis || Date.now() - bitis > 3000) return;
  sonCalan = bitis;
  cal(ayar);
}

/** Dolan dinlenme bu kadar beklerse unutulmuş sayılır. */
const UNUTULDU_MS = 15 * 60_000;

/** Set arası dinlenme ve süreyle yapılan hareketin sayımı; alt çubuğun içinde durur, ekran değişse de saymayı sürdürür. */
export default function DinlenmeSayaci({ bugun, ayar }: { bugun: string; ayar: Ayar }) {
  const [{ bitis: dinlenme, uzunluk: dinlenmeBoyu, baslangic, is }, yaz] = useKronometre(bugun);
  const bitis = is?.bitis ?? dinlenme;
  const uzunluk = is?.uzunluk ?? dinlenmeBoyu;
  const [, ciz] = useState(0);
  useEffect(() => {
    if (bitis === null) return;
    const say = () => {
      const ms = bitis - Date.now();
      ciz((n) => n + 1);
      // Süre dolunca çubuk kapanmaz, fazlasını sayar; sete ne zaman geçileceği kullanıcınındır.
      if (ms < -UNUTULDU_MS && !is) yaz((k) => (k.bitis === bitis ? { ...k, bitis: null } : k));
      if (ms <= 0) birKezCal(bitis, ayar);
    };
    say();
    const z = setInterval(say, 250);
    return () => clearInterval(z);
  }, [bitis, ayar.ses, ayar.titresim]);

  const acik = bitis !== null || (ayar.ekranAcik && baslangic !== null);
  useEffect(() => {
    // Ekran kapanırsa ses çalamaz; dinlenirken açık tutulur.
    if (!acik || !('wakeLock' in navigator)) return;
    let kilit: WakeLockSentinel | null = null;
    let bitti = false;
    const al = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const k = await navigator.wakeLock.request('screen');
        if (bitti) void k.release();
        else kilit = k;
      } catch {
        // Pil tasarrufunda izin verilmeyebilir.
      }
    };
    const gorundu = () => void al();
    gorundu();
    document.addEventListener('visibilitychange', gorundu);
    return () => {
      bitti = true;
      document.removeEventListener('visibilitychange', gorundu);
      void kilit?.release();
    };
  }, [acik]);

  if (bitis === null) return null;
  const kalan = Math.ceil((bitis - Date.now()) / 1000);
  const doldu = kalan <= 0;
  const sn = Math.abs(kalan);
  const oran = uzunluk ? Math.min(1, Math.max(0, (bitis - Date.now()) / uzunluk)) : 0;
  return (
    <div class={`sayac ${doldu ? 'doldu' : ''}`} role="timer">
      <i class="sayac-kalan" aria-hidden="true" style={{ transform: `scaleX(${oran})` }} />
      <span>{doldu ? 'Doldu' : is ? 'Süre' : 'Dinlen'}</span>
      <b>
        {doldu && '+'}
        {Math.floor(sn / 60)}:{String(sn % 60).padStart(2, '0')}
      </b>
      {is ? (
        <>
          <button type="button" onClick={() => yaz((k) => ({ ...k, is: null }))}>
            Vazgeç
          </button>
          {/* Seti Spor ekranı işaretler; başka ekrandaysa oraya döner. */}
          <a
            href="#spor"
            onClick={() => {
              if (doldu) return;
              // Elle bitirilen süre için ses çalmaz.
              const simdi = Date.now();
              sonCalan = simdi;
              yaz((k) => (k.is ? { ...k, is: { ...k.is, bitis: simdi } } : k));
            }}
          >
            Tamam
          </a>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() =>
              yaz((k) => {
                const yeni = Math.max(bitis, Date.now()) + 15_000;
                return {
                  ...k,
                  bitis: yeni,
                  uzunluk: Math.max((k.uzunluk ?? 0) + (doldu ? 0 : 15_000), yeni - Date.now()),
                };
              })
            }
          >
            +15 sn
          </button>
          <button type="button" onClick={() => yaz((k) => ({ ...k, bitis: null }))}>
            {doldu ? 'Tamam' : 'Geç'}
          </button>
        </>
      )}
    </div>
  );
}
