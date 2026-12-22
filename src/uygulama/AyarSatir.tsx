import type { ComponentChildren } from 'preact';
import { Ok } from './Kart';

/** Ayarlar'da başlıklı grup; satırları tek kutudadır. */
export function AyarGrubu({
  baslik,
  not,
  children,
}: {
  baslik: string;
  not?: string | undefined;
  children: ComponentChildren;
}) {
  return (
    <section class="modul-grup" aria-label={baslik}>
      <h2 class="modul-grup-baslik">{baslik}</h2>
      <div class="modul-kartlar">{children}</div>
      {not && <p class="ayar-not">{not}</p>}
    </section>
  );
}

/** Dokununca kendi sayfası açılan satır; sağında şimdiki durumu yazar. */
export function AyarSayfasi({ href, ad, deger }: { href: string; ad: string; deger?: string }) {
  return (
    <a class="modul-satir" href={href}>
      <span>
        <b>{ad}</b>
      </span>
      {deger && <small class="ayar-deger">{deger}</small>}
      <Ok />
    </a>
  );
}

/** Açık/kapalı satırı; satırın tamamı dokunulur. */
export function AyarAnahtari({
  ad,
  aciklama,
  acik,
  yap,
}: {
  ad: string;
  aciklama?: string;
  acik: boolean;
  yap: (acik: boolean) => void;
}) {
  return (
    <button
      type="button"
      class="modul-satir anahtar-satir"
      role="switch"
      aria-checked={acik}
      onClick={() => yap(!acik)}
    >
      <span>
        <b>{ad}</b>
        {aciklama && <small>{aciklama}</small>}
      </span>
      <i class="anahtar-iz" aria-hidden="true" />
    </button>
  );
}

/** Yan yana birkaç seçenekten biri. */
export function AyarSecimi<T extends string | number>({
  ad,
  secenekler,
  secili,
  sec,
}: {
  ad: string;
  secenekler: readonly (readonly [T, string])[];
  secili: T;
  sec: (x: T) => void;
}) {
  return (
    <div class="ayar-secim">
      <b>{ad}</b>
      <div class="bolumlu" role="group" aria-label={ad}>
        {secenekler.map(([x, yazi]) => (
          <button key={x} type="button" aria-pressed={x === secili} onClick={() => sec(x)}>
            {yazi}
          </button>
        ))}
      </div>
    </div>
  );
}
