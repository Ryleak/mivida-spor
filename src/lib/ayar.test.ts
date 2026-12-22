import { expect, it } from 'vitest';
import { ayarOku, ayarYaz } from './ayar';
import { bosDurum, disaAktar, iceAktar } from './depo';

it('ayar yoksa eski davranış sürer', () => {
  expect(ayarOku(bosDurum())).toEqual({
    otoDinlenme: true,
    ses: true,
    titresim: true,
    ekranAcik: false,
    kgAdimi: 2.5,
  });
});

it('değişen ayar ötekileri bozmaz ve yedekle taşınır', () => {
  let d = ayarYaz(bosDurum(), { ses: false });
  d = ayarYaz(d, { kgAdimi: 1.25 });
  expect(ayarOku(iceAktar(disaAktar(d)))).toMatchObject({
    ses: false,
    kgAdimi: 1.25,
    titresim: true,
  });
});
