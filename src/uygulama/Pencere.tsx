import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useSurukle } from './useSurukle';

/** Alttan açılan pencere; dışına dokununca, Esc ile, Kapat ile ya da aşağı çekince kapanır. */
export default function Pencere({
  baslik,
  kapat,
  birakma,
  tam = false,
  geri,
  ust,
  alt,
  children,
}: {
  baslik: string;
  kapat: () => void;
  /** Kaydedilmemiş iş varsa kapatmadan önce sorulacak soru. */
  birakma?: string | undefined;
  /** Ekranı kaplar; içerik değişince boyu oynamaz. */
  tam?: boolean;
  /** Önceki adıma döner. */
  geri?: (() => void) | undefined;
  /** Başlıkla birlikte üstte kalır. */
  ust?: ComponentChildren;
  /** Altta kalır. */
  alt?: ComponentChildren;
  children: ComponentChildren;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  // Tarayıcının onay kutusu telefonda sessizce engellenebiliyor; soru pencerenin içinde sorulur.
  const [soru, setSoru] = useState(false);
  const { olaylar, indir } = useSurukle(ref, () => {
    if (birakma === undefined) return true;
    setSoru(true);
    return false;
  });
  const kapan = () => (tam ? ref.current?.close() : indir());
  const dene = () => (birakma === undefined ? kapan() : setSoru(true));
  return (
    <dialog
      ref={ref}
      class={tam ? 'pencere tam' : 'pencere'}
      aria-label={baslik}
      onClose={kapat}
      onCancel={(e) => {
        e.preventDefault();
        dene();
      }}
      onClick={(e) => {
        if (e.target === ref.current) dene();
      }}
    >
      <div class="pencere-ust" {...(tam ? {} : olaylar)}>
        {!tam && <div class="tutamac" aria-hidden="true" />}
        {soru ? (
          <div role="alert">
            <p>{birakma}</p>
            <div class="ikili">
              <button type="button" class="dugme ikincil" onClick={() => setSoru(false)}>
                Devam et
              </button>
              <button type="button" class="dugme" onClick={kapan}>
                Kaydetmeden çık
              </button>
            </div>
          </div>
        ) : (
          <div class="pencere-bas">
            <button type="button" class="pencere-kapat" aria-label="Kapat" onClick={dene}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <h2>{baslik}</h2>
            {geri ? (
              <button type="button" class="kucuk-dugme" onClick={geri}>
                Geri
              </button>
            ) : (
              <span class="pencere-bos" aria-hidden="true" />
            )}
          </div>
        )}
        {ust}
      </div>
      <div class="pencere-ic">
        {children}
        {alt && <div class="alt-cubuk">{alt}</div>}
      </div>
    </dialog>
  );
}
