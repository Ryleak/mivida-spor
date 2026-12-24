import { expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { HAZIR_SPOR_SABLONLARI } from './hareketler';
import { haftaninKaslari, kasAdi, kaslari, onerilenHareketler } from './kaslar';
import { sporOku } from './program';
import { ayEkle, ayGunleri } from './tarih';

it('hareketin asıl kasını bilir; ısınma ve yürüyüş sayılmaz', () => {
  expect(kaslari('Şınav')).toEqual(['chest']);
  expect(kaslari('Barfiks')).toContain('back');
  expect(kaslari('Omuz ve sırt ısınması')).toEqual([]);
  expect(kaslari('Tempolu yürüyüş')).toEqual([]);
  expect(kasAdi('quads')).toBe('Ön Bacak');
});

it('hazır programlardaki ağırlıklı her hareketin kası bilinir', () => {
  const bilinmeyen = HAZIR_SPOR_SABLONLARI.flatMap((s) => Object.values(s.spor))
    .flatMap((m) => sporOku(m).hareketler)
    .filter((h) => h.set > 1)
    .flatMap((h) => h.adlar.map((x) => x.ad))
    .filter((ad) => kaslari(ad).length === 0);
  expect(bilinmeyen).toEqual([]);
});

it('haftanın setlerini kaslara dağıtır, başka haftayı katmaz', () => {
  const d: Durum = {
    ...bosDurum(),
    gunluk: {
      '2026-12-13': { setler: { sinav: 9 } },
      '2026-12-14': { setler: { sinav: 3, plank: 2 } },
      '2026-12-20': { setler: { sinav: 1 } },
    },
  };
  const l = haftaninKaslari(d, '2026-12-14');
  expect(l.slice(0, 2)).toEqual([
    { kas: 'chest', set: 4 },
    { kas: 'abs', set: 2 },
  ]);
  expect(l.at(-1)?.set).toBe(0);
});

const gun = (kg: number[], tekrar: number[]) => ({
  setler: { row: kg.length },
  kg: { row: Math.max(...kg) },
  setKg: { row: kg },
  tekrar: { row: tekrar },
});
const row = (...l: ReturnType<typeof gun>[]): Durum => ({
  ...bosDurum(),
  gunluk: Object.fromEntries(l.map((g, i) => [`2026-12-0${i + 1}`, g])),
});

it('yerine aynı kası çalıştıranları önerir, yapılmış olan öndedir', () => {
  const d = row(gun([40], [8]));
  const x: Durum = {
    ...d,
    gunluk: { '2026-12-01': { setler: { 'lat pulldown': 1 }, kg: { 'lat pulldown': 40 } } },
  };
  const l = onerilenHareketler(x, '2026-12-15', 'Seated Cable Row');
  expect(l[0]).toBe('Lat Pulldown');
  expect(l).not.toContain('Seated Cable Row');
  expect(l.every((ad) => kaslari(ad)[0] === 'back')).toBe(true);
  expect(onerilenHareketler(x, '2026-12-15', 'Seated Cable Row', 'hammer')).toContain(
    'Hammer Curl',
  );
});

it('ay takvimi pazartesiden başlar', () => {
  const l = ayGunleri('2026-12');
  expect([l[0], l[1], l.at(-1)]).toEqual([null, '2026-12-01', '2026-12-31']);
  expect([ayEkle('2026-01', -1), ayEkle('2026-12', 1)]).toEqual(['2025-12', '2027-01']);
});
