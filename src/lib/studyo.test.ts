import { describe, expect, it } from 'vitest';
import { sporOku } from './program';
import {
  animasyonKimligi,
  iletidekiHareket,
  isinmaSirasi,
  sahneKimligi,
  studyoAdresi,
} from './studyo';

describe('hareket stüdyosu', () => {
  it('adres hareketi ve temayı taşır', () => {
    expect(studyoAdresi('rdl', 'koyu')).toBe('/form-studyo/?gomulu=koyu#rdl');
  });

  it('yalnız tanınan hareketin iletisini kabul eder', () => {
    expect(iletidekiHareket({ tur: 'form-studyo:hareket', id: 'rdl' })).toBe('rdl');
    expect(iletidekiHareket({ tur: 'form-studyo:hareket', id: '<b>' })).toBeNull();
    expect(iletidekiHareket({ tur: 'baska', id: 'rdl' })).toBeNull();
    expect(iletidekiHareket('rdl')).toBeNull();
    expect(iletidekiHareket(null)).toBeNull();
  });

  it('içe sıkıştırma kendi yönüyle, ikisi birlikteyse dışa açmayla açılır', () => {
    expect(animasyonKimligi('Hip Adduction Machine')).toBe('hip_abduction/ice');
    expect(animasyonKimligi('Hip Abduction Machine')).toBe('hip_abduction');
    expect(animasyonKimligi('Hip Abduction / Adduction')).toBe('hip_abduction');
    expect(animasyonKimligi('Romanian Deadlift')).toBe('rdl');
  });

  it('ısınma ve soğuma satırı günün sırasını açar', () => {
    const sira = (metin: string) => {
      const a = sporOku(metin);
      return a.hareketler.map((h) => isinmaSirasi(h, a));
    };
    expect(
      sira(
        'Alt Vücut A (Kalça):\nCross trainer ısınma + dinamik mobilite 8 dk\nLeg Extension 3x10\nEğimli yürüyüş 15 dk + soğuma esnetme 3 dk',
      ),
    ).toEqual(['sira_alt_isinma', null, 'sira_alt_soguma']);
    expect(sira('Üst Vücut B:\nIsınma 5 dk')).toEqual(['sira_ust_isinma']);
    expect(sira('Pazartesi:\nIsınma 5 dk\nBack Squat 3x8')[0]).toBe('sira_alt_isinma');
    expect(sira('Salı:\nIsınma 5 dk\nBench Press 3x8')[0]).toBe('sira_ust_isinma');
  });

  it('hızlı ısınma her gün aynı sırayı açar', () => {
    for (const gun of ['Alt Vücut A', 'Üst Vücut B']) {
      const a = sporOku(`${gun}:\nHızlı ısınma 4 dk\nHip Thrust 3x10`);
      expect(a.hareketler.map((h) => isinmaSirasi(h, a))).toEqual(['sira_hizli_isinma', null]);
    }
    expect(sahneKimligi('sira_hizli_isinma')).toBe('sira_hizli_isinma');
    expect(iletidekiHareket({ tur: 'form-studyo:hareket', id: 'yuruyen_sinav' })).toBe(
      'yuruyen_sinav',
    );
  });

  it('idman sonu satırları kendi sahnesini açar', () => {
    const a = sporOku(
      'Üst Vücut B:\nEğimli yürüyüş 15 dk\nHafif yürüyüş 8 dk\nKalça açma 5 dk\nKalça ve gövde 5 dk\nPelvik taban 2x10, 30 sn dinlenme\nDiyafram nefesi 5 dk\nHip Thrust 3x10',
    );
    expect(a.hareketler.map((h) => isinmaSirasi(h, a))).toEqual([
      'egimli_yuruyus',
      'egimli_yuruyus',
      'sira_kalca_acma',
      'sira_kalca_govde',
      'pelvik_taban',
      null,
      null,
    ]);
    expect(iletidekiHareket({ tur: 'form-studyo:hareket', id: 'yan_plank' })).toBe('yan_plank');
    expect(sahneKimligi('sira_kalca_govde')).toBe('sira_kalca_govde');
  });

  it('ısınma sahnelerinin iletisini tanır', () => {
    expect(iletidekiHareket({ tur: 'form-studyo:hareket', id: 'kedi_deve' })).toBe('kedi_deve');
    expect(sahneKimligi('sira_ust_soguma')).toBe('sira_ust_soguma');
  });

  it('adresteki kimlik bilinen bir sahneye iner', () => {
    expect(sahneKimligi('hip_abduction/ice')).toBe('hip_abduction/ice');
    expect(sahneKimligi('rdl')).toBe('rdl');
    expect(sahneKimligi('rdl/ice')).toBe(sahneKimligi(''));
  });
});
