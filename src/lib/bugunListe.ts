import { gununTakviyesi, type TakviyeZamani } from './program';
import { duzle } from './metin';

interface IsTemeli {
  anahtar: string;
  sira: number;
  /** Yalnız yazılmış ya da seçilmişse. */
  saat?: string;
}
export type Is = IsTemeli & ({ tur: 'takviye'; zaman: TakviyeZamani } | { tur: 'spor' });

/** Takviye zamanının günün neresine düştüğü (0 sabah, 100 gece). */
export function zamanSirasi(ad: string): number {
  const d = duzle(ad);
  if (/yatmadan|gece|uyku/.test(d)) return 99;
  if (/ac karn|uyan/.test(d)) return 5;
  if (/kahvalti|sabah/.test(d)) return /sonra|tok|ile/.test(d) ? 15 : 8;
  if (/ogle/.test(d)) return /sonra/.test(d) ? 42 : 35;
  if (/antrenman|spor/.test(d)) return /once/.test(d) ? 48 : 55;
  if (/ikindi/.test(d)) return 60;
  if (/aksam/.test(d)) return /sonra/.test(d) ? 88 : 75;
  return 50;
}

/** "14:00" → günün akışındaki yeri; 08:00 = 10, 20:00 = 90. Gece yarısından sonrası güne eklenir. */
export function saatSirasi(saat: string): number {
  const [sa = 0, dk = 0] = saat.split(':').map(Number);
  const dakika = sa * 60 + dk + (sa < 4 ? 1440 : 0);
  return 10 + (dakika - 480) / 9;
}

/** Antrenman saati seçilmemişse idman günü takviyesinden: öncekinin ardı, sonrakinin öncesi. */
function sporSirasi(takviye: TakviyeZamani[]): number {
  for (const z of takviye) {
    if (z.gun !== 'idman' || !z.saat) continue;
    const s = saatSirasi(z.saat);
    if (/once/.test(duzle(z.ad))) return s + 5;
    if (/sonra/.test(duzle(z.ad)) || /whey|protein/.test(duzle(z.icerik.join(' ')))) return s - 10;
  }
  return 50;
}

/**
 * Bir günün takviye ve antrenmanı, günün akışına göre sıralı. `saatler` kullanıcının seçtikleri
 * ("takviye:Sabah", "spor"); programda yazılı saatten önce gelir.
 */
export function bugununIsleri(
  takviye: TakviyeZamani[],
  sporVar: boolean,
  saatler: Record<string, string> = {},
): Is[] {
  const saatli = (saat: string | undefined) => (saat ? { saat } : {});
  const l: Is[] = gununTakviyesi(takviye, sporVar).map((zaman): Is => {
    const saat = saatler[`takviye:${zaman.ad}`] ?? zaman.saat;
    return {
      tur: 'takviye',
      anahtar: `takviye:${zaman.ad}`,
      sira: saat ? saatSirasi(saat) : zamanSirasi(zaman.ad),
      zaman,
      ...saatli(saat),
    };
  });
  if (sporVar)
    l.push({
      tur: 'spor',
      anahtar: 'spor',
      sira: saatler.spor ? saatSirasi(saatler.spor) : sporSirasi(takviye),
      ...saatli(saatler.spor),
    });
  // Yatarken alınan, geç saatlinin de ardından gelir.
  const son = Math.max(0, ...l.map((x) => x.sira));
  for (const x of l) if (!x.saat && x.sira === 99 && son > 99) x.sira = son + 1;
  return l.sort((a, b) => a.sira - b.sira);
}
