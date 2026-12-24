import { expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import {
  antrenmanGunleri,
  antrenmaniSil,
  gunDokumu,
  setlerYaz,
  sonBosGun,
  unutulaniEkle,
} from './gecmis';

const BUGUN = '2026-12-15';
const d: Durum = {
  ...bosDurum(),
  program: { spor: { '2': 'Üst A:\nIncline Press 3x6-10' } },
  gunluk: {
    '2026-10-01': { setler: { 'incline press': 3 }, kg: { 'incline press': 15 } },
    '2026-11-17': {
      setler: { 'incline press': 2 },
      kg: { 'incline press': 22.5 },
      setKg: { 'incline press': [20, 22.5] },
      tekrar: { 'incline press': [8, 6] },
      antrenman: { ad: 'Üst A', sn: 3000 },
    },
    '2026-12-08': { setler: { 'incline press': 0 }, su: 500 },
    '2026-12-14': { setler: { 'incline press': 1, yuruyus: 1 } },
  },
};

it('yalnız set yapılan günler, en yenisi başta', () => {
  expect(antrenmanGunleri(d).map((g) => [g.tarih, g.ad, g.hareket, g.set])).toEqual([
    ['2026-12-14', 'Antrenman', 2, 2],
    ['2026-11-17', 'Üst A', 1, 2],
    ['2026-10-01', 'Antrenman', 1, 3],
  ]);
});

it('günün dökümü programdaki adı ve eski kayıttaki kiloları verir', () => {
  const [h] = gunDokumu(d, '2026-11-17');
  expect(h?.ad).toBe('Incline Press');
  expect(setlerYaz(h?.setler ?? [])).toBe('20\u00a0kg\u00a0×\u00a08 · 22,5\u00a0kg\u00a0×\u00a06');
  expect(setlerYaz([{ kg: 0, tekrar: 0 }])).toBe('1 set');
  expect(setlerYaz([{ kg: 20, tekrar: 8 }])).toBe('20\u00a0kg\u00a0×\u00a08');
  expect(setlerYaz(Array(3).fill({ kg: 20, tekrar: 8 }))).toBe('20\u00a0kg\u00a0×\u00a08 (3 set)');
});

it('unutulan idman eklenir, kilo uydurulmaz, silinince takviye kalır', () => {
  const eklendi = unutulaniEkle(d, '2026-12-01', 2);
  const [h] = gunDokumu(eklendi, '2026-12-01');
  expect(setlerYaz(h?.setler ?? [])).toBe('3 set');
  expect(antrenmanGunleri(eklendi).find((g) => g.tarih === '2026-12-01')?.ad).toBe('Üst A');
  expect(unutulaniEkle(d, '2026-12-01', 3)).toBe(d);

  const takviyeli = {
    ...eklendi,
    gunluk: {
      ...eklendi.gunluk,
      '2026-12-01': { ...eklendi.gunluk?.['2026-12-01'], takviye: ['Sabah'] },
    },
  };
  expect(antrenmaniSil(takviyeli, '2026-12-01').gunluk?.['2026-12-01']).toEqual({
    takviye: ['Sabah'],
  });
  expect(antrenmaniSil(eklendi, '2026-12-01').gunluk).not.toHaveProperty('2026-12-01');
});

it('unutulan gün olarak kaydı olmayan son idman gününü önerir', () => {
  // 8 Aralık salı işaretsizdir (0 set), idman günü salıdır.
  expect(sonBosGun(d, BUGUN)).toBe('2026-12-08');
  expect(sonBosGun(bosDurum(), BUGUN)).toBe('2026-12-14');
});
