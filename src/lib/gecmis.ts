import { yapilanSetler, type YapilanSet } from './antrenman';
import type { Durum } from './depo';
import { hareketAdlari } from './gelisim';
import { gunKaydi } from './gunluk';
import { gunFarki } from './tarih';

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
    .map(([anahtar]) => ({
      anahtar,
      ad: ad.get(anahtar) ?? anahtar,
      setler: yapilanSetler(g, anahtar),
    }));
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

/** "20 kg × 8 · 22,5 kg × 8"; hiç ayrıntı yoksa yalnız set sayısı. */
export const setlerYaz = (l: YapilanSet[]): string =>
  l.every((s) => s.kg === 0 && s.tekrar === 0) ? `${l.length} set` : l.map(setYaz).join(' · ');
