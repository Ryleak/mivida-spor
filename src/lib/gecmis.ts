import { antrenmanYaz, hepsiniYaz, yapilanSetler, type YapilanSet } from './antrenman';
import type { Durum } from './depo';
import { adBul, hareketAdlari } from './gelisim';
import { gunKaydi } from './gunluk';
import { haftaninGunu, idmanGunuMu, sporOku } from './program';
import { gunEkle } from './tarih';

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
  return Object.entries(g.setler ?? {})
    .filter(([, n]) => n > 0)
    .map(([anahtar]) => ({ anahtar, ad: adBul(ad, anahtar), setler: yapilanSetler(g, anahtar) }));
}

const sayi = (n: number) => n.toLocaleString('tr-TR', { maximumFractionDigits: 2 });

/** "20 kg × 8"; satır sonunda bölünmez, bilinmeyen kısım yazılmaz. */
function setYaz({ kg, tekrar }: YapilanSet): string {
  if (kg > 0) return tekrar > 0 ? `${sayi(kg)}\u00a0kg\u00a0×\u00a0${tekrar}` : `${sayi(kg)} kg`;
  return tekrar > 0 ? `${tekrar} tekrar` : 'Yapıldı';
}

/** "20 kg × 8 · 22,5 kg × 8"; setler aynıysa "20 kg × 8 (3 set)", ayrıntı yoksa "3 set". */
export function setlerYaz(l: YapilanSet[]): string {
  if (l.every((s) => s.kg === 0 && s.tekrar === 0)) return `${l.length} set`;
  const [ilk, ...diger] = l.map(setYaz);
  if (ilk !== undefined && diger.length > 0 && diger.every((x) => x === ilk))
    return `${ilk} (${l.length} set)`;
  return l.map(setYaz).join(' · ');
}

/** Yapılıp o gün işaretlenmeyen idmanı ekler. */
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
