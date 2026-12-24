import { expect, it } from 'vitest';
import { bosDurum } from './depo';
import { bosMu, durumSemasi, type Durum } from './durum';
import { ornekDurum } from './ornek';

const KAYITLAR: Record<string, unknown> = {
  program: { spor: { 1: 'Squat 3x10' } },
  programlar: [{ ad: 'Kısa', spor: { 1: 'Squat 3x10' } }],
  hareketNot: { squat: 'Topuk yerde' },
  gunluk: { '2026-12-15': { setler: { squat: 1 } } },
  takviyeStok: { kreatin: 100 },
  olcumler: { '2026-12-15': { kilo: 80 } },
};
/** Tek başına kayıt sayılmayanlar; yeni alan eklenince ikisinden birine yazılır. */
const AYARLAR = [
  'surum',
  'ornek',
  'programAdi',
  'takviyeKutu',
  'takviyeBirim',
  'takviyeAlim',
  'hatirlatici',
  'ayar',
];

it('her kayıt alanı tek başına boş saydırmaz', () => {
  expect(Object.keys(durumSemasi.shape).sort()).toEqual(
    [...Object.keys(KAYITLAR), ...AYARLAR].sort(),
  );
  for (const [alan, deger] of Object.entries(KAYITLAR))
    expect(bosMu({ ...bosDurum(), [alan]: deger } as Durum), alan).toBe(false);
});

it('ayar, içi boş alan ve örnek veri kayıt sayılmaz', () => {
  expect(bosMu(bosDurum())).toBe(true);
  expect(
    bosMu({
      ...bosDurum(),
      ayar: { ses: true },
      program: { spor: { 1: '' } },
      gunluk: { '2026-12-15': {} },
    } as Durum),
  ).toBe(true);
  expect(bosMu(ornekDurum())).toBe(true);
});
