import { useEffect, useState } from 'preact/hooks';
import type { Ayar } from '../lib/ayar';
import {
  dinlenmeyiAyarla,
  KRONOMETRE_ANAHTARI,
  kronometreOku,
  sureKisa,
  type Kronometre,
} from '../lib/kronometre';
import { bildirimiKaldir, birKezCal, calmadanGec, kilitliBaslat, kilitliDurdur } from './ses';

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

/** Dolan dinlenme bu kadar beklerse unutulmuş sayılır. */
const UNUTULDU_MS = 15 * 60_000;

/**
 * Set arası dinlenme ve süreyle yapılan hareketin sayımı; alt çubuğun içinde durur, ekran değişse
 * de saymayı sürdürür. İdman ekranında görünmez ama sesi, bildirimi ve ekran kilidini o yürütür.
 */
export default function DinlenmeSayaci({ bugun, ayar }: { bugun: string; ayar: Ayar }) {
  const [{ bitis: dinlenme, uzunluk: dinlenmeBoyu, baslangic, is }, yaz] = useKronometre(bugun);
  const bitis = is?.bitis ?? dinlenme;
  const uzunluk = is?.uzunluk ?? dinlenmeBoyu;
  const bittiYazisi = is ? 'Süre doldu' : 'Dinlenme bitti';
  const [, ciz] = useState(0);
  // Zamanlayıcıdan önce kurulur; süre dolduğunda dosyanın çaldığı bilinsin.
  useEffect(() => {
    if (bitis === null || !ayar.kilitli || !ayar.ses) return;
    kilitliBaslat(bitis, is ? 'Süre' : 'Dinlenme');
    return kilitliDurdur;
  }, [bitis, ayar.kilitli, ayar.ses]);
  useEffect(() => {
    const kaldir = () => {
      if (document.visibilityState === 'visible') void bildirimiKaldir();
    };
    kaldir();
    document.addEventListener('visibilitychange', kaldir);
    return () => document.removeEventListener('visibilitychange', kaldir);
  }, [bitis]);
  useEffect(() => {
    if (bitis === null) return;
    const say = () => {
      const ms = bitis - Date.now();
      ciz((n) => n + 1);
      // Süre dolunca çubuk kapanmaz, fazlasını sayar; sete ne zaman geçileceği kullanıcınındır.
      if (ms < -UNUTULDU_MS && !is) yaz((k) => (k.bitis === bitis ? { ...k, bitis: null } : k));
      if (ms <= 0) birKezCal(bitis, ayar, bittiYazisi);
    };
    say();
    const z = setInterval(say, 250);
    return () => clearInterval(z);
  }, [bitis, ayar.ses, ayar.titresim, ayar.bildirim]);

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
        {sureKisa(sn)}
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
              calmadanGec(simdi);
              yaz((k) => (k.is ? { ...k, is: { ...k.is, bitis: simdi } } : k));
            }}
          >
            Tamam
          </a>
        </>
      ) : (
        <>
          <button type="button" onClick={() => yaz((k) => dinlenmeyiAyarla(k, 15_000, Date.now()))}>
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
