import { describe, expect, it } from 'vitest';
import {
  HAREKETLER_3D,
  HAZIR_SPOR_SABLONLARI,
  NEFES_PROTOKOLLERI,
  hareketBul,
  hareketIdIleBul,
  hareketToplamSuresi,
} from './hareketler';
import { sporOku } from './program';

describe('hareketler 3D katalogu', () => {
  it('24 benzersiz hareket ve gecerli poz/faz tanimi icerir', () => {
    expect(HAREKETLER_3D).toHaveLength(24);
    const idler = new Set(HAREKETLER_3D.map((h) => h.id));
    expect(idler.size).toBe(24);

    for (const h of HAREKETLER_3D) {
      expect(h.birincil.length).toBeGreaterThan(0);
      expect(h.fazlar.length).toBeGreaterThanOrEqual(4);
      expect(h.fazlar.at(-1)?.anahtar).toBe('es');
      expect(hareketToplamSuresi(h)).toBeGreaterThan(4);
      for (const f of h.fazlar) {
        expect(f.sn).toBeGreaterThan(0);
        expect(h.pozlar[f.bas]).toBeDefined();
        expect(h.pozlar[f.bitis]).toBeDefined();
      }
      // rootRot tum hareketlerde sifir olmali; egimler Hips uzerinden verilir.
      for (const poz of Object.values(h.pozlar)) {
        expect(poz.rootRot).toEqual([0, 0, 0]);
      }
    }
  });

  it('hareket adlarini ve anahtar kelimelerini dogru eslestirir', () => {
    expect(hareketBul('Seated Leg Curl')?.id).toBe('seated_leg_curl');
    expect(hareketBul('Barbell / Machine Hip Thrust')?.id).toBe('hip_thrust');
    expect(hareketBul('Romanian Deadlift (RDL)')?.id).toBe('rdl');
    expect(hareketBul('30° Incline Dumbbell / Chest Press')?.id).toBe('incline_press');
    expect(hareketBul('bilinmeyen hareket xyz')).toBeNull();
    expect(hareketIdIleBul('yok').id).toBe('seated_leg_curl');
  });

  it('hazir 4 gunluk sablonlar sporOku ile temiz okunur ve 3D hareketlerle eslesir', () => {
    expect(HAZIR_SPOR_SABLONLARI.length).toBeGreaterThanOrEqual(2);
    for (const s of HAZIR_SPOR_SABLONLARI) {
      const donus = s.id === 'alt-ust-donus';
      let eslesen = 0;
      for (const gun of [1, 2, 4, 5]) {
        const a = sporOku(s.spor[gun] ?? '');
        // Dönüş haftası bilerek kısadır: ilk dört hareket.
        expect(a.hareketler.length).toBeGreaterThanOrEqual(donus ? 4 : 6);
        for (const h of a.hareketler) {
          for (const parca of h.adlar) {
            if (hareketBul(parca.ad)) eslesen++;
          }
        }
      }
      // Hareketlerin çoğu 3D stüdyoda da var.
      expect(eslesen, s.id).toBeGreaterThanOrEqual(donus ? 14 : 22);
    }
  });

  it('nefes protokolleri gecerli surelere sahiptir', () => {
    expect(NEFES_PROTOKOLLERI).toHaveLength(3);
    for (const p of NEFES_PROTOKOLLERI) {
      expect(p.adimlar.length).toBeGreaterThanOrEqual(2);
      for (const a of p.adimlar) expect(a.sn).toBeGreaterThan(0);
    }
  });

  it('en uzun eşleşen adı seçer', () => {
    expect(hareketBul('Bulgarian Split Squat (Önce SOL bacak)')?.id).toBe('bulgarian');
    expect(hareketBul('Incline Dumbbell Curl')?.ad).toContain('Curl');
    expect(hareketBul('Deep Hack Squat')?.id).toBe('deep_squat');
    expect(hareketBul('Incline Dumbbell Press')?.id).toBe('incline_press');
  });
});
