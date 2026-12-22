import { describe, expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { takviyeDurumu, takviyeIsaretle, takviyeIzliyor } from './gunluk';
import { takviyeAdi, takviyeDozu } from './program';
import { alimYaz, birimYaz, dozYaz, kutuEkle, takviyeRafi } from './takviye';

const BUGUN = '2026-12-10';
const durum = (x: Partial<Durum> = {}): Durum => ({
  ...bosDurum(),
  program: { takviye: 'Sabah: deneme 1 kapsül\nAkşam: deneme, örnek 5 g' },
  ...x,
});
describe('takviye', () => {
  it('kalan günü günlük doza göre bulur', () => {
    const raf = takviyeRafi(durum({ takviyeStok: { deneme: 15 } }));
    expect(raf.get('deneme')).toMatchObject({ gunluk: 2, doz: 15, gun: 7 });
    expect(raf.get('ornek')?.gun).toBeNull();
  });

  it('yeni kutu kalana eklenir', () => {
    const d = durum({ takviyeStok: { deneme: 3 }, takviyeKutu: { deneme: 60 } });
    expect(kutuEkle(d, 'deneme').takviyeStok).toEqual({ deneme: 63 });
  });

  it('miktarı ve birimini programdan okur; güç (mg) miktar sayılmaz', () => {
    expect(takviyeDozu('Glutamin 10 g')).toEqual({ miktar: 10, birim: 'g' });
    expect(takviyeDozu('D vitamini 2 kapsül')).toEqual({ miktar: 2, birim: 'adet' });
    expect(takviyeDozu('Berberin x2')).toEqual({ miktar: 2, birim: 'adet' });
    expect(takviyeDozu('Şurup 5 ml')).toEqual({ miktar: 5, birim: 'ml' });
    expect(takviyeDozu('Demir 20 mg')).toBeNull();
    expect(takviyeDozu('Prebiyotik (400 ml su ile)')).toBeNull();
    expect(takviyeDozu('Omega-3')).toBeNull();
    expect(takviyeAdi('Berberin x2')).toBe('Berberin');
    expect(takviyeAdi('Prebiyotik (400 ml su ile)')).toBe('Prebiyotik');
  });

  it('gramlı takviyede kalan gramdan düşer, gün günlük gramla bulunur', () => {
    let d = durum({
      program: { takviye: 'Sabah: Glutamin 10 g, D3 2 kapsül\nAkşam: Glutamin 10 g' },
      takviyeStok: { glutamin: 340, d3: 30 },
    });
    expect(takviyeRafi(d).get('glutamin')).toMatchObject({
      birim: 'g',
      kez: 2,
      alim: 10,
      gunluk: 20,
      gun: 17,
    });
    expect(takviyeRafi(d).get('d3')).toMatchObject({ birim: 'adet', gunluk: 2, gun: 15 });
    d = takviyeIsaretle(d, BUGUN, 'Sabah', ['Glutamin 10 g', 'D3 2 kapsül']);
    expect(d.takviyeStok).toEqual({ glutamin: 330, d3: 28 });
    d = takviyeIsaretle(d, BUGUN, 'Sabah', ['Glutamin 10 g', 'D3 2 kapsül']);
    expect(d.takviyeStok).toEqual({ glutamin: 340, d3: 30 });
  });

  it('eldekinden fazla alım işaretlenip geri alınınca stok artmaz', () => {
    const icerik = ['Deneme 2 kapsül'];
    let d = takviyeIsaretle(durum({ takviyeStok: { deneme: 1 } }), BUGUN, 'Sabah', icerik);
    expect(d.takviyeStok).toEqual({ deneme: 0 });
    d = takviyeIsaretle(d, BUGUN, 'Sabah', icerik);
    expect(d.takviyeStok).toEqual({ deneme: 1 });
  });

  it('işaretten sonra alım miktarı değişse de düşen kadar geri konur', () => {
    let d = durum({ takviyeStok: { deneme: 10 } });
    d = takviyeIsaretle(d, BUGUN, 'Sabah', ['Deneme 2 kapsül']);
    d = takviyeIsaretle(alimYaz(d, 'deneme', 5), BUGUN, 'Sabah', ['Deneme 2 kapsül']);
    expect(d.takviyeStok).toEqual({ deneme: 10 });
  });

  it('düşen miktarı yazmayan eski işaret bir alım geri koyar', () => {
    const d = durum({ takviyeStok: { deneme: 4 }, gunluk: { [BUGUN]: { takviye: ['Sabah'] } } });
    expect(takviyeIsaretle(d, BUGUN, 'Sabah', ['Deneme 2 kapsül']).takviyeStok).toEqual({
      deneme: 6,
    });
  });

  it('elle seçilen alım ve birim programdakinin önüne geçer', () => {
    let d = durum({ program: { takviye: 'Sabah: Kreatin' }, takviyeStok: { kreatin: 30 } });
    d = birimYaz(d, 'kreatin', 'g');
    expect(d.takviyeStok).toEqual({});
    d = alimYaz(dozYaz(d, 'kreatin', 300), 'kreatin', 5);
    expect(takviyeRafi(d).get('kreatin')).toMatchObject({ birim: 'g', alim: 5, gun: 60 });
    expect(takviyeIsaretle(d, BUGUN, 'Sabah', ['Kreatin']).takviyeStok).toEqual({ kreatin: 295 });
  });

  it('yalnız idman günü alınan, haftadaki idman sayısına göre biter', () => {
    const d = {
      ...bosDurum(),
      program: {
        spor: { '1': 'Squat 3x10', '4': 'Squat 3x10' },
        takviye: 'Gece (idman günü): Whey 40 g',
      },
      takviyeStok: { whey: 400 },
    };
    expect(takviyeRafi(d).get('whey')?.gun).toBe(35);
  });
});

describe('günün takviyesi', () => {
  const d = {
    ...bosDurum(),
    program: { spor: { '1': 'Squat 3x5' }, takviye: 'Sabah: D3\nİdman günü: kreatin 5 g' },
    gunluk: { '2026-12-14': { takviye: ['Sabah'] } },
  };
  it('alınmayanı bulur; idman günü olmayanı saymaz', () => {
    const p = takviyeDurumu(d, '2026-12-14', 1);
    expect([p.hepsi.length, p.kalan.map((z) => z.ad)]).toEqual([2, ['İdman günü']]);
    expect(takviyeDurumu(d, '2026-12-15', 2).hepsi).toHaveLength(1);
  });
  it('bir haftadır işaretlemeyene sorulmaz', () => {
    expect(takviyeIzliyor(d, '2026-12-15')).toBe(true);
    expect(takviyeIzliyor(d, '2026-12-25')).toBe(false);
  });
});
