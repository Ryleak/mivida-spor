import type { Durum } from './depo';
import { hareketAdlari } from './gelisim';
import { hareketBul, KAS_ETIKETLERI, type KasGrubu } from './hareketler';
import { duzle } from './metin';
import { gunEkle } from './tarih';

/** Stüdyoda olmayan hareketin asıl çalıştırdığı kas, adından. */
const ADDAN: [RegExp, KasGrubu[]][] = [
  [/\b(sinav|bench|chest|gogus|push up|dips?)\b/, ['chest']],
  [/\b(barfiks|row|pull|cekis|sirt)\b/, ['back']],
  [/\b(deadlift|good morning)\b/, ['hamstrings', 'glutes']],
  [/\b(lunge|squat|leg press|step up)\b/, ['quads', 'glutes']],
  [/\b(kopru|bridge|kickback)\b/, ['glutes']],
  [/\b(plank|crunch|mekik|karin|core|pallof)\b/, ['abs']],
  [/\b(omuz|shoulder|overhead press|military press)\b/, ['delts']],
  [/\btriceps\b/, ['triceps']],
  [/\b(biceps|curl)\b/, ['biceps']],
  [/\b(calf|baldir)\b/, ['calves']],
];
const CALISMA_DEGIL = /isinma|soguma|esneme|esnetme|germe|mobilite|yuruyus|kosu|bisiklet/;

/** Hareketin asıl çalıştırdığı kaslar; bilinmiyorsa boş. */
export function kaslari(ad: string): readonly KasGrubu[] {
  const d = duzle(ad);
  if (CALISMA_DEGIL.test(d)) return [];
  return hareketBul(d)?.birincil ?? ADDAN.find(([r]) => r.test(d))?.[1] ?? [];
}

/** "Ön Bacak (Quads)" → "Ön Bacak". */
export const kasAdi = (k: KasGrubu): string => KAS_ETIKETLERI[k].replace(/\s*\(.*$/, '');

/** Haftada kas başına yapılan set; yalnız asıl çalışan kas sayılır, çalışılmayan 0 görünür. */
export function haftaninKaslari(d: Durum, bas: string): { kas: KasGrubu; set: number }[] {
  const say = new Map<KasGrubu, number>();
  for (let i = 0; i < 7; i++)
    for (const [k, n] of Object.entries(d.gunluk?.[gunEkle(bas, i)]?.setler ?? {}))
      for (const kas of kaslari(k)) say.set(kas, (say.get(kas) ?? 0) + n);
  return (Object.keys(KAS_ETIKETLERI) as KasGrubu[])
    .map((kas) => ({ kas, set: say.get(kas) ?? 0 }))
    .sort((a, b) => b.set - a.set);
}

/**
 * Yerine yapılabilecekler: aranan yazıyı içerenler, yazı yoksa aynı kası çalıştıranlar.
 * Daha önce yapılan öndedir; ağırlığı ve geçmişi hazırdır.
 */
export function onerilenHareketler(
  d: Durum,
  bugun: string,
  yerine: string | null,
  aranan = '',
): string[] {
  const ara = duzle(aranan);
  const kas = yerine === null ? undefined : kaslari(yerine)[0];
  const haric = yerine === null ? '' : duzle(yerine);
  const yapildi = (k: string) =>
    Object.entries(d.gunluk ?? {}).some(([t, g]) => t < bugun && (g.setler?.[k] ?? 0) > 0);
  return [...hareketAdlari(d)]
    .filter(([k, ad]) => {
      const [ilk] = kaslari(ad);
      if (ad.includes(' + ') || k === haric || ilk === undefined) return false;
      return ara ? duzle(ad).includes(ara) : kas === undefined || ilk === kas;
    })
    .map(([k, ad]) => ({ ad, yapildi: yapildi(k) }))
    .sort((a, b) => Number(b.yapildi) - Number(a.yapildi) || a.ad.localeCompare(b.ad, 'tr'))
    .slice(0, 8)
    .map((x) => x.ad);
}
