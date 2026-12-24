import { z } from 'zod';
import { ayarSemasi } from './ayar';
import { olcumlerSemasi } from './gelisim';
import { gunKaydiSemasi } from './gunluk';
import { hatirlaticiSemasi } from './hatirlatici';
import { kayitliProgramSemasi, programSemasi } from './program';
import { takviyeBirimSemasi } from './takviye';

export const SURUM = 1;

// looseObject: eski sürüm, tanımadığı alanı silmez.
export const durumSemasi = z.looseObject({
  surum: z.literal(SURUM),
  /** Örnek veriyle geziliyor; temizlenince ya da sahiplenilince kalkar. */
  ornek: z.boolean().optional(),
  program: programSemasi.optional(),
  /** Kullanılan antrenman programının adı. */
  programAdi: z.string().optional(),
  /** Kenarda duran antrenman programları; kullanılan burada değil `program`dadır. */
  programlar: z.array(kayitliProgramSemasi).optional(),
  /** Hareket → kısa not (koltuk ayarı, tutuş). */
  hareketNot: z.record(z.string(), z.string()).optional(),
  /** Tarih → o gün yapılanlar. */
  gunluk: z.record(z.string(), gunKaydiSemasi).optional(),
  /** Takviye → elde kalan miktar (birimi takviyeBirim). */
  takviyeStok: z.record(z.string(), z.number()).optional(),
  /** Takviye → bir kutudaki miktar. */
  takviyeKutu: z.record(z.string(), z.number()).optional(),
  /** Takviye → hap (adet), toz (g) ya da sıvı (ml); yoksa programdan anlaşılır. */
  takviyeBirim: z.record(z.string(), takviyeBirimSemasi).optional(),
  /** Takviye → bir alımda alınan miktar; yoksa programdan, o da yoksa 1. */
  takviyeAlim: z.record(z.string(), z.number()).optional(),
  /** Tarih → vücut ölçüleri. */
  olcumler: olcumlerSemasi.optional(),
  /** Takvim hatırlatıcılarının saatleri. */
  hatirlatici: hatirlaticiSemasi.optional(),
  /** Antrenman tercihleri; yedekle birlikte taşınır. */
  ayar: ayarSemasi.optional(),
});
export type Durum = z.infer<typeof durumSemasi>;

/** İçinde yazılı bir şey var; boş metin, boş liste ve içi hep boş nesne sayılmaz. */
const doluMu = (x: unknown): boolean =>
  typeof x === 'object' && x !== null ? Object.values(x).some(doluMu) : Boolean(x);

/**
 * Kullanıcının girdiği hiçbir kayıt yok; ayar ve örnek veri kayıt sayılmaz.
 * `ornek.ts` içindeki bosMu yalnız kurulum yapılmış mı diye bakar; bu ondan sıkıdır.
 */
export const bosMu = (d: Durum): boolean =>
  d.ornek === true ||
  ![d.program, d.programlar, d.hareketNot, d.gunluk, d.takviyeStok, d.olcumler].some(doluMu);

/** Eski ortak Mivida kaydında olup öteki uygulamalara kalan alanlar. */
export const YABANCI = {
  durum: [
    'stok',
    'sayac',
    'sepet',
    'favoriler',
    'diyet',
    'besin',
    'yemek',
    'istemem',
    'favoriUrunler',
    'tarifler',
    'su',
    'rutinler',
    'moduller',
    'tahliller',
    'doktorSorulari',
  ],
  program: ['ogun'],
  gunluk: [
    'yenen',
    'disarida',
    'disaridaMakro',
    'dusulen',
    'secim',
    'yemek',
    'yerine',
    'su',
    'gecilen',
  ],
} as const;

/** Eski kayıtta başka yerde duran alanlar; bu uygulamada yok. */
export const eskiden: (eski: Record<string, unknown>) => Partial<Durum> = () => ({});
