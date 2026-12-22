import {
  agirlikliMi,
  antrenmanYaz,
  hepsiniYaz,
  uyeler,
  yapilanSetler,
  type YapilanSet,
} from './antrenman';
import type { Durum } from './depo';
import { adBul, hareketAdlari, type Nokta } from './gelisim';
import { gunKaydi } from './gunluk';
import { haftaninGunu, idmanGunuMu, sporOku } from './program';
import { gunEkle, gunFarki } from './tarih';

/** Set işaretlenen günler; en yenisi başta. */
export const antrenmanGunleri = (d: Durum) =>
  Object.entries(d.gunluk ?? {})
    .map(([tarih, g]) => {
      const setler = Object.values(g.setler ?? {}).filter((n) => n > 0);
      return {
        tarih,
        ad: g.antrenman?.ad || 'Antrenman',
        sn: g.antrenman?.sn ?? 0,
        hareket: setler.length,
        set: setler.reduce((t, n) => t + n, 0),
      };
    })
    .filter((g) => g.set > 0)
    .sort((a, b) => b.tarih.localeCompare(a.tarih));

/** O gün yapılan hareketler, yapıldığı sırayla. */
export function gunDokumu(d: Durum, tarih: string) {
  const g = gunKaydi(d, tarih);
  const ad = hareketAdlari(d);
  const agirlikli = new Set(
    Object.values(d.program?.spor ?? {})
      .flatMap((m) => sporOku(m).hareketler.flatMap(uyeler))
      .filter(agirlikliMi)
      .map((h) => h.anahtar),
  );
  return Object.entries(g.setler ?? {})
    .filter(([, n]) => n > 0)
    .map(([anahtar]) => {
      const setler = yapilanSetler(g, anahtar);
      return {
        anahtar,
        ad: adBul(ad, anahtar),
        setler,
        /** Ağırlığı ve tekrarı düzeltilebilir. */
        agirlikli: agirlikli.has(anahtar) || setler.some((s) => s.kg > 0 || s.tekrar > 0),
      };
    });
}

export interface HareketGunu {
  tarih: string;
  setler: YapilanSet[];
}

/** Hareketin bütün günleri; en yenisi başta. */
export const hareketGecmisi = (d: Durum, anahtar: string): HareketGunu[] =>
  Object.entries(d.gunluk ?? {})
    .map(([tarih, g]) => ({ tarih, setler: yapilanSetler(g, anahtar) }))
    .filter((x) => x.setler.length > 0)
    .sort((a, b) => b.tarih.localeCompare(a.tarih));

/** Bir ay öncesine en yakın gün; üç haftadan yeni ve altı haftadan eski olan sayılmaz. */
export function birAyOnce(l: HareketGunu[], bugun: string): HareketGunu | null {
  const uzaklik = (x: HareketGunu) => Math.abs(gunFarki(x.tarih, bugun) - 30);
  const uygun = l.filter((x) => {
    const g = gunFarki(x.tarih, bugun);
    return g >= 21 && g <= 42;
  });
  return uygun.sort((a, b) => uzaklik(a) - uzaklik(b))[0] ?? null;
}

const sayi = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });

/** "20 kg × 8"; satır sonunda bölünmez, bilinmeyen kısım yazılmaz. */
export function setYaz({ kg, tekrar }: YapilanSet): string {
  if (kg > 0) return tekrar > 0 ? `${sayi(kg)}\u00a0kg\u00a0×\u00a0${tekrar}` : `${sayi(kg)} kg`;
  return tekrar > 0 ? `${tekrar} tekrar` : 'Yapıldı';
}

/** Set düğmesine sığan hali: "20×8"; bilinmeyen tekrar "?", hiç yazılmamış set "Yaz". */
export function setKisa({ kg, tekrar }: YapilanSet): string {
  if (kg === 0) return tekrar === 0 ? 'Yaz' : `${tekrar} tekrar`;
  return `${sayi(kg)}×${tekrar || '?'}`;
}

/** Tekrarı bilinmeyen sete dokununca sayılmaya başlanacak yer: son bilinen tekrar, yoksa 8. */
export const tekrarBasi = (d: Durum, anahtar: string): number =>
  hareketGecmisi(d, anahtar)
    .flatMap((x) => x.setler)
    .find((s) => s.tekrar > 0)?.tekrar ?? 8;

/** "20 kg × 8 · 22,5 kg × 8"; setler aynıysa "20 kg × 8 (3 set)", ayrıntı yoksa "3 set". */
export function setlerYaz(l: YapilanSet[]): string {
  if (l.every((s) => s.kg === 0 && s.tekrar === 0)) return `${l.length} set`;
  const [ilk, ...diger] = l.map(setYaz);
  if (ilk !== undefined && diger.length > 0 && diger.every((x) => x === ilk))
    return `${ilk} (${l.length} set)`;
  return l.map(setYaz).join(' · ');
}

export interface Rekor {
  anahtar: string;
  ad: string;
  kg: number;
  /** O günden önceki en ağır set. */
  onceki: number;
}

export interface TekrarRekoru {
  anahtar: string;
  ad: string;
  kg: number;
  tekrar: number;
  /** Bu ağırlıkta ya da daha ağırında önceki en çok tekrar. */
  onceki: number;
}

/** Aynı ağırlıkla ilk kez bu kadar çok tekrar; birden çoksa en ağır olan. */
function tekrarRekoru(setler: YapilanSet[], eski: YapilanSet[]) {
  return setler
    .filter((s) => s.kg > 0)
    .map((s) => ({
      ...s,
      onceki: eski.some((e) => e.kg === s.kg && e.tekrar > 0)
        ? Math.max(...eski.filter((e) => e.kg >= s.kg).map((e) => e.tekrar))
        : Infinity,
    }))
    .filter((s) => s.tekrar > s.onceki)
    .sort((a, b) => b.kg - a.kg || b.tekrar - a.tekrar)[0];
}

/** Biten antrenmanın özeti: kaldırılan toplam ağırlık, ilk kez çıkılan ağırlık ve tekrarlar. */
export function antrenmanOzeti(
  d: Durum,
  tarih: string,
): { kaldirilan: number; rekorlar: Rekor[]; tekrarRekorlari: TekrarRekoru[] } {
  const g = gunKaydi(d, tarih);
  const adlar = hareketAdlari(d);
  let kaldirilan = 0;
  const rekorlar: Rekor[] = [];
  const tekrarRekorlari: TekrarRekoru[] = [];
  for (const anahtar of Object.keys(g.setler ?? {})) {
    const setler = yapilanSetler(g, anahtar);
    kaldirilan += setler.reduce((t, s) => t + s.kg * s.tekrar, 0);
    const eski = Object.entries(d.gunluk ?? {})
      .filter(([t]) => t < tarih)
      .flatMap(([, x]) => yapilanSetler(x, anahtar));
    const kg = Math.max(0, ...setler.map((s) => s.kg));
    const onceki = Math.max(0, ...eski.map((s) => s.kg));
    const ad = adBul(adlar, anahtar);
    // İlk kez yapılan hareketin geçecek eski ağırlığı yoktur; rekor sayılmaz.
    if (onceki > 0 && kg > onceki) {
      rekorlar.push({ anahtar, ad, kg, onceki });
      continue;
    }
    const r = tekrarRekoru(setler, eski);
    if (r) tekrarRekorlari.push({ anahtar, ad, ...r });
  }
  return { kaldirilan: Math.round(kaldirilan), rekorlar, tekrarRekorlari };
}

/** Bir kez kaldırılabilecek tahmini ağırlık (Epley); tekrar artışını da ilerleme sayar. */
export const tahminiGuc = ({ kg, tekrar }: YapilanSet): number =>
  tekrar <= 0 ? 0 : tekrar === 1 ? kg : kg * (1 + tekrar / 30);

/** Gün gün en iyi tahmini güç; tekrarı bilinmeyen gün katılmaz. */
export const gucSerisi = (d: Durum, anahtar: string): Nokta[] =>
  hareketGecmisi(d, anahtar)
    .map((x) => ({
      tarih: x.tarih,
      deger: Math.round(Math.max(...x.setler.map(tahminiGuc)) * 10) / 10,
    }))
    .filter((x) => x.deger > 0)
    .reverse();

/** Yapılıp o gün işaretlenmeyen idmanı ekler; bilinmeyen tekrar uydurulmaz. */
export function unutulaniEkle(d: Durum, tarih: string, gun: number): Durum {
  const a = sporOku(d.program?.spor?.[gun] ?? '');
  if (a.hareketler.length === 0) return d;
  return antrenmanYaz(hepsiniYaz(d, tarih, a.hareketler, true), tarih, { ad: a.ad, gun });
}

/** Programda idman olup kaydı olmayan son gün; iki haftada yoksa dün. */
export function sonBosGun(d: Durum, bugun: string): string {
  for (let i = 1; i <= 14; i++) {
    const t = gunEkle(bugun, -i);
    const yapildi = Object.values(gunKaydi(d, t).setler ?? {}).some((n) => n > 0);
    if (!yapildi && idmanGunuMu(d.program, haftaninGunu(t))) return t;
  }
  return gunEkle(bugun, -1);
}

/** O günün antrenmanını siler; takviye işaretleri kalır. */
export function antrenmaniSil(d: Durum, tarih: string): Durum {
  const antrenmanAlanlari = ['setler', 'kg', 'setKg', 'tekrar', 'antrenman'];
  const gunluk = { ...d.gunluk };
  const kalan = Object.fromEntries(
    Object.entries(gunKaydi(d, tarih)).filter(([k]) => !antrenmanAlanlari.includes(k)),
  );
  if (Object.keys(kalan).length > 0) gunluk[tarih] = kalan;
  else Reflect.deleteProperty(gunluk, tarih);
  return { ...d, gunluk };
}
