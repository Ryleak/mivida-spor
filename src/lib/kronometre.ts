import { z } from 'zod';
import { UYGULAMA } from './kimlik';
import { gunEkle } from './tarih';

/** Geri sayımda gösterilen süre: 3,5. */
export const saniyeYaz = (sn: number): string =>
  sn.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const KRONOMETRE_ANAHTARI = `${UYGULAMA.id}:antrenman`;

/**
 * Süren antrenmanın saati. Sayılan değil başlangıç anı saklanır; ekran değişse ya da
 * telefon uygulamayı kapatsa da süre doğru kalır.
 */
const sema = z.object({
  tarih: z.string(),
  /** Çalışıyorsa başladığı an, ms. */
  baslangic: z.number().nullable(),
  /** Duraklatılana kadar geçen, ms. */
  birikmis: z.number().min(0),
  /** Dinlenmenin biteceği an, ms. */
  bitis: z.number().nullable(),
  /** Dinlenmenin toplam uzunluğu, ms; kalan çizgisi buna göre dolar. */
  uzunluk: z.number().optional(),
  /** Duraklatılınca dinlenmeden kalan, ms; sürünce kaldığı yerden sayar. */
  kalan: z.number().positive().optional(),
  /** Süreyle yapılan hareketin sayımı; dolunca seti işaretlenir. */
  is: z.object({ anahtar: z.string(), bitis: z.number(), uzunluk: z.number() }).nullish(),
});
export type Kronometre = z.infer<typeof sema>;

export const sifirla = (tarih: string): Kronometre => ({
  tarih,
  baslangic: null,
  birikmis: 0,
  bitis: null,
});

/** Başka günden kalan ya da bozuk kayıt sıfırdan başlar. */
export function kronometreOku(yazi: string | null, tarih: string): Kronometre {
  try {
    const k = sema.parse(JSON.parse(yazi ?? ''));
    if (k.tarih === tarih) return k;
  } catch {
    // Kayıt yok ya da bozuk.
  }
  return sifirla(tarih);
}

/** Bu kadar uzun süredir çalışan saat unutulmuş sayılır. */
const UNUTULAN_MS = 4 * 60 * 60_000;

/** Kaydın yazılacağı gün: gece yarısını geçen antrenman başladığı günde sürer, ikiye bölünmez. */
export function kayitGunu(yazi: string | null, bugun: string, simdi: number): string {
  const dun = gunEkle(bugun, -1);
  const { baslangic } = kronometreOku(yazi, dun);
  return baslangic !== null && simdi - baslangic < UNUTULAN_MS ? dun : bugun;
}

export const gecenSaniye = (k: Kronometre, simdi: number): number =>
  Math.max(0, Math.floor((k.birikmis + (k.baslangic === null ? 0 : simdi - k.baslangic)) / 1000));

export const baslat = (k: Kronometre, simdi: number): Kronometre =>
  k.baslangic === null ? { ...k, baslangic: simdi } : k;

export const duraklat = (k: Kronometre, simdi: number): Kronometre =>
  k.baslangic === null
    ? k
    : { ...k, baslangic: null, birikmis: k.birikmis + Math.max(0, simdi - k.baslangic) };

/** Antrenmanla birlikte dinlenmeyi de durdurur; süren hareket sayımı bırakılır. */
export function durdur(k: Kronometre, simdi: number): Kronometre {
  const kalan = k.bitis === null ? 0 : k.bitis - simdi;
  return {
    ...duraklat(k, simdi),
    bitis: null,
    is: null,
    kalan: kalan > 0 ? kalan : undefined,
  };
}

/** Durduğu yerden sürdürür; dinlenmeden kalan varsa o da sayar. */
export const surdur = (k: Kronometre, simdi: number): Kronometre => ({
  ...baslat(k, simdi),
  bitis: k.kalan === undefined ? k.bitis : simdi + k.kalan,
  kalan: undefined,
});

/** Dinlenmeyi uzatır ya da kısaltır; sıfırın altına inmez. */
export function dinlenmeyiAyarla(k: Kronometre, fark: number, simdi: number): Kronometre {
  if (k.bitis === null) return k;
  // Süresi dolmuşsa eklenen süre şimdiden başlar.
  const bitis = Math.max(simdi, Math.max(k.bitis, simdi) + fark);
  return { ...k, bitis, uzunluk: Math.max((k.uzunluk ?? 0) + fark, bitis - simdi) };
}

/** "1:05"; bir saati geçince "1:02:05". */
export function sureKisa(sn: number): string {
  const s = Math.max(0, Math.floor(sn));
  const iki = (n: number) => String(n).padStart(2, '0');
  const [sa, dk] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60)];
  return sa > 0 ? `${sa}:${iki(dk)}:${iki(s % 60)}` : `${dk}:${iki(s % 60)}`;
}
