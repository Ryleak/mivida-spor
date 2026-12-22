import { describe, expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import {
  adBul,
  agirlikSerileri,
  haftaBasi,
  hareketAdlari,
  haftaOzeti,
  olcumSil,
  olcumYaz,
  olcuSerisi,
} from './gelisim';

const bos = (): Durum => bosDurum();

describe('gelişim', () => {
  it('hafta pazartesi başlar', () => {
    expect(haftaBasi('2026-12-11')).toBe('2026-12-07');
    expect(haftaBasi('2026-12-13')).toBe('2026-12-07');
    expect(haftaBasi('2026-12-14')).toBe('2026-12-14');
    expect(haftaBasi('2026-12-11', -1)).toBe('2026-11-30');
  });

  it('haftada yapılanı sayar, başka haftayı katmaz', () => {
    const d: Durum = {
      ...bos(),
      gunluk: {
        '2026-12-06': { setler: { a: 9 } },
        '2026-12-07': { setler: { a: 3, b: 2 } },
        '2026-12-13': { setler: { a: 1 } },
        '2026-12-10': { setler: { a: 0 } },
      },
    };
    expect(haftaOzeti(d, '2026-12-07')).toMatchObject({ antrenman: 2, set: 6 });
  });

  it('ölçüleri tarih sırasına koyar, aynı günü birleştirir, siler', () => {
    let d = olcumYaz(bos(), '2026-12-11', { kilo: 70 });
    d = olcumYaz(d, '2026-12-01', { kilo: 72, bel: 85 });
    d = olcumYaz(d, '2026-12-11', { bel: 83 });
    expect(olcuSerisi(d, 'kilo').map((n) => n.deger)).toEqual([72, 70]);
    expect(olcuSerisi(d, 'bel').map((n) => n.deger)).toEqual([85, 83]);
    expect(olcuSerisi(olcumSil(d, '2026-12-01'), 'bel')).toHaveLength(1);
  });

  it('ağırlık geçmişinde en son çalışılan başta', () => {
    const d: Durum = {
      ...bos(),
      gunluk: {
        '2026-12-09': { kg: { squat: 60 } },
        '2026-12-02': { kg: { squat: 55, press: 30 } },
      },
    };
    expect(agirlikSerileri(d).map((x) => [x.ad, x.seri.map((n) => n.deger)])).toEqual([
      ['Squat', [55, 60]],
      ['Press', [30]],
    ]);
  });

  it('program değişince eski hareketin adı okunur kalır', () => {
    const adlar = hareketAdlari({ ...bos(), program: { spor: { '1': 'Leg extension 3x12' } } });
    expect(adBul(adlar, 'leg extension')).toBe('Leg extension');
    expect(adBul(adlar, 'romanian deadlift rdl')).toBe('Romanian Deadlift (RDL)');
    expect(adBul(adlar, 'ip atlama')).toBe('İp atlama');
  });
});
