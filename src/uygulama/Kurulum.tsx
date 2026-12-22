import { useState } from 'preact/hooks';

interface KurulumIstegi extends Event {
  prompt: () => Promise<unknown>;
}
let istek: KurulumIstegi | null = null;
// Tarayıcı bunu sayfa açılırken bir kez bildirir; sayfaya girilene kadar saklanır.
if (typeof window !== 'undefined')
  window.addEventListener('beforeinstallprompt', (e) => {
    istek = e as KurulumIstegi;
  });

export const kuruluMu = (): boolean => matchMedia('(display-mode: standalone)').matches;

/** Ana ekrana ekleme yolu; destekleyen tarayıcıda tek düğme. */
export default function Kurulum() {
  const [hazir, setHazir] = useState(istek !== null);
  const iphone = /iPhone|iPad/.test(navigator.userAgent);
  return (
    <>
      <p class="soluk">
        Ana ekrandan açılınca tam ekran çalışır, internetsiz de açılır ve verin daha güvende olur.
      </p>
      {hazir && (
        <button
          type="button"
          class="dugme"
          onClick={() => {
            void istek?.prompt();
            istek = null;
            setHazir(false);
          }}
        >
          Ana ekrana ekle
        </button>
      )}
      <section class="kutu">
        <h2>{iphone ? 'iPhone’da' : 'Elle ekleme'}</h2>
        <ol class="adimlar">
          {iphone ? (
            <>
              <li>Önce Ayarlar’daki Yedek sayfasından yedek al.</li>
              <li>Safari’de Paylaş’a dokun, “Ana Ekrana Ekle”yi seç.</li>
              <li>Ana ekrandaki uygulamayı aç; boş gelir.</li>
              <li>Orada Yedek sayfasından “Yedekten yükle” ile verini getir.</li>
            </>
          ) : (
            <>
              <li>Tarayıcının menüsünü aç (üç nokta).</li>
              <li>“Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç.</li>
            </>
          )}
        </ol>
      </section>
    </>
  );
}
