import { z } from 'zod';
import type { Durum } from './depo';

export const ayarSemasi = z.looseObject({
  /** Set bitince dinlenme kendiliğinden sayar. */
  otoDinlenme: z.boolean().optional(),
  /** Dinlenme dolunca ses çalar. */
  ses: z.boolean().optional(),
  /** Dinlenme dolunca titrer. */
  titresim: z.boolean().optional(),
  /** Antrenman saati çalışırken ekran kapanmaz. */
  ekranAcik: z.boolean().optional(),
  /** Süre dolunca uygulama arkadaysa bildirim gelir. */
  bildirim: z.boolean().optional(),
  /** Geri sayım ses olarak çalar; telefon kilitliyken de sürer. */
  kilitli: z.boolean().optional(),
});

export interface Ayar {
  otoDinlenme: boolean;
  ses: boolean;
  titresim: boolean;
  ekranAcik: boolean;
  bildirim: boolean;
  kilitli: boolean;
}

export const ayarOku = (d: Durum): Ayar => ({
  otoDinlenme: d.ayar?.otoDinlenme ?? true,
  ses: d.ayar?.ses ?? true,
  titresim: d.ayar?.titresim ?? true,
  ekranAcik: d.ayar?.ekranAcik ?? true,
  bildirim: d.ayar?.bildirim ?? false,
  kilitli: d.ayar?.kilitli ?? false,
});

export const ayarYaz = (d: Durum, yeni: Partial<Ayar>): Durum => ({
  ...d,
  ayar: { ...d.ayar, ...yeni },
});
