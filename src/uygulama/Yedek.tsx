import { useEffect, useState } from 'preact/hooks';
import { disaAktar, iceAktar } from '../lib/depo';
import { UYGULAMA } from '../lib/kimlik';
import { gunFarki } from '../lib/tarih';
import { safariSekmesi, sonYedek, yedekAlindi } from '../lib/yedekHatirlat';
import { indir } from './indir';
import { useOnay } from './Onay';
import type { EkranOzellik } from './ortak';

/** "Bugün", "3 gün önce", "Alınmadı". */
export function yedekYazisi(bugun: string): string {
  const son = sonYedek();
  if (!son) return 'Alınmadı';
  const g = gunFarki(son, bugun);
  return g <= 0 ? 'Bugün' : g === 1 ? 'Dün' : `${g} gün önce`;
}

/** Telefonda paylaşım penceresi ("Dosyalara Kaydet"), bilgisayarda indirme. */
async function yedekVer(icerik: string, ad: string) {
  const dosya = new File([icerik], ad, { type: 'application/json' });
  if (
    matchMedia('(pointer: coarse)').matches &&
    'canShare' in navigator &&
    navigator.canShare({ files: [dosya] })
  ) {
    try {
      await navigator.share({ files: [dosya] });
      return true;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false;
    }
  }
  indir(icerik, ad, 'application/json');
  return true;
}

/** Yedek dosyası alma ve geri yükleme. */
export default function Yedek({ durum, bugun, degistir }: EkranOzellik) {
  const [sor, onay] = useOnay();
  const [mesaj, setMesaj] = useState<{ metin: string; hata: boolean } | null>(null);
  const [kalici, setKalici] = useState<boolean | null>(null);
  useEffect(() => {
    navigator.storage
      ?.persisted?.()
      .then(setKalici)
      .catch(() => setKalici(null));
  }, []);
  const gun = Object.keys(durum.gunluk ?? {}).length;
  const olcum = Object.keys(durum.olcumler ?? {}).length;

  async function yedektenAl(girdi: HTMLInputElement) {
    const dosya = girdi.files?.[0];
    if (!dosya) return;
    try {
      const yeni = iceAktar(await dosya.text());
      const tamam = await sor(
        'Yedekten yüklensin mi?',
        `Yedekte ${Object.keys(yeni.gunluk ?? {}).length} günlük kayıt var. Bu cihazdaki veriler yedektekiyle değiştirilecek.`,
        'Yükle',
      );
      if (tamam && degistir(yeni, 'Yedek geri yüklendi.')) setMesaj(null);
    } catch (e) {
      setMesaj({ metin: e instanceof Error ? e.message : 'Dosya okunamadı.', hata: true });
    }
    girdi.value = '';
  }

  return (
    <>
      {onay}
      <section class="kutu">
        <dl class="makrolar uclu">
          <div>
            <dt>Son yedek</dt>
            <dd>{yedekYazisi(bugun)}</dd>
          </div>
          <div>
            <dt>Kayıtlı gün</dt>
            <dd>{gun}</dd>
          </div>
          <div>
            <dt>Ölçüm</dt>
            <dd>{olcum}</dd>
          </div>
        </dl>
        <button
          type="button"
          class="dugme"
          onClick={() =>
            void yedekVer(disaAktar(durum), `${UYGULAMA.id}-yedek-${bugun}.json`).then((t) => {
              if (!t) return;
              yedekAlindi(bugun);
              setMesaj({ metin: 'Yedek hazırlandı.', hata: false });
            })
          }
        >
          Yedek al
        </button>
        <label class="dugme ikincil">
          Yedekten yükle
          <input
            class="gizli"
            type="file"
            accept="application/json"
            onChange={(e) => void yedektenAl(e.currentTarget)}
          />
        </label>
        {mesaj && (
          <p role="status" class={mesaj.hata ? 'kotu' : 'iyi'}>
            {mesaj.metin}
          </p>
        )}
      </section>
      <p class="soluk">
        Verilerin yalnız bu cihazda durur; yedek dosyasını başka bir yerde sakla. Eski Mivida’dan
        aldığın yedek de yüklenir, yalnız bu uygulamanın kısmı alınır.
      </p>
      {kalici === false && !safariSekmesi() && (
        <p class="soluk">
          Tarayıcı, cihazda yer azalırsa bu siteyi silebilir. Ana ekrana eklemek bu riski azaltır.
        </p>
      )}
      {safariSekmesi() && (
        <p class="soluk">
          iPhone’da Safari, uzun süre girmezsen verini silebilir. Önlemek için yedek al, Safari’de
          Paylaş’a dokunup “Ana Ekrana Ekle”yi seç. Ana ekrandaki uygulama boş açılır; orada
          “Yedekten yükle” ile verini geri getir.
        </p>
      )}
    </>
  );
}
