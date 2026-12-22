// Tarihler saat dilimi kaymasın diye YYYY-AA-GG metni olarak tutulur.
const GUN = 86_400_000;
const ms = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const iso = (zaman: number) => new Date(zaman).toISOString().slice(0, 10);

export const bugunIso = (simdi = new Date()): string =>
  [simdi.getFullYear(), simdi.getMonth() + 1, simdi.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');

export const gunEkle = (tarih: string, gun: number): string => iso(ms(tarih) + gun * GUN);

export const gunFarki = (bas: string, son: string): number => Math.round((ms(son) - ms(bas)) / GUN);

/** 31 Şubat gibi olmayan tarihte null döner. */
export function tarihYap(yil: number, ay: number, gun: number): string | null {
  const t = `${yil}-${String(ay).padStart(2, '0')}-${String(gun).padStart(2, '0')}`;
  const zaman = ms(t);
  return Number.isNaN(zaman) || iso(zaman) !== t ? null : t;
}
