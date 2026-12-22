import { describe, expect, it } from 'vitest';
import { bosDurum, type Durum } from './depo';
import { oncekiKayit } from './gunluk';

const BUGUN = '2026-12-12';

describe('önceki kayıt', () => {
  it('bugünden önceki son ağırlığı verir; sıfırı ve bugünü saymaz', () => {
    const d: Durum = {
      ...bosDurum(),
      gunluk: {
        '2026-12-01': { kg: { squat: 40 }, setler: { squat: 3 } },
        '2026-12-05': { kg: { squat: 45 }, setler: { squat: 2 } },
        '2026-12-08': { kg: { squat: 0 } },
        [BUGUN]: { kg: { squat: 50 } },
      },
    };
    expect(oncekiKayit(d, 'squat', BUGUN)).toEqual({
      tarih: '2026-12-05',
      kg: 45,
      set: 2,
      tekrar: [],
    });
    expect(oncekiKayit(d, 'bench', BUGUN)).toBeNull();
  });
});
