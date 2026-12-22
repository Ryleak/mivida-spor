import { bosDurum, type Durum } from './depo';

const SPOR = `Bütün vücut:
Squat 3x10 20 kg 60 sn dinlenme
Şınav 3x12 45 sn dinlenme
Plank 3x30 sn 30 sn dinlenme`;

/** Uygulamayı boşken denemek isteyen için genel bir örnek. */
export const ornekDurum = (): Durum => ({
  ...bosDurum(),
  ornek: true,
  program: {
    spor: Object.fromEntries([1, 3, 5].map((g) => [g, SPOR])),
    takviye: 'Sabah: D vitamini',
  },
});

export const bosMu = (d: Durum): boolean =>
  !d.program?.takviye &&
  !d.programlar?.length &&
  !Object.values(d.program?.spor ?? {}).some(Boolean);

/** Örnek temizlenince her şey silinir; kendi kaydı olana örnek hiç önerilmez. */
export const ornekOnerilir = (d: Durum): boolean =>
  bosMu(d) && [d.gunluk, d.olcumler].every((x) => Object.keys(x ?? {}).length === 0);
