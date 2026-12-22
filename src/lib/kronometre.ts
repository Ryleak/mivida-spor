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
