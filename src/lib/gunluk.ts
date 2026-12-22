import { z } from 'zod';
import type { Durum } from './depo';
import { gununTakviyesi, idmanGunuMu, takviyeOku, type TakviyeZamani } from './program';
import { alimMiktari, takviyeAnahtari } from './takviye';
import { gunEkle } from './tarih';

/** Bir günde yapılanlar. */
export const gunKaydiSemasi = z.looseObject({
  /** Hareket → tamamlanan set sayısı. */
  setler: z.record(z.string(), z.number()).optional(),
  /** Hareket → o günün en ağır seti; setKg'den önceki kayıtlarda tek ağırlık budur. */
  kg: z.record(z.string(), z.number()).optional(),
  /** Hareket → her setin ağırlığı. */
  setKg: z.record(z.string(), z.array(z.number().min(0))).optional(),
  /** Hareket → her setin tekrarı; bilinmeyen 0. */
  tekrar: z.record(z.string(), z.array(z.number().int().min(0))).optional(),
  /** O günkü antrenmanın adı, süresi (sn) ve eksik setle de olsa bitirilip bitirilmediği. */
  antrenman: z
    .looseObject({
      ad: z.string().optional(),
      sn: z.number().min(0).optional(),
      bitti: z.boolean().optional(),
      /** Programın hangi günü yapıldı (0 pazar); yoksa tarihin kendi günü. */
      gun: z.number().int().min(0).max(6).optional(),
      /** Yalnız o gün için değiştirilen idman metni; program aynı kalır. */
      metin: z.string().optional(),
    })
    .optional(),
  takviye: z.array(z.string()).optional(),
  /** Takviye zamanı → işaretlenince stoktan gerçekten düşen miktarlar; geri alınca bu kadar konur. */
  takviyeDusen: z.record(z.string(), z.record(z.string(), z.number().min(0))).optional(),
});
export type GunKaydi = z.infer<typeof gunKaydiSemasi>;

export const gunKaydi = (d: Durum, tarih: string): GunKaydi => d.gunluk?.[tarih] ?? {};

export const gunYaz = (d: Durum, tarih: string, yeni: Partial<GunKaydi>): Durum => ({
  ...d,
  gunluk: { ...d.gunluk, [tarih]: { ...gunKaydi(d, tarih), ...yeni } },
});

/** Bu harekette en son yazılan ağırlık. */
export function sonKg(d: Durum, anahtar: string, tarih: string): number | null {
  const gunler = Object.keys(d.gunluk ?? {})
    .filter((t) => t <= tarih)
    .sort()
    .reverse();
  for (const t of gunler) {
    const kg = d.gunluk?.[t]?.kg?.[anahtar];
    if (kg !== undefined) return kg;
  }
  return null;
}

/** Bu hareketin bugünden önceki son kaydı: ağırlık, yapılan set, tekrarlar ve tarih. */
export function oncekiKayit(
  d: Durum,
  anahtar: string,
  bugun: string,
): { tarih: string; kg: number; set: number; tekrar: number[] } | null {
  const gunler = Object.keys(d.gunluk ?? {})
    .filter((t) => t < bugun)
    .sort()
    .reverse();
  for (const tarih of gunler) {
    const g = d.gunluk?.[tarih];
    const kg = g?.kg?.[anahtar];
    const tekrar = g?.tekrar?.[anahtar] ?? [];
    if ((kg !== undefined && kg > 0) || tekrar.some((n) => n > 0))
      return { tarih, kg: kg ?? 0, set: g?.setler?.[anahtar] ?? 0, tekrar };
  }
  return null;
}

/** Takviye zamanını işaretler ya da geri alır; sayılan stoktan bir alım düşer ya da geri konur. */
export function takviyeIsaretle(d: Durum, tarih: string, zaman: string, icerik: string[]): Durum {
  const { takviye: alinan = [], takviyeDusen } = gunKaydi(d, tarih);
  const geri = alinan.includes(zaman);
  const stok = { ...d.takviyeStok };
  const yuvarla = (n: number) => Math.round(n * 10) / 10;
  const kayitli = takviyeDusen?.[zaman];
  const dusen: Record<string, number> = {};
  for (const x of icerik) {
    const k = takviyeAnahtari(x);
    const kalan = stok[k];
    if (kalan === undefined) continue;
    const n = alimMiktari(d, x);
    if (geri) {
      // Eski kayıtta düşen miktar yazmaz; o zaman bir alım geri konur.
      if (!kayitli) stok[k] = yuvarla(kalan + n);
      continue;
    }
    // Elde kalandan fazlası düşmez; geri alınca olmayan hap eklenmesin.
    const dus = Math.min(kalan, n);
    stok[k] = yuvarla(kalan - dus);
    dusen[k] = yuvarla((dusen[k] ?? 0) + dus);
  }
  if (geri)
    for (const [k, n] of Object.entries(kayitli ?? {}))
      if (stok[k] !== undefined) stok[k] = yuvarla(stok[k] + n);
  const digerleri = Object.fromEntries(
    Object.entries(takviyeDusen ?? {}).filter(([z]) => z !== zaman),
  );
  return gunYaz({ ...d, takviyeStok: stok }, tarih, {
    takviye: geri ? alinan.filter((z) => z !== zaman) : [...alinan, zaman],
    takviyeDusen: geri ? digerleri : { ...digerleri, [zaman]: dusen },
  });
}

/** O gün alınacak zamanlar ve alınmayanlar; `gun` yapılan idmanın programdaki günüdür. */
export function takviyeDurumu(
  d: Durum,
  tarih: string,
  gun: number,
): { hepsi: TakviyeZamani[]; kalan: TakviyeZamani[] } {
  const hepsi = gununTakviyesi(takviyeOku(d.program?.takviye ?? ''), idmanGunuMu(d.program, gun));
  const alinan = gunKaydi(d, tarih).takviye ?? [];
  return { hepsi, kalan: hepsi.filter((z) => !alinan.includes(z.ad)) };
}

/** Takviyesini işaretlemeyi bırakana dün sorulmaz; son bir haftada işareti olana sorulur. */
export const takviyeIzliyor = (d: Durum, bugun: string): boolean =>
  Array.from({ length: 7 }, (_, i) => gunEkle(bugun, -1 - i)).some(
    (t) => (gunKaydi(d, t).takviye ?? []).length > 0,
  );
