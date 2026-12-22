import { useEffect, useRef, useState } from 'preact/hooks';
import { hareketIdIleBul } from '../lib/hareketler';
import {
  ICE_SIKISTIRMA,
  iletidekiHareket,
  sahneKimligi,
  studyoAdresi,
  yalnizStudyoda,
} from '../lib/studyo';
import YedekStudyo from './Studyo';

const temaOku = (): 'acik' | 'koyu' => {
  const t = document.documentElement.dataset.tema;
  if (t === 'acik' || t === 'koyu') return t;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik';
};

/** Stüdyo bu sürede hazır olmazsa (spor salonunda internet yoksa) uygulamadaki açılır. */
const BEKLEME_MS = 15_000;

/** Kas modelli hareket stüdyosu; ayrı uygulamadır, burada çerçevede açılır (ADR-0008). */
export default function HareketStudyosu({ ilkId }: { ilkId: string }) {
  const cerceve = useRef<HTMLIFrameElement>(null);
  const [acilan, setAcilan] = useState<string | null>(null);
  const [yedek, setYedek] = useState(() => !navigator.onLine);
  // İçerik ölçülmeden alttaki kutu çizilmez; yoksa sonradan aşağı sıçrar.
  const [boy, setBoy] = useState<number | null>(null);
  const [src] = useState(() => studyoAdresi(sahneKimligi(ilkId), temaOku()));
  const hazir = acilan !== null;

  useEffect(() => {
    const dinle = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== cerceve.current?.contentWindow) return;
      const id = iletidekiHareket(e.data);
      if (id) setAcilan(id);
    };
    window.addEventListener('message', dinle);
    return () => window.removeEventListener('message', dinle);
  }, []);

  useEffect(() => {
    // Stüdyo yayında değilse bekletmeden, çerçevede hata sayfası göstermeden uygulamadakine geçilir.
    let birakildi = false;
    void fetch(src.split('#')[0] ?? src, { method: 'HEAD' })
      .then((y) => y.ok)
      .catch(() => false)
      .then((ulasildi) => {
        if (!ulasildi && !birakildi) setYedek(true);
      });
    return () => {
      birakildi = true;
    };
  }, []);

  useEffect(() => {
    if (hazir || yedek) return;
    const z = setTimeout(() => setYedek(true), BEKLEME_MS);
    return () => clearTimeout(z);
  }, [hazir, yedek]);

  useEffect(() => {
    // Çerçeve içeriği kadar uzar; sayfa içinde ikinci bir kaydırma olmaz.
    const govde = hazir ? cerceve.current?.contentDocument?.body : null;
    if (!govde) return;
    const olc = new ResizeObserver(() => setBoy(Math.ceil(govde.getBoundingClientRect().height)));
    olc.observe(govde);
    return () => olc.disconnect();
  }, [hazir]);

  if (yedek && yalnizStudyoda(ilkId))
    return (
      <p class="soluk" role="status">
        Isınma ve soğuma gösterimi için internet gerekiyor. Bağlanınca sayfayı yeniden aç.
      </p>
    );
  if (yedek)
    return (
      <>
        <p class="soluk" role="status">
          Kas modelli stüdyoya ulaşılamadı. Uygulamadaki sade gösterim açıldı.
          {ilkId === ICE_SIKISTIRMA &&
            ' Burada yalnız dışa açma var; sen dizlerini ters yönde, içe doğru sıkıştır.'}
        </p>
        <YedekStudyo ilkId={ilkId.split('/')[0] || undefined} />
      </>
    );
  return (
    <>
      {!hazir && (
        <p class="soluk" role="status">
          Stüdyo açılıyor…
        </p>
      )}
      <iframe
        ref={cerceve}
        class="studyo-cerceve"
        title="Hareket stüdyosu"
        src={src}
        style={{ height: `${boy ?? 640}px`, visibility: hazir ? 'visible' : 'hidden' }}
      />
      {boy !== null && acilan !== null && !yalnizStudyoda(acilan) && (
        <section class="kutu">
          <h2>Araştırma ne diyor?</h2>
          <p class="soluk">{hareketIdIleBul(acilan).bilim}</p>
        </section>
      )}
    </>
  );
}
