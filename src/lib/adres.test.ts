import { expect, it } from 'vitest';
import { adresCoz, adresYap } from './adres';

it('adres gidip gelince aynı kalır', () => {
  for (const detay of ['ogun:Öğle', '3/Ara öğün 1/2', 'takviye:%100 & tok', ''])
    expect(adresCoz(adresYap('is', detay))).toEqual({ ekran: 'is', detay });
});

it('detaysız ve bozuk adreste hata vermez', () => {
  expect(adresCoz('')).toEqual({ ekran: '', detay: '' });
  expect(adresCoz('#mutfak')).toEqual({ ekran: 'mutfak', detay: '' });
  expect(adresCoz('#is/%E0%A4%A')).toEqual({ ekran: 'is', detay: '' });
});
