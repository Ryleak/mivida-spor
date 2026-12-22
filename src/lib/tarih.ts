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

/** Ayın takvimi, pazartesiden başlar; ay dışında kalan yer null. `ay` "2026-12". */
export function ayGunleri(ay: string): (string | null)[] {
  const ilk = `${ay}-01`;
  const bosluk = (new Date(ms(ilk)).getUTCDay() + 6) % 7;
  const gunler: (string | null)[] = Array.from({ length: bosluk }, () => null);
  for (let t = ilk; t.startsWith(ay); t = gunEkle(t, 1)) gunler.push(t);
  return gunler;
}

/** "2026-01", -1 → "2025-12". */
export function ayEkle(ay: string, n: number): string {
  const [y = 0, a = 1] = ay.split('-').map(Number);
  return new Date(Date.UTC(y, a - 1 + n, 1)).toISOString().slice(0, 7);
}

/** 31 Şubat gibi olmayan tarihte null döner. */
export function tarihYap(yil: number, ay: number, gun: number): string | null {
  const t = `${yil}-${String(ay).padStart(2, '0')}-${String(gun).padStart(2, '0')}`;
  const zaman = ms(t);
  return Number.isNaN(zaman) || iso(zaman) !== t ? null : t;
}
