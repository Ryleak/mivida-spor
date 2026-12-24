import { describe, expect, it } from 'vitest';
import {
  antrenmanYaz,
  geriAlinacak,
  gunleriDegistir,
  hepsiniYaz,
  idmanGunu,
  setleriYaz,
  sonrakiSira,
  yapilanSetler,
} from './antrenman';
import { bosDurum, type Durum } from './depo';
import { gunKaydi } from './gunluk';
import {
  baslat,
  dinlenmeyiAyarla,
  duraklat,
  durdur,
  gecenSaniye,
  kronometreOku,
  sureKisa,
  surdur,
} from './kronometre';
import { sporOku, type Hareket } from './program';

const BUGUN = '2026-12-15';
const [press, kosu] = sporOku('Incline Press 3x6-10\nYürüyüş 15 dk').hareketler as [
  Hareket,
  Hareket,
];
/** Kilo ve tekrarın yazıldığı günlerden kalan kayıt. */
const eski = (): Durum => ({
  ...bosDurum(),
  gunluk: {
    [BUGUN]: {
      kg: { [press.anahtar]: 30 },
      setKg: { [press.anahtar]: [25, 30] },
      setler: { [press.anahtar]: 2 },
      tekrar: { [press.anahtar]: [10, 9] },
    },
  },
});

describe('antrenman kaydı', () => {
  it('set yalnız sayı olarak yazılır; kilo ve tekrar uydurulmaz', () => {
    expect(gunKaydi(setleriYaz(bosDurum(), BUGUN, press, 2), BUGUN)).toEqual({
      setler: { [press.anahtar]: 2 },
    });
  });

  it('eski kilo ve tekrar silinmez, yeni sete taşınmaz', () => {
    const d = setleriYaz(eski(), BUGUN, press, 3);
    expect(yapilanSetler(gunKaydi(d, BUGUN), press.anahtar)).toEqual([
      { kg: 25, tekrar: 10 },
      { kg: 30, tekrar: 9 },
      { kg: 0, tekrar: 0 },
    ]);
  });

  it('set başına ağırlığı olmayan eski kayıt günün tek ağırlığıyla okunur', () => {
    const k = { setler: { a: 2 }, kg: { a: 30 }, tekrar: { a: [8, 7] } };
    expect(yapilanSetler(k, 'a').map((s) => s.kg)).toEqual([30, 30]);
  });

  it('toplu bitirir, işaretleri kaldırır', () => {
    const d = hepsiniYaz(bosDurum(), BUGUN, [press, kosu], true);
    expect(gunKaydi(d, BUGUN).setler).toEqual({ [press.anahtar]: 3, [kosu.anahtar]: 1 });
    expect(gunKaydi(d, BUGUN).antrenman?.bitti).toBe(true);
    const bos = gunKaydi(hepsiniYaz(d, BUGUN, [press, kosu], false), BUGUN);
    expect(bos.setler).toEqual({ [press.anahtar]: 0, [kosu.anahtar]: 0 });
  });
});

describe('sıradaki hareket', () => {
  const l = sporOku('A 2x5\nB 1x5\nC 1x5').hareketler;
  it('sonrakine geçer, sonda atlanana döner, hepsi bitince yoktur', () => {
    expect(sonrakiSira({ setler: { a: 2 } }, l, 0)).toBe(1);
    expect(sonrakiSira({ setler: { a: 1, b: 1, c: 1 } }, l, 2)).toBe(0);
    expect(sonrakiSira({ setler: { a: 2, b: 1, c: 1 } }, l, 2)).toBeUndefined();
  });
  it('geri alma son işaretlenenden, bilinmiyorsa açık ve önceki hareketten yapılır', () => {
    const k = { setler: { a: 2, c: 1 } };
    expect(geriAlinacak(k, l, 1, 2)).toBe(2);
    expect(geriAlinacak(k, l, 2, null)).toBe(2);
    expect(geriAlinacak(k, l, 1, null)).toBe(0);
    expect(geriAlinacak({}, l, 1, null)).toBeUndefined();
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

  it('durdurunca dinlenme de durur, sürünce kalanı sayar', () => {
    const k = { ...baslat(kronometreOku(null, BUGUN), 0), bitis: 90_000, uzunluk: 90_000 };
    const d = durdur(k, 30_000);
    expect(d).toMatchObject({ bitis: null, kalan: 60_000, baslangic: null });
    const s = surdur(d, 500_000);
    expect(s.bitis).toBe(560_000);
    expect(s.kalan).toBeUndefined();
    expect(gecenSaniye(s, 510_000)).toBe(40);
    // Dolmuş dinlenmeden kalan yoktur.
    expect(surdur(durdur(k, 95_000), 100_000).bitis).toBeNull();
  });

  it('dinlenme uzar, kısalır, geçmişe düşmez', () => {
    const k = { ...kronometreOku(null, BUGUN), bitis: 90_000, uzunluk: 90_000 };
    expect(dinlenmeyiAyarla(k, 15_000, 10_000)).toMatchObject({ bitis: 105_000, uzunluk: 105_000 });
    expect(dinlenmeyiAyarla(k, -15_000, 10_000)).toMatchObject({ bitis: 75_000, uzunluk: 75_000 });
    expect(dinlenmeyiAyarla(k, -15_000, 80_000).bitis).toBe(80_000);
    expect(dinlenmeyiAyarla(k, 15_000, 100_000).bitis).toBe(115_000);
  });

  it('süreyi kısa yazar', () => {
    expect([5, 65, 3725].map(sureKisa)).toEqual(['0:05', '1:05', '1:02:05']);
  });
});
