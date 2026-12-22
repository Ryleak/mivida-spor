import { z } from 'zod';
import type { Durum } from './depo';
import { sporOku } from './program';
import { gunEkle } from './tarih';

export const OLCULER = {
  kilo: ['Kilo', 'kg'],
  bel: ['Bel', 'cm'],
  kalca: ['Kalça', 'cm'],
  gogus: ['Göğüs', 'cm'],
  omuz: ['Omuz', 'cm'],
  sagKol: ['Sağ kol', 'cm'],
  solKol: ['Sol kol', 'cm'],
  bacak: ['Bacak', 'cm'],
} as const;
export type Olcu = keyof typeof OLCULER;

/** Tarih → ölçü → değer. */
export const olcumlerSemasi = z.record(z.string(), z.record(z.string(), z.number().positive()));
export type Olcum = Partial<Record<Olcu, number>>;

export interface Nokta {
  tarih: string;
  deger: number;
}

const sirala = (l: Nokta[]) => l.sort((a, b) => a.tarih.localeCompare(b.tarih));

export const olcuSerisi = (d: Durum, olcu: Olcu): Nokta[] =>
  sirala(
    Object.entries(d.olcumler ?? {}).flatMap(([tarih, o]) => {
      const deger = o[olcu];
      return deger === undefined ? [] : [{ tarih, deger }];
    }),
  );

/** Hareket anahtarı → programda yazılan adı. */
export function hareketAdlari(d: Durum): Map<string, string> {
  const ad = new Map<string, string>();
  for (const metin of Object.values(d.program?.spor ?? {}))
    for (const h of sporOku(metin).hareketler)
      ad.set(h.anahtar, h.adlar.map((x) => x.ad).join(' + '));
  return ad;
}

/** Hareketlerin ağırlık geçmişi; en son çalışılan başta. */
export function agirlikSerileri(d: Durum): { anahtar: string; ad: string; seri: Nokta[] }[] {
  const ad = hareketAdlari(d);
  const seriler = new Map<string, Nokta[]>();
  for (const [tarih, g] of Object.entries(d.gunluk ?? {}))
    for (const [k, deger] of Object.entries(g.kg ?? {}))
      if (deger > 0) seriler.set(k, [...(seriler.get(k) ?? []), { tarih, deger }]);
  return [...seriler]
    .map(([k, l]) => ({ anahtar: k, ad: ad.get(k) ?? k, seri: sirala(l) }))
    .sort((a, b) => (b.seri.at(-1)?.tarih ?? '').localeCompare(a.seri.at(-1)?.tarih ?? ''));
}

/** Haftanın pazartesisi; `kaydir` -1 ise geçen hafta. */
export function haftaBasi(bugun: string, kaydir = 0): string {
  const g = new Date(`${bugun}T00:00:00Z`).getUTCDay();
  return gunEkle(bugun, -((g + 6) % 7) + kaydir * 7);
}

export function haftaOzeti(d: Durum, bas: string) {
  const gunler = Array.from({ length: 7 }, (_, i) => {
    const tarih = gunEkle(bas, i);
    const g = d.gunluk?.[tarih];
    return {
      tarih,
      set: Object.values(g?.setler ?? {}).reduce((t, n) => t + n, 0),
    };
  });
  return {
    gunler,
    antrenman: gunler.filter((g) => g.set > 0).length,
    set: gunler.reduce((t, g) => t + g.set, 0),
  };
}

/** Aynı günün ölçüleri birleşir. */
export const olcumYaz = (d: Durum, tarih: string, o: Olcum): Durum => ({
  ...d,
  olcumler: { ...d.olcumler, [tarih]: { ...d.olcumler?.[tarih], ...o } },
});

export function olcumSil(d: Durum, tarih: string): Durum {
  const olcumler = Object.fromEntries(
    Object.entries(d.olcumler ?? {}).filter(([t]) => t !== tarih),
  );
  return { ...d, olcumler };
}
