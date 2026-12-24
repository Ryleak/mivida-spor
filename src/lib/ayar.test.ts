import { expect, it } from 'vitest';
import { ayarOku, ayarYaz } from './ayar';
import { bosDurum, disaAktar, iceAktar } from './depo';

it('ayar yoksa ekran açık kalır, izin ya da müzik kesen seçenek kapalıdır', () => {
  expect(ayarOku(bosDurum())).toEqual({
    otoDinlenme: true,
    ses: true,
    titresim: true,
    ekranAcik: true,
    bildirim: false,
    kilitli: false,
  });
});

it('değişen ayar ötekileri bozmaz ve yedekle taşınır', () => {
  let d = ayarYaz(bosDurum(), { ses: false });
  d = ayarYaz(d, { ekranAcik: false });
  expect(ayarOku(iceAktar(disaAktar(d)))).toMatchObject({
    ses: false,
    ekranAcik: false,
    titresim: true,
  });
});
