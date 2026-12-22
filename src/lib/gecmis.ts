import { agirlikliMi, antrenmanYaz, hepsiniYaz, yapilanSetler, type YapilanSet } from './antrenman';
import type { Durum } from './depo';
import { adBul, hareketAdlari } from './gelisim';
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
      .flatMap((m) => sporOku(m).hareketler)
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

/** Biten antrenmanın özeti: kaldırılan toplam ağırlık ve ilk kez çıkılan ağırlıklar. */
export function antrenmanOzeti(d: Durum, tarih: string): { kaldirilan: number; rekorlar: Rekor[] } {
  const g = gunKaydi(d, tarih);
  const adlar = hareketAdlari(d);
  let kaldirilan = 0;
  const rekorlar: Rekor[] = [];
  for (const anahtar of Object.keys(g.setler ?? {})) {
    const setler = yapilanSetler(g, anahtar);
    kaldirilan += setler.reduce((t, s) => t + s.kg * s.tekrar, 0);
    const kg = Math.max(0, ...setler.map((s) => s.kg));
    const onceki = Math.max(
      0,
      ...Object.entries(d.gunluk ?? {})
        .filter(([t]) => t < tarih)
        .flatMap(([, x]) => yapilanSetler(x, anahtar).map((s) => s.kg)),
    );
    // İlk kez yapılan hareketin geçecek eski ağırlığı yoktur; rekor sayılmaz.
    if (onceki > 0 && kg > onceki)
      rekorlar.push({ anahtar, ad: adBul(adlar, anahtar), kg, onceki });
  }
  return { kaldirilan: Math.round(kaldirilan), rekorlar };
}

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
