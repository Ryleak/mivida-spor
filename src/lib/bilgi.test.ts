import { describe, expect, it } from 'vitest';
import { BILGI_KONULARI, KAYNAKLAR, bilgiKonusu, kaynakBul } from './bilgi';

describe('bilgi rehberi', () => {
  it('konu ve kaynak kimlikleri benzersiz', () => {
    const k = BILGI_KONULARI.map((x) => x.id);
    expect(new Set(k).size).toBe(k.length);
    const a = KAYNAKLAR.map((x) => x.id);
    expect(new Set(a).size).toBe(a.length);
  });

  it('konuların andığı her kaynak tanımlı ve her kaynak en az bir konuda geçiyor', () => {
    const anilan = new Set(BILGI_KONULARI.flatMap((x) => x.kaynaklar));
    for (const id of anilan) expect(kaynakBul(id), id).toBeDefined();
    for (const k of KAYNAKLAR) expect(anilan.has(k.id), k.id).toBe(true);
  });

  it('her konunun en az bir dolu bölümü var', () => {
    for (const k of BILGI_KONULARI) {
      expect(k.bolumler.length).toBeGreaterThan(0);
      for (const b of k.bolumler) expect(b.maddeler.length).toBeGreaterThan(0);
    }
    expect(bilgiKonusu('nefes')?.ad).toBe('Diyafram ve nefes');
  });
});
