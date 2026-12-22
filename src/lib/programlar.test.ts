import { expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { HAZIR_SPOR_SABLONLARI } from './hareketler';
import { bosMu } from './ornek';
import { programaGec, programSil } from './programlar';

const BUGUN = '2026-12-15';
const benim = { 1: 'Bacak:\nSquat 3x5' };
const d: Durum = {
  ...bosDurum(),
  program: { spor: benim, takviye: 'Sabah: D3' },
  programAdi: 'Benimki',
};
const [hazir] = HAZIR_SPOR_SABLONLARI;

it('geçince eski program kenarda durur, geri dönünce listeden çıkar', () => {
  if (!hazir) throw new Error('hazır program yok');
  const a = programaGec(d, hazir2(), BUGUN);
  expect(a.program).toEqual({ spor: hazir.spor, takviye: 'Sabah: D3' });
  expect(a.programlar).toEqual([{ id: 1, ad: 'Benimki', spor: benim }]);
  const kenar = a.programlar?.[0];
  if (!kenar) throw new Error('kenarda program yok');
  const b = programaGec(a, kenar, BUGUN);
  // Değişmemiş hazır program kenara konmaz; zaten hazırlarda durur.
  expect([b.program?.spor, b.programAdi, b.programlar]).toEqual([benim, 'Benimki', []]);
});

function hazir2() {
  return { ad: hazir?.ad ?? '', spor: hazir?.spor ?? {} };
}

it('değiştirilen hazır program da kaybolmaz', () => {
  const a = programaGec(d, hazir2(), BUGUN);
  const elle = { ...a, program: { ...a.program, spor: { ...a.program?.spor, 6: 'Row 3x8' } } };
  const b = programaGec(elle, { ad: 'Yeni', spor: {} }, BUGUN);
  expect(b.programlar?.map((x) => [x.id, x.ad])).toEqual([
    [2, hazir?.ad],
    [1, 'Benimki'],
  ]);
  expect(programSil(b, 2).programlar).toHaveLength(1);
  // Kenarda programı olana ilk açılış ve örnek veri gösterilmez.
  expect(bosMu({ ...b, program: { spor: {} } })).toBe(false);
});

it('örnek program kenara konmaz', () => {
  expect(programaGec({ ...d, ornek: true }, hazir2(), BUGUN).programlar).toEqual([]);
});
