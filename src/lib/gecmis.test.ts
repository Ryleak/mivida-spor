import { expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { antrenmanGunleri, birAyOnce, gunDokumu, hareketGecmisi, setlerYaz } from './gecmis';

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

it('günün dökümü programdaki adı ve her setin ağırlığını verir', () => {
  const [h] = gunDokumu(d, '2026-11-17');
  expect(h?.ad).toBe('Incline Press');
  expect(setlerYaz(h?.setler ?? [])).toBe('20\u00a0kg\u00a0×\u00a08 · 22,5\u00a0kg\u00a0×\u00a06');
  expect(setlerYaz([{ kg: 0, tekrar: 0 }])).toBe('1 set');
});

it('bir ay öncesine en yakın günü bulur', () => {
  const l = hareketGecmisi(d, 'incline press');
  expect(l).toHaveLength(3);
  expect(birAyOnce(l, BUGUN)?.tarih).toBe('2026-11-17');
  expect(birAyOnce(l, '2027-03-01')).toBeNull();
});
