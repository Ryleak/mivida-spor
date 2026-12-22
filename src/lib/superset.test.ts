import { describe, expect, it } from 'vitest';
import {
  antrenmanYaz,
  gunlukDegisikligiBirak,
  gununMetni,
  hepsiniYaz,
  notYaz,
  programiYaz,
  setiDuzelt,
  setleriYaz,
  turuSil,
  uyeler,
  yapilanSayisi,
  yapilanSetler,
} from './antrenman';
import { bosDurum, type Durum } from './depo';
import { antrenmanGunleri, gunDokumu } from './gecmis';
import { gunKaydi } from './gunluk';
import { HAZIR_SPOR_SABLONLARI } from './hareketler';
import {
  hareketDegistir,
  hareketEkle,
  hedefSaniye,
  listedeMi,
  setEkle,
  sporOku,
  yukariAl,
  type Hareket,
} from './program';

const BUGUN = '2026-12-15';
const METIN = 'Kol:\nBiceps Curl 12 tekrar + Triceps Pushdown 10 tekrar 15 kg, 3 set 60 sn';
const [superset] = sporOku(METIN).hareketler as [Hareket];
const kayit = (d: Durum) => gunKaydi(d, BUGUN);

describe('süperset', () => {
  it('her hareketin ağırlığı ve tekrarı kendi adıyla yazılır', () => {
    let d = setleriYaz(bosDurum(), BUGUN, superset, 2);
    d = setiDuzelt(d, BUGUN, { anahtar: 'biceps curl' }, 1, { kg: 10 });
    expect(yapilanSetler(kayit(d), 'biceps curl')).toEqual([
      { kg: 0, tekrar: 12 },
      { kg: 10, tekrar: 12 },
    ]);
    expect(yapilanSetler(kayit(d), 'triceps pushdown')[0]).toEqual({ kg: 15, tekrar: 10 });
    expect(yapilanSayisi(kayit(d), superset)).toBe(2);
    expect(yapilanSayisi(kayit(turuSil(d, BUGUN, superset, 0)), superset)).toBe(1);
    const p = { ...d, program: { spor: { 2: METIN } } };
    expect(gunDokumu(p, BUGUN).map((x) => x.ad)).toEqual(['Biceps Curl', 'Triceps Pushdown']);
  });

  it('eski ortak kayıt tamamlanmış görünür, yeniden yazılınca iki kez sayılmaz', () => {
    const d: Durum = { ...bosDurum(), gunluk: { [BUGUN]: { setler: { [superset.anahtar]: 3 } } } };
    expect(yapilanSayisi(kayit(d), superset)).toBe(3);
    expect(antrenmanGunleri(hepsiniYaz(d, BUGUN, [superset], true))[0]?.set).toBe(6);
    expect(antrenmanGunleri(setleriYaz(d, BUGUN, superset, 0))).toEqual([]);
  });

  it('aynı hareket tek başına da varsa kayıtları karışmaz, tek olanın adı değişmez', () => {
    const l = sporOku(`${METIN}\nBiceps Curl 3x8`).hareketler;
    expect(l[1]?.anahtar).toBe('biceps curl');
    expect(l[0]?.uyeler?.[0]?.anahtar).toBe('biceps curl 2');
  });
});

describe('bugünlük değişiklik', () => {
  it('hazır programların hepsi metne çevrilip aynı okunur', () => {
    for (const m of HAZIR_SPOR_SABLONLARI.flatMap((s) => Object.values(s.spor)))
      expect(sporOku(yukariAl(m, 0)), m).toEqual(sporOku(m));
    expect(sporOku(yukariAl(METIN, 0))).toEqual(sporOku(METIN));
  });

  it('yerine konan hareket set, tekrar ve dinlenmeyi korur; ağırlığı taşımaz', () => {
    const m = hareketDegistir('Bacak:\nHack Squat 3x6-8 150 sn dinlenme 60 kg', 0, 0, 'Leg Press');
    const [h] = sporOku(m).hareketler;
    expect(h).toMatchObject({ anahtar: 'leg press', set: 3, dinlenme: 150, kg: null });
    expect(h?.adlar[0]?.hedef).toBe('6-8 tekrar');
    const s = sporOku(hareketDegistir(METIN, 0, 1, 'Dips')).hareketler[0] as Hareket;
    expect(uyeler(s).map((u) => [u.anahtar, u.kg])).toEqual([
      ['biceps curl', null],
      ['dips', null],
    ]);
  });

  it('hareket ve set ekler, anlaşılmayan yazıda metne dokunmaz', () => {
    const m = hareketEkle(METIN, 'Face Pull');
    expect(sporOku(m).hareketler[1]).toMatchObject({ anahtar: 'face pull', set: 3 });
    expect(sporOku(hareketEkle(METIN, 'Face Pull 2x15')).hareketler[1]?.set).toBe(2);
    expect(hareketEkle(METIN, '  ')).toBe(METIN);
    expect(sporOku(setEkle(METIN, 0)).hareketler[0]?.set).toBe(4);
    expect([listedeMi(METIN, 'biceps curl'), listedeMi(METIN, 'Row')]).toEqual([true, false]);
  });

  it('yalnız o gün geçerlidir; bırakınca ya da program yazılınca kalkar', () => {
    const d = antrenmanYaz({ ...bosDurum(), program: { spor: { 2: METIN } } }, BUGUN, {
      metin: 'Row 3x8',
      ad: 'Kol',
    });
    expect(gununMetni(d, BUGUN, 2)).toBe('Row 3x8');
    expect(gununMetni(d, '2026-12-22', 2)).toBe(METIN);
    expect(gununMetni(gunlukDegisikligiBirak(d, BUGUN), BUGUN, 2)).toBe(METIN);
    const y = programiYaz(d, { spor: { 2: 'Squat 3x5' } }, BUGUN);
    expect(gununMetni(y, BUGUN, 2)).toBe('Squat 3x5');
    expect(kayit(y).antrenman).toEqual({ ad: 'Kol' });
  });
});

it('süreli hareketin saniyesini bulur', () => {
  const sn = (m: string) => hedefSaniye(sporOku(m).hareketler[0] as Hareket);
  expect(['Plank 3x45 sn', 'Plank 3x30-45 sn', 'Isınma 8 dk', 'Row 3x8', METIN].map(sn)).toEqual([
    45,
    45,
    480,
    null,
    null,
  ]);
});

it('not yazılır, boş bırakılınca silinir', () => {
  const d = notYaz(bosDurum(), 'row', ' Koltuk 4 ');
  expect(d.hareketNot).toEqual({ row: 'Koltuk 4' });
  expect(notYaz(d, 'row', ' ').hareketNot).toEqual({});
});
