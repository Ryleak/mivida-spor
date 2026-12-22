import { z } from 'zod';
import type { Durum } from './depo';

/** Ağırlık düğmelerinin artırıp azalttığı miktar, kg. */
export const KG_ADIMLARI = [1, 1.25, 2.5, 5] as const;

export const ayarSemasi = z.looseObject({
  /** Set bitince dinlenme kendiliğinden sayar. */
  otoDinlenme: z.boolean().optional(),
  /** Dinlenme dolunca ses çalar. */
  ses: z.boolean().optional(),
  /** Dinlenme dolunca titrer. */
  titresim: z.boolean().optional(),
  /** Antrenman saati çalışırken ekran kapanmaz. */
  ekranAcik: z.boolean().optional(),
  kgAdimi: z.number().positive().max(50).optional(),
});

export interface Ayar {
  otoDinlenme: boolean;
  ses: boolean;
  titresim: boolean;
  ekranAcik: boolean;
  kgAdimi: number;
}

export const ayarOku = (d: Durum): Ayar => ({
  otoDinlenme: d.ayar?.otoDinlenme ?? true,
  ses: d.ayar?.ses ?? true,
  titresim: d.ayar?.titresim ?? true,
  ekranAcik: d.ayar?.ekranAcik ?? false,
  kgAdimi: d.ayar?.kgAdimi ?? 2.5,
});

export const ayarYaz = (d: Durum, yeni: Partial<Ayar>): Durum => ({
  ...d,
  ayar: { ...d.ayar, ...yeni },
});
