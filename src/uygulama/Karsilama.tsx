import { UYGULAMA } from '../lib/kimlik';
import { safariSekmesi, uygulamaIciTarayici } from '../lib/yedekHatirlat';
import { yol } from '../lib/yol';

/** İlk açılış: uygulama ne yapar, nereden başlanır. */
export default function Karsilama({
  tanitim,
  ornek,
}: {
  tanitim: string;
  /** Verilirse "Önce örnekle dene" düğmesi çıkar. */
  ornek?: (() => void) | undefined;
}) {
  return (
    <section class="kutu">
      <div class="karsilama">
        <img src={yol('ikon.svg')} alt="" width="52" height="52" />
        <h2>{UYGULAMA.ad}’a hoş geldin</h2>
      </div>
      <p class="soluk">{tanitim} Üyelik yok; yazdıkların bu cihazda kalır.</p>
      {uygulamaIciTarayici(navigator.userAgent) ? (
        <p>
          Şu an başka bir uygulamanın içindesin. Verin kaybolmasın diye sağ üstteki menüden sayfayı
          Safari ya da Chrome’da aç.
        </p>
      ) : (
        safariSekmesi() && (
          <p>
            iPhone’da önce Paylaş’a dokunup “Ana Ekrana Ekle”yi seç, sonra oradan aç. Safari’de
            yazdıkların ana ekrandaki uygulamaya geçmez.
          </p>
        )
      )}
      <p class="soluk">Eski Mivida’yı kullandıysan oradan yedek al, burada Ayarlar’dan yükle.</p>
      {ornek && (
        <button type="button" class="dugme ikincil" onClick={ornek}>
          Önce örnekle dene
        </button>
      )}
    </section>
  );
}
