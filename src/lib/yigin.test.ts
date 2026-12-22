import { expect, it } from 'vitest';
import { gec, kayittanSira } from './yigin';

const BAS = { sira: 0, yerler: [] };

it('ileri gidince başa, geri dönünce kaldığı yere açılır', () => {
  const ileri = gec(BAS, null, 640);
  expect(ileri).toMatchObject({ sira: 1, y: 0 });
  expect(gec(ileri, 0, 90)).toMatchObject({ sira: 0, y: 640 });
});

it('geri dönülen sayfadan ileri gidince de yer korunur', () => {
  const geri = gec(gec(BAS, null, 640), 0, 90);
  expect(gec(geri, 1, 640)).toMatchObject({ sira: 1, y: 90 });
});

it('az önceki sayfaya bağlantıyla gitmek ileri gitmektir', () => {
  // Gün > hareket > (bağlantıyla) aynı gün: geri düğmesi harekete dönmeli.
  const ayniGun = gec(gec(BAS, null, 300), null, 120);
  expect(ayniGun).toMatchObject({ sira: 2, y: 0 });
  expect(gec(ayniGun, 1, 0)).toMatchObject({ sira: 1, y: 120 });
});

it('geri dönüp başka yere gidince ilerideki sayfaların yeri unutulur', () => {
  const derin = gec(gec(BAS, null, 10), null, 20);
  const bas = gec(derin, 0, 30);
  expect(gec(bas, null, 15)).toEqual({ sira: 1, yerler: [15], y: 0 });
});

it('yalnız kendi yazdığımız sırayı okur', () => {
  expect(kayittanSira({ sira: 3 })).toBe(3);
  for (const x of [null, undefined, {}, { sira: '3' }, { sira: -1 }, { sira: 1.5 }, 'x'])
    expect(kayittanSira(x)).toBeNull();
});
