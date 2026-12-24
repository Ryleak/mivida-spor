import { disaAktar, iceAktar, kaydet, yukle, type Durum } from '../lib/depo';
import { bosMu } from '../lib/durum';
import {
  bulutaYaz,
  buluttanOku,
  bulutYeniMi,
  GIST_ANAHTARI,
  gistAyariOku,
  type GistAyari,
} from '../lib/gist';
import { UYGULAMA } from '../lib/kimlik';
import { otoBulut } from '../lib/otoBulut';
import { yedekAlindi } from '../lib/yedekHatirlat';
import { bugunIso } from '../lib/tarih';

export const ayarKaydet = (a: GistAyari | null) => {
  if (a) localStorage.setItem(GIST_ANAHTARI, JSON.stringify(a));
  else localStorage.removeItem(GIST_ANAHTARI);
};

const BEKLIYOR_ANAHTARI = `${UYGULAMA.id}:gist-bekliyor`;

/** Başka cihazın kaydı kendiliğinden alınınca yayılır; ekran yeni kaydı gösterir. */
export const BULUTTAN_GELDI = `${UYGULAMA.id}:buluttan`;

/** Uygulamanın tek otomatik bulut kaydedicisi. */
export const bulut = otoBulut({
  ayarOku: () => gistAyariOku(localStorage),
  ayarYaz: (a) => {
    ayarKaydet(a);
    yedekAlindi(bugunIso());
  },
  yaz: (a, icerik, zorla) => bulutaYaz(a, icerik, zorla),
  yeniMi: (a) => bulutYeniMi(a),
  oku: async (a) => {
    const s = await buluttanOku(a);
    let yeni: Durum;
    try {
      yeni = iceAktar(s.icerik);
    } catch {
      return null;
    }
    // Dolu cihaz boş kayıtla habersiz boşalmasın; o zaman kullanıcı seçer.
    if (bosMu(yeni) && !bosMu(yukle(localStorage))) return null;
    return () => {
      try {
        kaydet(yeni, localStorage);
      } catch {
        return false;
      }
      ayarKaydet(s.ayar);
      window.dispatchEvent(new Event(BULUTTAN_GELDI));
      return true;
    };
  },
  bekliyorOku: () => localStorage.getItem(BEKLIYOR_ANAHTARI) !== null,
  bekliyorYaz: (b) => {
    try {
      if (b) localStorage.setItem(BEKLIYOR_ANAHTARI, '1');
      else localStorage.removeItem(BEKLIYOR_ANAHTARI);
    } catch {
      // Yer yoksa yalnız bu oturumda hatırlanır.
    }
  },
  simdi: () => Date.now(),
  zamanla: (f, ms) => setTimeout(f, ms),
  iptal: (t) => clearTimeout(t as ReturnType<typeof setTimeout>),
});

export const bulutaBildir = (d: Durum) => bulut.degisti(disaAktar(d));
