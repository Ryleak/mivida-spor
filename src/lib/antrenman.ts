import type { Durum } from './depo';
import { gunKaydi, gunYaz, type GunKaydi } from './gunluk';
import { haftaninGunu, type Hareket, type Program } from './program';

/** Süpersetin hareketleri tek tek; tek hareket kendisidir. Kayıt bunların anahtarıyla tutulur. */
export const uyeler = (h: Hareket): Hareket[] =>
  !h.uyeler
    ? [h]
    : h.uyeler.flatMap((u, i) => {
        const x = h.adlar[i];
        return x ? [{ ...u, adlar: [x], set: h.set, dinlenme: h.dinlenme }] : [];
      });

/** Bitirilen set; süpersette bütün hareketleri yapılan tur sayılır. */
export function yapilanSayisi(k: GunKaydi, h: Hareket): number {
  const say = (anahtar: string) => k.setler?.[anahtar] ?? 0;
  // Üyeleri ayrı yazılmadan önceki süperset kaydı ortak anahtardadır.
  const uye = h.uyeler ? Math.min(...h.uyeler.map((u) => say(u.anahtar))) : 0;
  return Math.min(h.set, Math.max(say(h.anahtar), uye));
}

/** Bilinmeyen kilo ve tekrar 0'dır; yalnız eski kayıtlarda yazar (ADR-0011). */
export interface YapilanSet {
  kg: number;
  tekrar: number;
}

/** Hareketin o günkü setleri; set başına ağırlık yoksa günün tek ağırlığı sayılır. */
export const yapilanSetler = (g: GunKaydi, anahtar: string): YapilanSet[] =>
  Array.from({ length: g.setler?.[anahtar] ?? 0 }, (_, i) => ({
    kg: (g.setKg?.[anahtar] ? g.setKg[anahtar][i] : g.kg?.[anahtar]) ?? 0,
    tekrar: g.tekrar?.[anahtar]?.[i] ?? 0,
  }));

/** Süpersetin eski ortak kaydı, üyeleri ayrı yazılınca kalkar; iki kez sayılmasın. */
function ortakKaydiSil(d: Durum, tarih: string, h: Hareket): Durum {
  const setler = gunKaydi(d, tarih).setler ?? {};
  if (!h.uyeler || !(h.anahtar in setler)) return d;
  return gunYaz(d, tarih, {
    setler: Object.fromEntries(Object.entries(setler).filter(([k]) => k !== h.anahtar)),
  });
}

/** Hareketin ilk `n` seti yapılmış sayılır; eski kayıttaki kilo ve tekrar silinmez. */
export function setleriYaz(d: Durum, tarih: string, h: Hareket, n: number): Durum {
  const temiz = ortakKaydiSil(d, tarih, h);
  const yeni = Object.fromEntries(uyeler(h).map((u) => [u.anahtar, n]));
  return gunYaz(temiz, tarih, { setler: { ...gunKaydi(temiz, tarih).setler, ...yeni } });
}

/** O gün yapılacak idmanın programdaki günü; kullanıcı başka günü başlattıysa o. */
export const idmanGunu = (d: Durum, tarih: string): number =>
  gunKaydi(d, tarih).antrenman?.gun ?? haftaninGunu(tarih);

/** Günün idman metni; yalnız o gün için değiştirildiyse değişmiş hali. */
export const gununMetni = (d: Durum, tarih: string, gun: number): string =>
  (gun === idmanGunu(d, tarih) ? gunKaydi(d, tarih).antrenman?.metin : undefined) ??
  d.program?.spor?.[gun] ??
  '';

/** O günlük değişikliği bırakır, programdaki hale döner; yapılan setler kalır. */
export function gunlukDegisikligiBirak(d: Durum, tarih: string): Durum {
  const { antrenman } = gunKaydi(d, tarih);
  if (antrenman?.metin === undefined) return d;
  const kalan = { ...antrenman };
  delete kalan.metin;
  return gunYaz(d, tarih, { antrenman: kalan });
}

/** Programı yazar; bugünlük değişiklik yeni programın önüne geçmez. */
export const programiYaz = (d: Durum, program: Program, bugun: string): Durum => ({
  ...gunlukDegisikligiBirak(d, bugun),
  program,
});

/** Harekete kalıcı not; boş yazı notu siler. */
export function notYaz(d: Durum, anahtar: string, yazi: string): Durum {
  const l = Object.entries(d.hareketNot ?? {}).filter(([k]) => k !== anahtar);
  const temiz = yazi.trim();
  return { ...d, hareketNot: Object.fromEntries(temiz ? [...l, [anahtar, temiz]] : l) };
}

/** İki günün idmanını kalıcı olarak yer değiştirir; bugün sürmekte olan idman kendi metninde kalır. */
export function gunleriDegistir(d: Durum, a: number, b: number, bugun: string): Durum {
  const spor = { ...d.program?.spor };
  const [x, y] = [spor[a] ?? '', spor[b] ?? ''];
  spor[a] = y;
  spor[b] = x;
  const yeni: Durum = { ...d, program: { ...d.program, spor } };
  const gun = gunKaydi(d, bugun).antrenman?.gun;
  if (gun !== a && gun !== b) return yeni;
  return antrenmanYaz(yeni, bugun, { gun: gun === a ? b : a });
}

export const antrenmanYaz = (
  d: Durum,
  tarih: string,
  yeni: NonNullable<GunKaydi['antrenman']>,
): Durum => gunYaz(d, tarih, { antrenman: { ...gunKaydi(d, tarih).antrenman, ...yeni } });

/** Bütün antrenmanı bitmiş sayar ya da işaretleri kaldırır. */
export const hepsiniYaz = (d: Durum, tarih: string, l: Hareket[], bitti: boolean): Durum =>
  antrenmanYaz(
    l.reduce((t, h) => setleriYaz(t, tarih, h, bitti ? h.set : 0), d),
    tarih,
    { bitti },
  );

/** Bitince geçilecek hareket: sıradaki eksik olan; sonda kalmadıysa atlananlara döner. */
export function sonrakiSira(k: GunKaydi, l: Hareket[], sira: number): number | undefined {
  return l
    .map((_, i) => (sira + 1 + i) % l.length)
    .find((i) => {
      const h = l[i];
      return i !== sira && h !== undefined && yapilanSayisi(k, h) < h.set;
    });
}

/** Son seti geri alınacak hareket: `son` işaretlenen, yoksa açık olan, o da boşsa öncekiler. */
export function geriAlinacak(
  k: GunKaydi,
  l: Hareket[],
  sira: number,
  son: number | null,
): number | undefined {
  const oncekiler = Array.from({ length: l.length }, (_, i) => (sira - i + l.length) % l.length);
  return [...(son === null ? [] : [son]), ...oncekiler].find((i) => {
    const h = l[i];
    return h !== undefined && yapilanSayisi(k, h) > 0;
  });
}
