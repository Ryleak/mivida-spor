import { useEffect, useState } from 'preact/hooks';
import { bosDurum, disaAktar, kaydet, oku, type Durum, type OkumaSorunu } from '../lib/depo';
import { gistAyariOku, surumuUnut } from '../lib/gist';
import { UYGULAMA } from '../lib/kimlik';
import { kayitGunu, KRONOMETRE_ANAHTARI } from '../lib/kronometre';
import { surumBul, yeniSurumVar } from '../lib/surum';
import { bugunIso } from '../lib/tarih';
import { yol } from '../lib/yol';
import { ayarKaydet, bulut, bulutaBildir, BULUTTAN_GELDI } from './otoKayit';

export interface Bildirim {
  metin: string;
  /** Geri al bu duruma döner. */
  onceki?: Durum;
}

const YENILENDI = `${UYGULAMA.id}:yenilendi`;

function ilkDurum(): { durum: Durum; sorun: OkumaSorunu } {
  try {
    const { durum, sorun } = oku(localStorage);
    const ayar = sorun ? gistAyariOku(localStorage) : null;
    if (ayar) ayarKaydet(surumuUnut(ayar));
    return { durum, sorun };
  } catch {
    return { durum: bosDurum(), sorun: null };
  }
}

/** Bugün; süren antrenman gece yarısını geçtiyse onun başladığı gün. */
function gunuBul(): string {
  try {
    return kayitGunu(localStorage.getItem(KRONOMETRE_ANAHTARI), bugunIso(), Date.now());
  } catch {
    return bugunIso();
  }
}

/** Kayıt, bugünün tarihi, bildirim; sürüm ve bulut denetimi. Uygulamada bir kez çağrılır. */
export function useDurum() {
  const [ilk] = useState(ilkDurum);
  const [durum, setDurum] = useState(ilk.durum);
  const [bildirim, setBildirim] = useState<Bildirim | null>(
    ilk.sorun === 'tasindi'
      ? { metin: 'Eski Mivida’daki kaydın buraya kopyalandı. Eskisi yerinde duruyor.' }
      : null,
  );
  const [bugun, setBugun] = useState(gunuBul);

  useEffect(() => {
    // Başka sekmede yapılan değişiklik ezilmesin.
    const tazele = () => setDurum(ilkDurum().durum);
    const buluttan = () => {
      tazele();
      // Geri al düğmesi yok: önceki duruma dönmek öteki cihazın kaydını ezerdi.
      setBildirim({ metin: 'Öteki cihazdaki değişiklikler alındı.' });
    };
    let sonBakis = 0;
    // Telefonda açık kalan sekme eski sürümle çalışmasın: uygulamaya dönünce yayındakine bakılır.
    const surumBak = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - sonBakis < 60_000) return;
      sonBakis = Date.now();
      try {
        const html = await (await fetch(yol(), { cache: 'no-store' })).text();
        const acik = document.querySelector('astro-island')?.getAttribute('component-url') ?? null;
        const yayinda = surumBul(html);
        // Tarayıcı önbelleği eski sayfayı verse de aynı sürüm için bir kez yenilenir, döngüye girmez.
        if (yeniSurumVar(acik, yayinda) && sessionStorage.getItem(YENILENDI) !== yayinda) {
          sessionStorage.setItem(YENILENDI, yayinda ?? '');
          location.reload();
        }
      } catch {
        // İnternet yoksa açık sürümle devam edilir.
      }
    };
    let sonBulut = 0;
    const bulutBak = () => {
      if (document.visibilityState !== 'visible' || Date.now() - sonBulut < 60_000) return;
      sonBulut = Date.now();
      void bulut.denetle();
    };
    const internetGeldi = () => void bulut.denetle();
    void bulut.basla(disaAktar(durum)).then(bulutBak);
    const gunTazele = () => setBugun(gunuBul());
    // Kullanırken yenilenmez; yalnız uygulamaya geri dönülünce.
    const donus = () => {
      gunTazele();
      void surumBak();
      bulutBak();
    };
    // Uygulamadan çıkarken bekleyen bulut kaydı hemen gönderilir.
    const cikis = () => {
      if (document.visibilityState === 'hidden') void bulut.simdiGonder();
    };
    window.addEventListener('storage', tazele);
    window.addEventListener(BULUTTAN_GELDI, buluttan);
    document.addEventListener('visibilitychange', donus);
    document.addEventListener('visibilitychange', cikis);
    window.addEventListener('pageshow', donus);
    window.addEventListener('online', internetGeldi);
    // Açık duran ekran da gece yarısı yeni güne geçsin.
    const saat = setInterval(gunTazele, 60_000);
    return () => {
      clearInterval(saat);
      window.removeEventListener('storage', tazele);
      window.removeEventListener(BULUTTAN_GELDI, buluttan);
      window.removeEventListener('pageshow', donus);
      window.removeEventListener('online', internetGeldi);
      document.removeEventListener('visibilitychange', donus);
      document.removeEventListener('visibilitychange', cikis);
    };
  }, []);

  useEffect(() => {
    if (!bildirim) return;
    const z = setTimeout(() => setBildirim(null), 7000);
    return () => clearTimeout(z);
  }, [bildirim]);

  useEffect(() => {
    // Tarayıcıdan veriyi yer açmak için silmemesi istenir; reddederse uygulama yine çalışır.
    void navigator.storage?.persist?.().catch(() => false);
  }, []);

  function degistir(yeni: Durum, metin?: string): boolean {
    try {
      kaydet(yeni, localStorage);
    } catch {
      setBildirim({ metin: 'Kaydedilemedi. Cihazında yer kalmamış olabilir.' });
      return false;
    }
    setBildirim(metin ? { metin, onceki: durum } : null);
    setDurum(yeni);
    bulutaBildir(yeni);
    return true;
  }

  return { durum, bugun, degistir, bildirim };
}
