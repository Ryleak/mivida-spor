import { programiYaz } from './antrenman';
import type { Durum } from './depo';
import { HAZIR_SPOR_SABLONLARI } from './hareketler';
import { HAFTA, idmanGunuMu, type KayitliProgram } from './program';

type Haftalik = Record<string, string>;
const ayni = (a: Haftalik, b: Haftalik) =>
  HAFTA.every((g) => (a[g] ?? '').trim() === (b[g] ?? '').trim());
const dolu = (s: Haftalik) => HAFTA.some((g) => (s[g] ?? '').trim() !== '');

export const programAdi = (d: Durum): string => d.programAdi ?? 'Programım';

/** Haftada kaç gün idman var. */
export const idmanSayisi = (spor: Haftalik): number =>
  HAFTA.filter((g) => idmanGunuMu({ spor }, g)).length;

/** Kullanılan program kenara konur; hazır programın değişmemiş hali zaten hazırlarda durur. */
function kenaraKoy(d: Durum): KayitliProgram[] {
  const l = d.programlar ?? [];
  const spor = d.program?.spor ?? {};
  const ad = programAdi(d);
  const hazir = HAZIR_SPOR_SABLONLARI.some((s) => s.ad === ad && ayni(s.spor, spor));
  if (d.ornek || !dolu(spor) || hazir) return l;
  return [{ id: Math.max(0, ...l.map((x) => x.id)) + 1, ad, spor }, ...l];
}

/** Başka programa geçer. Eskisi kaybolmaz, listeye girer; takviye ve geçmiş aynı kalır. */
export function programaGec(
  d: Durum,
  yeni: { id?: number; ad: string; spor: Haftalik },
  bugun: string,
): Durum {
  const program = { ...d.program, spor: { ...yeni.spor } };
  return {
    ...programiYaz(d, program, bugun),
    programAdi: yeni.ad,
    programlar: kenaraKoy(d).filter((x) => x.id !== yeni.id),
  };
}

export const programSil = (d: Durum, id: number): Durum => ({
  ...d,
  programlar: (d.programlar ?? []).filter((x) => x.id !== id),
});
