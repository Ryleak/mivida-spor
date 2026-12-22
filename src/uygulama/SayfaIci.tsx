import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';

/**
 * Yazı alanlı düzenleyiciler için: açılır pencere yerine sayfanın içinde açılır,
 * böylece klavye açıkken de sayfa aşağı kayar.
 */
export default function SayfaIci({
  baslik,
  kapat,
  birakma,
  children,
}: {
  baslik: string;
  kapat: () => void;
  /** Kaydedilmemiş iş varsa kapatmadan önce sorulacak soru. */
  birakma?: string | undefined;
  children: ComponentChildren;
}) {
  const ref = useRef<HTMLElement>(null);
  const [soru, setSoru] = useState(false);
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'start' });
  }, []);
  return (
    <section ref={ref} class="kutu sayfa-ici" aria-label={baslik}>
      {soru ? (
        <div role="alert" class="sayfa-ici-soru">
          <p>{birakma}</p>
          <div class="ikili">
            <button type="button" class="dugme ikincil" onClick={() => setSoru(false)}>
              Devam et
            </button>
            <button type="button" class="dugme" onClick={kapat}>
              Kaydetmeden çık
            </button>
          </div>
        </div>
      ) : (
        <div class="pencere-bas">
          <h2>{baslik}</h2>
          <button
            type="button"
            class="kucuk-dugme"
            onClick={() => (birakma === undefined ? kapat() : setSoru(true))}
          >
            Kapat
          </button>
        </div>
      )}
      {children}
    </section>
  );
}
