import { z } from 'zod';
import type { Durum } from './depo';
import { duzle } from './metin';
import {
  HAFTA,
  idmanGunuMu,
  takviyeAdi,
  takviyeDozu,
  takviyeOku,
  type TakviyeBirimi,
} from './program';

/** Bu kadar günlük ya da daha az kalan takviye bitiyor sayılır. */
export const BITIYOR_GUN = 7;

export const TAKVIYE_BIRIMLERI: Record<TakviyeBirimi, { ad: string; kisa: string; adim: number }> =
  {
    adet: { ad: 'Hap, kapsül', kisa: 'adet', adim: 1 },
    g: { ad: 'Toz (gram)', kisa: 'g', adim: 10 },
    ml: { ad: 'Sıvı (ml)', kisa: 'ml', adim: 10 },
  };
export const takviyeBirimSemasi = z.enum(['adet', 'g', 'ml']);

export interface Takviye {
  ad: string;
  /** Programda ilk yazıldığı gibi. */
  yazi: string;
  birim: TakviyeBirimi;
  /** Günde kaç kez alınır. */
  kez: number;
  /** Bir alımda alınan miktar. */
  alim: number;
  /** Alındığı günde biten miktar. */
  gunluk: number;
  /** Elde kalan miktar; sayılmamışsa null. */
  doz: number | null;
  gun: number | null;
  /** Bir kutudaki miktar. */
  kutu: number | null;
}

export const takviyeAnahtari = (yazi: string): string => duzle(takviyeAdi(yazi));

const birimi = (d: Durum, k: string, yazi: string): TakviyeBirimi =>
  d.takviyeBirim?.[k] ?? takviyeDozu(yazi)?.birim ?? 'adet';

/** Bu yazılışla bir alımda düşülecek miktar: elle seçilen, yoksa programdaki, yoksa 1. */
export function alimMiktari(d: Durum, yazi: string): number {
  const k = takviyeAnahtari(yazi);
  const elle = d.takviyeAlim?.[k];
  if (elle !== undefined) return elle;
  const doz = takviyeDozu(yazi);
  return doz && doz.birim === birimi(d, k, yazi) ? doz.miktar : 1;
}

/** Programdaki takviyeler, stok anahtarıyla. */
export function takviyeRafi(d: Durum): Map<string, Takviye> {
  const raf = new Map<string, Takviye>();
  // Yalnız antrenman günü alınan, haftada o kadar gün biter.
  const idman = HAFTA.filter((g) => idmanGunuMu(d.program, g)).length / 7;
  const oran = { idman, dinlenme: 1 - idman, her: 1 };
  const ortalama = new Map<string, number>();
  const alimlar = takviyeOku(d.program?.takviye ?? '').flatMap((z) =>
    z.icerik.map((x) => ({ yazi: x, pay: oran[z.gun ?? 'her'] })),
  );
  for (const { yazi, pay } of alimlar) {
    const ad = takviyeAdi(yazi);
    const k = duzle(ad);
    const onceki = raf.get(k);
    const ilk = onceki?.yazi ?? yazi;
    const gunluk = (onceki?.gunluk ?? 0) + alimMiktari(d, yazi);
    const ort = (ortalama.get(k) ?? 0) + alimMiktari(d, yazi) * pay;
    ortalama.set(k, ort);
    const doz = d.takviyeStok?.[k] ?? null;
    raf.set(k, {
      ad: ad.charAt(0).toLocaleUpperCase('tr') + ad.slice(1),
      yazi: ilk,
      birim: birimi(d, k, ilk),
      kez: (onceki?.kez ?? 0) + 1,
      alim: alimMiktari(d, ilk),
      gunluk,
      doz,
      gun: doz === null || ort <= 0 ? null : Math.floor(doz / ort),
      kutu: d.takviyeKutu?.[k] ?? null,
    });
  }
  return raf;
}

const yuvarla = (n: number) => Math.max(0, Math.round(n * 10) / 10);

export function dozYaz(d: Durum, k: string, doz: number): Durum {
  return { ...d, takviyeStok: { ...d.takviyeStok, [k]: yuvarla(doz) } };
}

export function kutuEkle(d: Durum, k: string, kac = 1): Durum {
  return dozYaz(d, k, (d.takviyeStok?.[k] ?? 0) + (d.takviyeKutu?.[k] ?? 0) * kac);
}

export const alimYaz = (d: Durum, k: string, n: number): Durum => ({
  ...d,
  takviyeAlim: { ...d.takviyeAlim, [k]: yuvarla(n) },
});

/** Birim değişince eski sayılar anlamını yitirir; kalan, kutu ve alım sıfırdan girilir. */
export function birimYaz(d: Durum, k: string, birim: TakviyeBirimi): Durum {
  const sil = (r: Record<string, number> | undefined) =>
    Object.fromEntries(Object.entries(r ?? {}).filter(([x]) => x !== k));
  return {
    ...d,
    takviyeBirim: { ...d.takviyeBirim, [k]: birim },
    takviyeStok: sil(d.takviyeStok),
    takviyeKutu: sil(d.takviyeKutu),
    takviyeAlim: sil(d.takviyeAlim),
  };
}
