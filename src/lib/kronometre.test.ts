import { describe, expect, it } from 'vitest';
import { baslat, duraklat, kayitGunu, sifirla } from './kronometre';

const DUN = '2026-12-21';
const BUGUN = '2026-12-22';
const SAAT = 60 * 60_000;
const BASLADI = Date.parse('2026-12-21T23:30:00');

describe('kayıt günü', () => {
  const suren = baslat(sifirla(DUN), BASLADI);
  it('gece yarısını geçen antrenman başladığı günde kalır', () => {
    expect(kayitGunu(JSON.stringify(suren), BUGUN, BASLADI + SAAT)).toBe(DUN);
  });
  it('unutulan, duraklatılan ya da olmayan saat yeni günü tutmaz', () => {
    expect(kayitGunu(JSON.stringify(suren), BUGUN, BASLADI + 5 * SAAT)).toBe(BUGUN);
    const duran = duraklat(suren, BASLADI + SAAT);
    expect(kayitGunu(JSON.stringify(duran), BUGUN, BASLADI + SAAT)).toBe(BUGUN);
    expect(kayitGunu(null, BUGUN, BASLADI)).toBe(BUGUN);
  });
});
