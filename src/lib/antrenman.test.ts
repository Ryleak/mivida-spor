import { describe, expect, it } from 'vitest';
import {
  antrenmanYaz,
  artirabilirMi,
  gunleriDegistir,
  hepsiniYaz,
  idmanGunu,
  kgPlani,
  setiDuzelt,
  setiSil,
  setleriYaz,
  yapilanSetler,
} from './antrenman';
import { bosDurum, type Durum } from './depo';
import { gunKaydi, oncekiKayit } from './gunluk';
import { baslat, duraklat, gecenSaniye, kronometreOku } from './kronometre';
import { sporOku, type Hareket } from './program';

const BUGUN = '2026-12-15';
const [press, kosu] = sporOku('Incline Press 3x6-10\nYürüyüş 15 dk').hareketler as [
  Hareket,
  Hareket,
];
const gecmis = (): Durum => ({
  ...bosDurum(),
  gunluk: {
    '2026-12-08': {
      kg: { [press.anahtar]: 30 },
      setler: { [press.anahtar]: 3 },
      tekrar: { [press.anahtar]: [10, 9, 8] },
    },
  },
});

describe('antrenman kaydı', () => {
  it('sete dokununca görünen ağırlık ve geçen seferki tekrar bugüne yazılır', () => {
    const k = gunKaydi(setleriYaz(gecmis(), BUGUN, press, 2), BUGUN);
    expect(k.kg).toEqual({ [press.anahtar]: 30 });
    expect(k.tekrar).toEqual({ [press.anahtar]: [10, 9] });
  });

  it('geçmiş yoksa tekrar hedefin altından başlar, düzeltilen korunur', () => {
    let d = setleriYaz(bosDurum(), BUGUN, press, 1);
    expect(gunKaydi(d, BUGUN).tekrar).toEqual({ [press.anahtar]: [6] });
    expect(gunKaydi(d, BUGUN).kg).toEqual({});
    d = setleriYaz(setiDuzelt(d, BUGUN, press, 0, { tekrar: 8 }), BUGUN, press, 2);
    expect(gunKaydi(d, BUGUN).tekrar).toEqual({ [press.anahtar]: [8, 6] });
  });

  it('her setin ağırlığı ayrı kalır; sonraki set öncekinden başlar', () => {
    let d = setleriYaz(gecmis(), BUGUN, press, 1);
    d = setiDuzelt(d, BUGUN, press, 0, { kg: 20 });
    expect(kgPlani(d, BUGUN, press)).toEqual([20, 20, 20]);
    d = setiDuzelt(setleriYaz(d, BUGUN, press, 2), BUGUN, press, 1, { kg: 22.5 });
    d = setiDuzelt(setleriYaz(d, BUGUN, press, 3), BUGUN, press, 2, { kg: 25 });
    expect(yapilanSetler(gunKaydi(d, BUGUN), press.anahtar).map((s) => s.kg)).toEqual([
      20, 22.5, 25,
    ]);
    expect(gunKaydi(d, BUGUN).kg).toEqual({ [press.anahtar]: 25 });
    // Sonraki hafta aynı artış önerilir; ilk set ağırlaşınca kalanlar da kayar.
    const sonra = '2026-12-22';
    expect(kgPlani(d, sonra, press)).toEqual([20, 22.5, 25]);
    d = setiDuzelt(setleriYaz(d, sonra, press, 1), sonra, press, 0, { kg: 22.5 });
    expect(kgPlani(d, sonra, press)).toEqual([22.5, 25, 27.5]);
  });

  it('set başına ağırlığı olmayan eski kayıt günün tek ağırlığıyla okunur', () => {
    expect(yapilanSetler(gunKaydi(gecmis(), '2026-12-08'), press.anahtar)).toEqual([
      { kg: 30, tekrar: 10 },
      { kg: 30, tekrar: 9 },
      { kg: 30, tekrar: 8 },
    ]);
  });

  it('silinen set çıkar, diğerleri kalır; hepsi silinince ağırlık da gider', () => {
    let d = setleriYaz(gecmis(), BUGUN, press, 2);
    d = setiSil(setiDuzelt(d, BUGUN, press, 1, { kg: 35 }), BUGUN, press, 0);
    expect(yapilanSetler(gunKaydi(d, BUGUN), press.anahtar)).toEqual([{ kg: 35, tekrar: 9 }]);
    d = setiSil(d, BUGUN, press, 0);
    expect(gunKaydi(d, BUGUN).kg).toEqual({});
    expect(gunKaydi(d, BUGUN).setler).toEqual({ [press.anahtar]: 0 });
  });

  it('toplu bitirmede ağırlık yazılır, girilmeyen tekrar uydurulmaz', () => {
    const k = gunKaydi(hepsiniYaz(gecmis(), BUGUN, [press, kosu], true), BUGUN);
    expect(k.setler).toEqual({ [press.anahtar]: 3, [kosu.anahtar]: 1 });
    expect(k.kg).toEqual({ [press.anahtar]: 30 });
    expect(k.tekrar).toEqual({ [press.anahtar]: [0, 0, 0] });
    expect(k.antrenman?.bitti).toBe(true);
  });

  it('yalnız her set üst sınıra ulaştıysa artırmayı önerir', () => {
    expect(artirabilirMi(press, oncekiKayit(gecmis(), press.anahtar, BUGUN))).toBe(false);
    expect(artirabilirMi(press, { kg: 30, tekrar: [10, 10, 11] })).toBe(true);
    expect(artirabilirMi(press, { kg: 30, tekrar: [10, 10] })).toBe(false);
  });
});

describe('serbest gün', () => {
  const programli = (): Durum => ({
    ...bosDurum(),
    program: { spor: { '2': 'Üst A:\nPress 3x8', '4': 'Alt A:\nSquat 3x8' } },
  });

  it('başlatılan gün yoksa tarihin kendi günüdür', () => {
    expect(idmanGunu(programli(), BUGUN)).toBe(2);
    expect(idmanGunu(antrenmanYaz(programli(), BUGUN, { gun: 4 }), BUGUN)).toBe(4);
  });

  it('yer değiştirince süren idman aynı metinde kalır', () => {
    const d = gunleriDegistir(antrenmanYaz(programli(), BUGUN, { gun: 4 }), 4, 5, BUGUN);
    expect(d.program?.spor?.['5']).toContain('Alt A');
    expect(d.program?.spor?.['4']).toBe('');
    expect(idmanGunu(d, BUGUN)).toBe(5);
    expect(idmanGunu(gunleriDegistir(programli(), 2, 4, BUGUN), BUGUN)).toBe(2);
  });
});

describe('antrenman saati', () => {
  it('başlangıç anından hesaplanır; duraklayınca durur, sürünce eklenir', () => {
    const bos = kronometreOku(null, BUGUN);
    const a = baslat(bos, 1000);
    expect(gecenSaniye(a, 61_000)).toBe(60);
    const b = duraklat(a, 61_000);
    expect(gecenSaniye(b, 900_000)).toBe(60);
    expect(gecenSaniye(baslat(b, 900_000), 905_000)).toBe(65);
  });

  it('kaydı geri okur; başka günün ya da bozuk kaydı saymaz', () => {
    const a = baslat(kronometreOku(null, BUGUN), 1000);
    expect(kronometreOku(JSON.stringify(a), BUGUN)).toEqual(a);
    expect(kronometreOku(JSON.stringify(a), '2026-12-16').baslangic).toBeNull();
    expect(kronometreOku('{bozuk', BUGUN).birikmis).toBe(0);
  });
});
