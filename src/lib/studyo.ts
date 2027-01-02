import { hareketBul, hareketIdIleBul, HAREKETLER_3D } from './hareketler';
import { duzle } from './metin';
import { bolgeBul, type Antrenman, type Hareket } from './program';

/** Aynı alan adında yayımlanan ayrı uygulama; sözleşme form-studyo ADR-0006'dadır. */
export const studyoAdresi = (id: string, tema: 'acik' | 'koyu'): string =>
  `/form-studyo/?gomulu=${tema}#${id}`;

/** Yalnız stüdyoda olan ısınma ve soğuma sahneleri (form-studyo ADR-0008). */
const ISINMA_SOGUMA = [
  'cross_trainer',
  'bacak_savurma',
  'donuslu_hamle',
  'kalca_koprusu',
  'hip_hinge',
  'kedi_deve',
  'gogus_acma',
  'bant_dis_rotasyon',
  'kurek_sinavi',
  'egimli_yuruyus',
  'esneme_kalca_bukucu',
  'esneme_arka_bacak',
  'esneme_kalca',
  'esneme_gogus',
  'esneme_kanat',
  'gecis_90_90',
  'kurbaga',
  'alcak_hamle',
  'derin_comelme',
  'havlulu_kopru',
  'yan_plank',
  'pelvik_taban',
  'yuruyen_sinav',
  'capraz_uzanma',
];
/** Adımları arka arkaya, geri sayımla oynatan sıralar. */
const SIRALAR = [
  'sira_hizli_isinma',
  'sira_alt_isinma',
  'sira_ust_isinma',
  'sira_alt_soguma',
  'sira_ust_soguma',
  'sira_kalca_acma',
  'sira_kalca_govde',
];
/** İdman sonu satırları; adı bununla başlayan satır günün türüne bakmadan bu sahneyi açar. */
const IDMAN_SONU: readonly (readonly [string, string])[] = [
  ['kalca acma', 'sira_kalca_acma'],
  ['kalca ve govde', 'sira_kalca_govde'],
  ['pelvik taban', 'pelvik_taban'],
  ['egimli yuruyus', 'egimli_yuruyus'],
  ['hafif yuruyus', 'egimli_yuruyus'],
];

/** Günün türüne bakmadan aynı kalan, aletsiz tüm vücut ısınması. */
const HIZLI_ISINMA = /^hizli isinma\b/;

/** Bu sahnenin uygulamada internetsiz karşılığı yoktur. */
export const yalnizStudyoda = (id: string): boolean =>
  ISINMA_SOGUMA.includes(id) || SIRALAR.includes(id);

/** Isınma, soğuma ya da idman sonu satırının sahnesi; alt mı üst mü olduğu günün adından, yoksa kaslarından. */
export function isinmaSirasi(h: Hareket, a: Antrenman): string | null {
  const d = duzle(h.adlar.map((x) => x.ad).join(' '));
  if (HIZLI_ISINMA.test(d)) return 'sira_hizli_isinma';
  const tur = /\b(soguma|esnetme|esneme|germe)/.test(d)
    ? 'soguma'
    : /\b(isinma|mobilite)/.test(d)
      ? 'isinma'
      : null;
  if (!tur) return IDMAN_SONU.find(([ad]) => d === ad || d.startsWith(`${ad} `))?.[1] ?? null;
  const gun = duzle(a.ad);
  const alt = /\b(alt|bacak|leg|lower)\b/.test(gun)
    ? true
    : /\b(ust|upper|push|pull|itis|cekis)\b/.test(gun)
      ? false
      : bolgeBul(a).has('bacak');
  return `sira_${alt ? 'alt' : 'ust'}_${tur}`;
}

/** Stüdyonun bildirdiği hareket; tanınmayan ileti sayılmaz. */
export function iletidekiHareket(veri: unknown): string | null {
  if (typeof veri !== 'object' || veri === null) return null;
  const { tur, id } = veri as { tur?: unknown; id?: unknown };
  if (tur !== 'form-studyo:hareket') return null;
  if (typeof id !== 'string') return null;
  return yalnizStudyoda(id) ? id : (HAREKETLER_3D.find((h) => h.id === id)?.id ?? null);
}

/** Aynı sahnenin içe sıkıştırma yönü (form-studyo ADR-0007). */
export const ICE_SIKISTIRMA = 'hip_abduction/ice';

/** Adresten gelen kimliği bilinen bir sahneye indirger; tanınmayan ilk harekete düşer. */
export const sahneKimligi = (id: string): string =>
  id === ICE_SIKISTIRMA || yalnizStudyoda(id) ? id : hareketIdIleBul(id).id;

/** Programdaki hareketin sahnesi; yalnız adduction yazıyorsa içe sıkıştırma yönü açılır. */
export function animasyonKimligi(ad: string): string | null {
  const d = duzle(ad);
  if (/\badduction\b/.test(d) && !/\babduction\b/.test(d)) return ICE_SIKISTIRMA;
  return hareketBul(ad)?.id ?? null;
}
