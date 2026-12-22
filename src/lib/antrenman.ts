import type { Durum } from './depo';
import { gunKaydi, gunYaz, oncekiKayit, sonKg, type GunKaydi } from './gunluk';
import { haftaninGunu, type Hareket, type Program } from './program';

/** Ağırlığı ve tekrarı yazılan hareket; süre tutulan ve süperset değildir. */
export const agirlikliMi = (h: Hareket): boolean =>
  h.adlar.length === 1 && /tekrar|kadar/.test(h.adlar[0]?.hedef ?? '');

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

/** "6-10 tekrar" → [6, 10]. */
export function tekrarAraligi(h: Hareket): [number, number] | null {
  const m = /(\d+)(?:\s*-\s*(\d+))?\s*tekrar/.exec(h.adlar[0]?.hedef ?? '');
  return m ? [Number(m[1]), Number(m[2] ?? m[1])] : null;
}

/** Hareketin ağırlığı: bugün yazılan, yoksa geçen seferki, yoksa programdaki. */
export const gecerliKg = (d: Durum, tarih: string, h: Hareket): number =>
  gunKaydi(d, tarih).kg?.[h.anahtar] ?? sonKg(d, h.anahtar, tarih) ?? h.kg ?? 0;

export interface YapilanSet {
  kg: number;
  /** Bilinmeyen 0. */
  tekrar: number;
}

/** Hareketin o günkü setleri; set başına ağırlık yoksa günün tek ağırlığı sayılır. */
export const yapilanSetler = (g: GunKaydi, anahtar: string): YapilanSet[] =>
  Array.from({ length: g.setler?.[anahtar] ?? 0 }, (_, i) => ({
    kg: g.setKg?.[anahtar]?.[i] ?? g.kg?.[anahtar] ?? 0,
    tekrar: g.tekrar?.[anahtar]?.[i] ?? 0,
  }));

function yaz(d: Durum, tarih: string, anahtar: string, l: YapilanSet[]): Durum {
  const k = gunKaydi(d, tarih);
  const kg = Object.fromEntries(Object.entries(k.kg ?? {}).filter(([x]) => x !== anahtar));
  const tepe = Math.max(0, ...l.map((s) => s.kg));
  return gunYaz(d, tarih, {
    setler: { ...k.setler, [anahtar]: l.length },
    setKg: { ...k.setKg, [anahtar]: l.map((s) => s.kg) },
    tekrar: { ...k.tekrar, [anahtar]: l.map((s) => s.tekrar) },
    kg: tepe > 0 ? { ...kg, [anahtar]: tepe } : kg,
  });
}

/**
 * Her setin ağırlığı: yapılan setinki yazılandır. Sıradakiler bir önceki setten başlar,
 * geçen sefer setler arasında artırılan ya da düşürülen kadar değişir.
 */
export function kgPlani(d: Durum, tarih: string, h: Hareket): number[] {
  const k = gunKaydi(d, tarih);
  const o = oncekiKayit(d, h.anahtar, tarih);
  const gecen = o ? yapilanSetler(gunKaydi(d, o.tarih), h.anahtar).map((s) => s.kg) : [];
  const l = yapilanSetler(k, h.anahtar).map((s) => s.kg);
  for (let i = l.length; i < h.set; i++) {
    const a = gecen[i - 1] ?? 0;
    const b = gecen[i] ?? 0;
    l.push(
      i === 0
        ? (k.kg?.[h.anahtar] ?? gecen[0] ?? gecerliKg(d, tarih, h))
        : Math.max(0, (l[i - 1] ?? 0) + (a > 0 && b > 0 ? b - a : 0)),
    );
  }
  return l;
}

/** Süpersetin eski ortak kaydı, üyeleri ayrı yazılınca kalkar; iki kez sayılmasın. */
function ortakKaydiSil(d: Durum, tarih: string, h: Hareket): Durum {
  const setler = gunKaydi(d, tarih).setler ?? {};
  if (!h.uyeler || !(h.anahtar in setler)) return d;
  return gunYaz(d, tarih, {
    setler: Object.fromEntries(Object.entries(setler).filter(([k]) => k !== h.anahtar)),
  });
}

/**
 * İlk `n` seti yapılmış sayar. Ekranda görünen ağırlık yazılır; tekrar geçen seferkiyle,
 * yoksa hedefin alt sınırıyla başlar. İkisi de set set düzeltilir.
 */
export function setleriYaz(d: Durum, tarih: string, h: Hareket, n: number): Durum {
  if (h.uyeler)
    return uyeler(h).reduce((t, u) => setleriYaz(t, tarih, u, n), ortakKaydiSil(d, tarih, h));
  const k = gunKaydi(d, tarih);
  if (!agirlikliMi(h)) return gunYaz(d, tarih, { setler: { ...k.setler, [h.anahtar]: n } });
  const onceki = oncekiKayit(d, h.anahtar, tarih)?.tekrar ?? [];
  const yazili = yapilanSetler(k, h.anahtar);
  const alt = tekrarAraligi(h)?.[0] ?? 0;
  return yaz(
    d,
    tarih,
    h.anahtar,
    kgPlani(d, tarih, h)
      .slice(0, n)
      .map((kg, i) => ({ kg, tekrar: yazili[i]?.tekrar || onceki[i] || alt })),
  );
}

const sinirla = (n: number) => Math.min(999, Math.max(0, n));

/** Yapılan tek setin ağırlığını ya da tekrarını düzeltir; diğer setler değişmez. */
export const setiDuzelt = (
  d: Durum,
  tarih: string,
  h: Pick<Hareket, 'anahtar'>,
  set: number,
  yeni: Partial<YapilanSet>,
): Durum =>
  yaz(
    d,
    tarih,
    h.anahtar,
    yapilanSetler(gunKaydi(d, tarih), h.anahtar).map((s, i) => {
      if (i !== set) return s;
      const x = { ...s, ...yeni };
      return { kg: sinirla(x.kg), tekrar: sinirla(Math.round(x.tekrar)) };
    }),
  );

/** Yanlışlıkla işaretlenen seti çıkarır. */
export const setiSil = (d: Durum, tarih: string, h: Pick<Hareket, 'anahtar'>, set: number): Durum =>
  yaz(
    d,
    tarih,
    h.anahtar,
    yapilanSetler(gunKaydi(d, tarih), h.anahtar).filter((_, i) => i !== set),
  );

/** Süpersette turu bütün hareketlerden çıkarır. */
export const turuSil = (d: Durum, tarih: string, h: Hareket, set: number): Durum =>
  uyeler(h).reduce((t, u) => setiSil(t, tarih, u, set), d);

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

/**
 * Bütün antrenmanı bitmiş sayar ya da işaretleri kaldırır. Yapılan setler korunur;
 * tek tek girilmeyen tekrar uydurulmaz, ağırlık yazılır.
 */
export function hepsiniYaz(d: Durum, tarih: string, l: Hareket[], bitti: boolean): Durum {
  const temiz = l.reduce((t, h) => ortakKaydiSil(t, tarih, h), d);
  const yeni = l.flatMap(uyeler).reduce((t, h) => {
    if (!bitti || !agirlikliMi(h)) return setleriYaz(t, tarih, h, bitti ? h.set : 0);
    const yazili = yapilanSetler(gunKaydi(t, tarih), h.anahtar);
    const setler = kgPlani(t, tarih, h).map((kg, i) => ({ kg, tekrar: yazili[i]?.tekrar ?? 0 }));
    return yaz(t, tarih, h.anahtar, setler);
  }, temiz);
  return antrenmanYaz(yeni, tarih, { bitti });
}

/** Geçen sefer her sette hedefin üst sınırına ulaşıldıysa ağırlık artırılabilir. */
export function artirabilirMi(
  h: Hareket,
  onceki: { kg: number; tekrar: number[] } | null,
): boolean {
  const ust = tekrarAraligi(h)?.[1];
  if (!onceki || onceki.kg <= 0 || ust === undefined || onceki.tekrar.length < h.set) return false;
  return onceki.tekrar.slice(0, h.set).every((n) => n >= ust);
}
