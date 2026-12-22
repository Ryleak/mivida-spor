import { describe, expect, it } from 'vitest';
import { bugununIsleri } from './bugunListe';
import { takviyeOku } from './program';

describe('bugununIsleri', () => {
  it('takviye ve antrenmanı günün akışına dizer', () => {
    const takviye = takviyeOku(
      'Yatmadan önce: ZMA\nSabah aç karnına: Prebiyotik\nSabah kahvaltı sonrası: D3\nAkşam: Glutamin',
    );
    expect(bugununIsleri(takviye, true).map((x) => x.anahtar)).toEqual([
      'takviye:Sabah aç karnına',
      'takviye:Sabah kahvaltı sonrası',
      'spor',
      'takviye:Akşam',
      'takviye:Yatmadan önce',
    ]);
  });

  it('boş programda boş liste verir', () => {
    expect(bugununIsleri([], false)).toEqual([]);
  });

  it('yazılı saatlere göre dizer; idman takviyesi yalnız antrenman günü çıkar', () => {
    const takviye = takviyeOku(
      'Öğün 1 (08:30): D3\nÖğün 3 (18:00): Kreatin\nÖğün 4 (22:50, idman günü): Whey\nYatmadan önce (23:30): Magnezyum',
    );
    expect(bugununIsleri(takviye, true).map((x) => [x.anahtar, x.saat])).toEqual([
      ['takviye:Öğün 1', '08:30'],
      ['takviye:Öğün 3', '18:00'],
      ['spor', undefined],
      ['takviye:Öğün 4', '22:50'],
      ['takviye:Yatmadan önce', '23:30'],
    ]);
    const dinlenme = bugununIsleri(takviye, false).map((x) => x.anahtar);
    expect(dinlenme).not.toContain('takviye:Öğün 4');
    expect(dinlenme).not.toContain('spor');
    expect(bugununIsleri(takviye, true, { spor: '07:00' })[0]).toMatchObject({
      anahtar: 'spor',
      saat: '07:00',
    });
  });
});
