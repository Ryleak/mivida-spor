import { disaAktar, type Durum } from '../lib/depo';
import { bulutaYaz, bulutYeniMi, GIST_ANAHTARI, gistAyariOku, type GistAyari } from '../lib/gist';
import { UYGULAMA } from '../lib/kimlik';
import { otoBulut } from '../lib/otoBulut';
import { yedekAlindi } from '../lib/yedekHatirlat';
import { bugunIso } from '../lib/tarih';

export const ayarKaydet = (a: GistAyari | null) => {
  if (a) localStorage.setItem(GIST_ANAHTARI, JSON.stringify(a));
  else localStorage.removeItem(GIST_ANAHTARI);
};

const BEKLIYOR_ANAHTARI = `${UYGULAMA.id}:gist-bekliyor`;

/** Uygulamanın tek otomatik bulut kaydedicisi. */
export const bulut = otoBulut({
  ayarOku: () => gistAyariOku(localStorage),
  ayarYaz: (a) => {
    ayarKaydet(a);
    yedekAlindi(bugunIso());
  },
  yaz: (a, icerik, zorla) => bulutaYaz(a, icerik, zorla),
  yeniMi: (a) => bulutYeniMi(a),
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
