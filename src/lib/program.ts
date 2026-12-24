import { z } from 'zod';
import { duzle } from './metin';

// Program, kullanıcının yazdığı metin olarak saklanır; ekranlar her seferinde metinden okur (ADR-0004).
export const programSemasi = z.looseObject({
  /** Haftanın günü (0 pazar) → o günün metni. */
  spor: z.record(z.string(), z.string()).optional(),
  takviye: z.string().optional(),
});
export type Program = z.infer<typeof programSemasi>;

export const kayitliProgramSemasi = z.looseObject({
  id: z.number().int(),
  ad: z.string(),
  spor: z.record(z.string(), z.string()),
});
export type KayitliProgram = z.infer<typeof kayitliProgramSemasi>;

export const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const GUN_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
/** Ekranda hafta pazartesi başlar. */
export const HAFTA = [1, 2, 3, 4, 5, 6, 0];
export const haftaninGunu = (tarih: string): number => new Date(`${tarih}T00:00:00Z`).getUTCDay();

const kucuk = (s: string) => s.toLocaleLowerCase('tr');
const satirlaraBol = (metin: string) =>
  metin
    .split('\n')
    .map((s) => s.replace(/^[\s\-•*]+/, '').trim())
    .filter(Boolean);

interface Bolum {
  ad: string;
  not: string;
  satirlar: string[];
}
const BASLIK = /^([^:()]{2,60}?)\s*(?:\(([^)]*)\))?\s*:\s*(.*)$/u;
/** "Ad: içerik" satırı yeni bölüm açar; sonraki satırlar ona eklenir. */
function bolumler(metin: string, ilkAd: string): Bolum[] {
  const l: Bolum[] = [];
  for (const satir of satirlaraBol(metin)) {
    const b = BASLIK.exec(satir);
    if (b) {
      const ad = b[1] ?? '';
      const not = b[2] ?? '';
      const ayni = l.filter((x) => x.ad === ad || x.ad.startsWith(`${ad} `)).length;
      const adVar = l.some((x) => x.ad === ad);
      l.push({ ad: adVar ? `${ad} ${ayni + 1}` : ad, not, satirlar: b[3] ? [b[3]] : [] });
      continue;
    }
    if (l.length === 0) l.push({ ad: ilkAd, not: '', satirlar: [] });
    l.at(-1)?.satirlar.push(satir);
  }
  return l;
}

const virgul = (s: string) =>
  s
    .split(/,(?!\d)|(?<!\d),|;/)
    .map((x) => x.trim())
    .filter(Boolean);

/** "18:00, idman günü" → "18:00". */
function saatOku(yazi: string): { saat?: string } {
  const m = /(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)/.exec(yazi);
  return m ? { saat: `${(m[1] ?? '').padStart(2, '0')}:${m[2] ?? ''}` } : {};
}

export interface TakviyeZamani {
  ad: string;
  icerik: string[];
  saat?: string;
  /** Yazılmışsa yalnız antrenman ya da yalnız dinlenme günü alınır. */
  gun?: 'idman' | 'dinlenme';
}
function takviyeGunu(yazi: string): Pick<TakviyeZamani, 'gun'> {
  const d = duzle(yazi);
  if (/(idman|antrenman|spor) gun/.test(d)) return { gun: 'idman' };
  if (/(dinlenme|off) gun/.test(d)) return { gun: 'dinlenme' };
  return {};
}
export const takviyeOku = (metin: string): TakviyeZamani[] =>
  bolumler(metin, 'Her gün').map((b) => ({
    ad: b.ad,
    icerik: b.satirlar.flatMap(virgul),
    ...saatOku(b.not),
    ...takviyeGunu(`${b.ad} ${b.not}`),
  }));

/** O gün alınacak takviyeler. */
export const gununTakviyesi = (l: TakviyeZamani[], idman: boolean): TakviyeZamani[] =>
  l.filter((z) => z.gun === undefined || (z.gun === 'idman') === idman);

const DOZ_BIRIMI = '(?:mcg|mg|gr?|gram|iu|ml|servis|ölçek|kapsül|tablet|hap|damla|adet|tane)';
const ADET_SAYISI = /(?:^|\s)(?:[x×]\s*(\d+)|(\d+)\s*[x×])(?![\p{L}\d])/iu;

/** "Kolajen 5 g" → "Kolajen": stok adı miktarsız tutulur. */
export const takviyeAdi = (yazi: string): string =>
  yazi
    .replace(/\([^)]*\)/g, ' ')
    .replace(new RegExp(`\\d+(?:[.,]\\d+)?\\s*${DOZ_BIRIMI}(?![\\p{L}])`, 'giu'), '')
    .replace(ADET_SAYISI, ' ')
    .replace(/\s+/g, ' ')
    .trim() || yazi;

export type TakviyeBirimi = 'adet' | 'g' | 'ml';
export interface TakviyeDozu {
  miktar: number;
  birim: TakviyeBirimi;
}

/**
 * Bir alımda ne kadar alındığı: "10 g", "2 kapsül", "x2", "5 ml". Etken madde
 * gücü (mg, mcg, IU) alınan miktar sayılmaz. Yazılmamışsa null.
 */
export function takviyeDozu(yazi: string): TakviyeDozu | null {
  const temiz = yazi.replace(/\([^)]*\)/g, ' ');
  const m = /(\d+(?:[.,]\d+)?)\s*(gr?|gram|ml|kapsül|tablet|hap|adet|tane)(?![\p{L}])/iu.exec(
    temiz,
  );
  if (m) {
    const birim = (m[2] ?? '').toLocaleLowerCase('tr');
    return {
      miktar: Number((m[1] ?? '0').replace(',', '.')),
      birim: /^g/.test(birim) ? 'g' : birim === 'ml' ? 'ml' : 'adet',
    };
  }
  const x = ADET_SAYISI.exec(temiz);
  return x ? { miktar: Number(x[1] ?? x[2]), birim: 'adet' } : null;
}

export interface Hareket {
  anahtar: string;
  /** Birden çoksa süpersettir. */
  adlar: { ad: string; hedef: string }[];
  set: number;
  dinlenme: number;
  kg: number | null;
  /** Yalnız süpersette: her hareketin kendi kayıt anahtarı ve ağırlığı, `adlar` sırasıyla. */
  uyeler?: { anahtar: string; kg: number | null }[];
}
/** Süpersette adlar artıyla birleşir. */
export const hareketAdi = (h: Hareket): string => h.adlar.map((x) => x.ad).join(' + ');
export interface Antrenman {
  ad: string;
  hareketler: Hareket[];
}

const SURE = '(?:saniye|sn|dakika|dk)';
const saniye = (n: string, birim: string) => Number(n) * (/^d/i.test(birim) ? 60 : 1);

function hareketParca(yazi: string) {
  let kalan = yazi;
  const al = (d: string): RegExpExecArray | null => {
    const m = new RegExp(d, 'iu').exec(kalan);
    if (m) kalan = `${kalan.slice(0, m.index)} ${kalan.slice(m.index + m[0].length)}`;
    return m;
  };
  const S = '(?![\\p{L}\\d])';
  const ara =
    al(`(?:dinlenme|ara)\\s*:?\\s*(\\d+)\\s*(${SURE})${S}`) ??
    al(`(\\d+)\\s*(${SURE})\\s*(?:dinlenme|ara)${S}`);
  let dinlenme = ara ? saniye(ara[1] ?? '0', ara[2] ?? '') : null;
  const kg = al(`(\\d+(?:[.,]\\d+)?)\\s*kg${S}`);
  const carpi = al(`(\\d+)\\s*[x×*]\\s*(\\d+(?:\\s*-\\s*\\d+)?|max)\\s*(${SURE}|tekrar)?${S}`);
  const set = carpi ?? al(`(\\d+)\\s*(?:set|tur)${S}`);
  let hedef = carpi ? `${carpi[2] ?? ''} ${carpi[3] ?? 'tekrar'}` : null;
  if (hedef === 'max tekrar') hedef = 'yapabildiğin kadar';
  if (hedef === null) {
    const tekrar = al(`(\\d+(?:\\s*-\\s*\\d+)?)\\s*tekrar${S}`);
    if (tekrar) hedef = `${tekrar[1] ?? ''} tekrar`;
    else if (al(`yapabildiğin kadar`)) hedef = 'yapabildiğin kadar';
  }
  const sure = al(`(\\d+)\\s*(${SURE})${S}`);
  if (sure && hedef === null) hedef = `${sure[1] ?? ''} ${/^d/i.test(sure[2] ?? '') ? 'dk' : 'sn'}`;
  else if (sure) dinlenme ??= saniye(sure[1] ?? '0', sure[2] ?? '');
  return {
    ad: kalan
      .replace(/\s+/g, ' ')
      // Sayılar çıkınca boşalan ayraç silinir; "(RDL)" gibi dolu ayraç addır, kalır.
      .replace(/\([\s,.;:\-–]*\)/gu, ' ')
      .replace(/[\s,.;:\-–]+\)/gu, ')')
      .replace(/^[\s,.;:)\-–]+|[\s,.;:(\-–]+$/gu, '')
      .replace(/(?:\s*,)+/g, ',')
      .replace(/\s+/g, ' '),
    hedef,
    set: set ? Number(set[1]) : null,
    dinlenme,
    kg: kg ? Number((kg[1] ?? '').replace(',', '.')) : null,
  };
}

export function sporOku(metin: string): Antrenman {
  let ad = '';
  const l: ReturnType<typeof hareketParca>[][] = [];
  for (const ham of satirlaraBol(metin)) {
    const satir = ham.replace(/^\d+[.)]\s+/, '');
    const b = /^([^:\d]{2,60}):$/u.exec(satir);
    if (b) {
      ad ||= (b[1] ?? '').trim();
      continue;
    }
    const parcalar = satir.split(/\s+\+\s+/).map(hareketParca);
    const ilk = parcalar[0];
    const onceki = l.at(-1)?.[0];
    // Yalnız set, tekrar ya da süre taşıyan satır önceki harekete aittir.
    if (parcalar.length === 1 && ilk && !ilk.ad && onceki) {
      onceki.hedef ??= ilk.hedef;
      onceki.set ??= ilk.set;
      onceki.dinlenme ??= ilk.dinlenme;
      onceki.kg ??= ilk.kg;
    } else if (parcalar.some((p) => p.ad)) l.push(parcalar.filter((p) => p.ad));
  }
  const sayac = new Map<string, number>();
  const anahtarYap = (taban: string) => {
    const kac = (sayac.get(taban) ?? 0) + 1;
    sayac.set(taban, kac);
    return kac > 1 ? `${taban} ${kac}` : taban;
  };
  const anahtarlar = l.map((p) => anahtarYap(duzle(p.map((x) => x.ad).join(' '))));
  // Süperset üyeleri sonra adlandırılır; tek başına yapılan hareketin anahtarı değişmez.
  const uyeler = l.map((p) =>
    p.length > 1 ? p.map((x) => ({ anahtar: anahtarYap(duzle(x.ad)), kg: x.kg })) : null,
  );
  return {
    ad,
    hareketler: l.map((p, i) => {
      const uye = uyeler[i];
      const set = Math.min(20, Math.max(1, ...p.map((x) => x.set ?? 1)));
      return {
        anahtar: anahtarlar[i] ?? '',
        adlar: p.map((x) => ({ ad: x.ad, hedef: x.hedef ?? '' })),
        set,
        dinlenme: p.find((x) => x.dinlenme !== null)?.dinlenme ?? (set > 1 ? 60 : 0),
        kg: p.find((x) => x.kg !== null)?.kg ?? null,
        ...(uye && { uyeler: uye }),
      };
    }),
  };
}

/** Haftanın o gününde antrenman var mı; "Dinlenme" adlı gün sayılmaz. */
export function idmanGunuMu(program: Program | undefined, gun: number): boolean {
  const a = sporOku(program?.spor?.[gun] ?? '');
  return a.hareketler.length > 0 && !/dinlenme/.test(duzle(a.ad));
}

const kgYaz = (kg: number | null | undefined) =>
  kg === null || kg === undefined ? '' : `${String(kg).replace('.', ',')} kg`;
const hareketYaz = (h: Hareket): string =>
  [
    h.adlar
      .map((x, i) => [x.ad, x.hedef, kgYaz(h.uyeler?.[i]?.kg)].filter(Boolean).join(' '))
      .join(' + '),
    `${h.set} set`,
    `${h.dinlenme} sn dinlenme`,
    h.uyeler ? '' : kgYaz(h.kg),
  ]
    .filter(Boolean)
    .join(', ');
const antrenmanMetni = ({ ad, hareketler }: Antrenman): string =>
  [...(ad ? [`${ad}:`] : []), ...hareketler.map(hareketYaz)].join('\n');

/** Hareketi bir sıra yukarı alır. */
export function yukariAl(metin: string, i: number): string {
  const a = sporOku(metin);
  const l = [...a.hareketler];
  const [x] = l.splice(i, 1);
  if (x) l.splice(Math.max(0, i - 1), 0, x);
  return antrenmanMetni({ ...a, hareketler: l });
}

/** Elle yazılan tek hareket; iki nokta başlık, artı süperset sayılmasın. */
const tekHareket = (yazi: string): Hareket | undefined =>
  sporOku(yazi.replace(/[:+\n]/g, ' ')).hareketler[0];

/** Bu hareket günün listesinde var mı; süperset üyeleri de sayılır. */
export function listedeMi(metin: string, yazi: string): boolean {
  const k = tekHareket(yazi)?.anahtar;
  return sporOku(metin).hareketler.some(
    (h) => h.anahtar === k || h.uyeler?.some((u) => u.anahtar === k),
  );
}

/** Hareketin yerine başkasını koyar; set, tekrar ve dinlenme kalır. `uye` süpersetteki sırasıdır. */
export function hareketDegistir(metin: string, i: number, uye: number, yazi: string): string {
  const a = sporOku(metin);
  const yeni = tekHareket(yazi)?.adlar[0];
  if (!yeni) return metin;
  return antrenmanMetni({
    ...a,
    hareketler: a.hareketler.map((h, j) =>
      j !== i
        ? h
        : {
            ...h,
            kg: null,
            adlar: h.adlar.map((x, k) =>
              k === uye ? { ad: yeni.ad, hedef: yeni.hedef || x.hedef } : x,
            ),
            ...(h.uyeler && {
              uyeler: h.uyeler.map((u, k) => (k === uye ? { ...u, kg: null } : u)),
            }),
          },
    ),
  });
}

/** Günün sonuna hareket ekler; seti ve tekrarı yazılmadıysa 3x8-12 sayılır. */
export function hareketEkle(metin: string, yazi: string): string {
  const h = tekHareket(yazi);
  if (!h) return metin;
  const x = h.adlar[0]?.hedef ? h : tekHareket(`${h.adlar[0]?.ad ?? ''} 3x8-12`);
  const a = sporOku(metin);
  return x ? antrenmanMetni({ ...a, hareketler: [...a.hareketler, x] }) : metin;
}

/** Harekete bir set ekler. */
export function setEkle(metin: string, i: number): string {
  const a = sporOku(metin);
  return antrenmanMetni({
    ...a,
    hareketler: a.hareketler.map((h, j) => (j === i ? { ...h, set: h.set + 1 } : h)),
  });
}

/** Süreyle yapılan hareketin saniyesi: "45 sn", "8 dk"; aralıkta üst sınır. Değilse null. */
export function hedefSaniye(h: Hareket): number | null {
  if (h.adlar.length !== 1) return null;
  const m = new RegExp(`^(\\d+)(?:\\s*-\\s*(\\d+))?\\s*(${SURE})$`, 'i').exec(
    h.adlar[0]?.hedef ?? '',
  );
  return m ? saniye(m[2] ?? m[1] ?? '0', m[3] ?? '') || null : null;
}

export type Bolge = 'omuz' | 'gogus' | 'sirt' | 'karin' | 'kol' | 'bacak' | 'baldir';
const BOLGE: [RegExp, Bolge[]][] = [
  [/\b(itis|push)\b/, ['omuz', 'gogus', 'kol']],
  [/\b(cekis|pull|lat|row)\b/, ['sirt', 'kol']],
  [/\b(gogus|bench|chest)\b/, ['gogus']],
  [/\b(omuz|shoulder|shrug|lateral)\b/, ['omuz']],
  [/\b(sirt|deadlift|back)\b/, ['sirt']],
  [/\b(kol|triceps|biceps|curl)\b/, ['kol']],
  [/\b(karin|plank|crunch|core)\b/, ['karin']],
  [/\b(bacak|leg|legs|squat|lunge|hip)\b/, ['bacak', 'baldir']],
  [/\b(kardiyo|yuruyus|kosu|calf)\b/, ['baldir']],
];
export function bolgeBul(a: Antrenman): Set<Bolge> {
  const bak = (yazi: string) =>
    new Set(BOLGE.filter(([d]) => d.test(duzle(yazi))).flatMap(([, b]) => b));
  const addan = bak(a.ad);
  return addan.size > 0
    ? addan
    : bak(a.hareketler.flatMap((h) => h.adlar.map((x) => x.ad)).join(' '));
}

function gunBul(yazi: string): number | null {
  const d = duzle(yazi);
  const i = [GUNLER, GUN_KISA].map((l) => l.map(duzle).indexOf(d)).find((x) => x >= 0);
  return i ?? null;
}
/** "Pazartesi-Cuma, pazar" → gün sayıları; anlaşılmazsa null. */
export function gunlerOku(yazi: string): number[] | null {
  const d = duzle(yazi);
  if (d === '' || d === 'her gun') return [...HAFTA];
  if (d === 'hafta ici') return [1, 2, 3, 4, 5];
  if (d === 'hafta sonu') return [6, 0];
  const l: number[] = [];
  for (const p of yazi.split(/,|\s+ve\s+/)) {
    const [a, b] = p.split(/[-–]/).map(gunBul);
    if (a === null || a === undefined || b === null) return null;
    for (let g = a; ; g = (g + 1) % 7) {
      l.push(g);
      if (b === undefined || g === b) break;
    }
  }
  return [...new Set(l)];
}

/** "# Spor pazartesi-cuma" gibi başlıklarla yazılmış bütün programı okur. */
export function programYapistir(
  metin: string,
  eski: Program,
): { program: Program; ozet: string[]; sorun: string | null } {
  const bolum: { tur: 'yabanci' | 'spor' | 'takviye'; gunler: number[]; l: string[] }[] = [];
  const ozet: string[] = [];
  const hata = (sorun: string) => ({ program: eski, ozet: [], sorun });
  for (const satir of metin.split('\n')) {
    const b = /^\s*#+\s*(\S+)\s*:?\s*(.*)$/.exec(satir);
    if (!b) {
      if (bolum.length === 0 && satir.trim())
        return hata('İlk satır başlık olmalı: # Spor ya da # Takviye');
      bolum.at(-1)?.l.push(satir);
      continue;
    }
    const ad = duzle(b[1] ?? '');
    const tur = /^(ogun|beslenme)/.test(ad)
      ? 'yabanci'
      : /^(spor|antrenman)/.test(ad)
        ? 'spor'
        : /^takviye/.test(ad)
          ? 'takviye'
          : null;
    const gunler = gunlerOku((b[2] ?? '').replace(/:\s*$/, ''));
    if (tur === null || (gunler === null && tur !== 'takviye'))
      return hata(`Anlaşılmayan başlık: ${satir.trim()}`);
    bolum.push({ tur, gunler: gunler ?? [], l: [] });
  }
  const program: Program = { ...eski, spor: { ...eski.spor } };
  for (const { tur, gunler, l } of bolum) {
    const m = l.join('\n').trim();
    if (!m) continue;
    if (tur === 'yabanci') {
      ozet.push('Öğün bölümü atlandı; onun yeri Mivida Yemek.');
      continue;
    }
    if (tur === 'takviye') {
      program.takviye = m;
      ozet.push(`Takviye: ${takviyeOku(m).length} zaman`);
      continue;
    }
    for (const g of gunler) program.spor = { ...program.spor, [g]: m };
    const kac = sporOku(m).hareketler.length;
    ozet.push(`${gunler.map((g) => GUN_KISA[g]).join(', ')}: ${kac} hareket`);
  }
  return { program, ozet, sorun: null };
}

/** "pazartesi-cuma, pazar": art arda gelen günler aralık olarak yazılır. */
function gunlerYaz(gunler: number[]): string {
  const ad = (i: number) => kucuk(GUNLER[HAFTA[i] ?? 0] ?? '');
  const sira = HAFTA.flatMap((g, i) => (gunler.includes(g) ? [i] : []));
  const parcalar: string[] = [];
  let bas = -1;
  sira.forEach((i, k) => {
    if (bas < 0) bas = i;
    if (sira[k + 1] !== i + 1) {
      parcalar.push(i > bas ? `${ad(bas)}-${ad(i)}` : ad(i));
      bas = -1;
    }
  });
  return parcalar.join(', ');
}

/** Kayıtlı programı, programYapistir'in okuyacağı metne geri çevirir. */
export function programMetni(program: Program): string {
  const bolumler: string[] = [];
  const gruplar = new Map<string, number[]>();
  for (const g of HAFTA) {
    const m = program.spor?.[g]?.trim();
    if (m) gruplar.set(m, [...(gruplar.get(m) ?? []), g]);
  }
  for (const [m, gunler] of gruplar) bolumler.push(`# Spor ${gunlerYaz(gunler)}\n${m}`);
  const t = program.takviye?.trim();
  if (t) bolumler.push(`# Takviye\n${t}`);
  return bolumler.join('\n\n');
}
