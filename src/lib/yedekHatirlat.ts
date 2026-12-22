import { UYGULAMA } from './kimlik';
import { gunFarki } from './tarih';

export const YEDEK_ANAHTARI = `${UYGULAMA.id}:yedek`;
const ARALIK = 7;

/** Son yedeğin üstünden bir hafta geçtiyse ya da hiç alınmadıysa doğrudur. */
export const yedekGecikti = (son: string | null, bugun: string): boolean =>
  son === null || !(gunFarki(son, bugun) < ARALIK);

export function yedekAlindi(bugun: string): void {
  try {
    localStorage.setItem(YEDEK_ANAHTARI, bugun);
  } catch {
    // Yer yoksa yalnız hatırlatma sürer.
  }
}

export function sonYedek(): string | null {
  try {
    return localStorage.getItem(YEDEK_ANAHTARI);
  } catch {
    return null;
  }
}

/** Bir haftalık kaydı olup yedeği eskiyen kişiye sorulur; yeni başlayana sorulmaz. */
export const yedekSorulsun = (
  gunler: readonly string[],
  son: string | null,
  bugun: string,
): boolean => gunler.some((g) => gunFarki(g, bugun) >= ARALIK) && yedekGecikti(son, bugun);

/** LinkedIn, Instagram gibi uygulamaların kendi tarayıcısı; verisi asıl tarayıcıya geçmez. */
export const uygulamaIciTarayici = (ua: string): boolean =>
  /LinkedInApp|Instagram|FBAN|FBAV|musical_ly|TikTok/i.test(ua);

/** iPhone'da Safari sekmesinde mi: orada veri uzun süre girilmezse silinebilir. */
export const safariSekmesi = (): boolean =>
  /iPhone|iPad/.test(navigator.userAgent) && !matchMedia('(display-mode: standalone)').matches;
