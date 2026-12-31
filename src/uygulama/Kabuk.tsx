import type { ComponentChildren } from 'preact';
import { useEffect } from 'preact/hooks';
import type { Durum } from '../lib/depo';
import { UYGULAMA } from '../lib/kimlik';
import { yol } from '../lib/yol';
import AltBilgi from './AltBilgi';
import { geriDon } from './useAdres';
import type { Bildirim } from './useDurum';

export interface Sekme {
  id: string;
  ad: string;
  ikon: string;
}

/** Başlık, içerik, bildirim ve alt çubuk; bütün ekranlar bunun içindedir. */
export default function Kabuk({
  sekmeler,
  aktif,
  baslik,
  ustYazi,
  geri,
  bildirim,
  geriAl,
  cubukUstu,
  children,
}: {
  sekmeler: readonly Sekme[];
  /** Alt çubukta seçili görünen sekme. */
  aktif: string;
  baslik: string;
  ustYazi?: string | undefined;
  /** Yalnız alt sayfada; sekmelerin kendisinde yoktur. */
  geri?: { href: string } | undefined;
  bildirim: Bildirim | null;
  geriAl: (d: Durum) => void;
  /** Alt çubuğun hemen üstünde, akışta yer kaplar. */
  cubukUstu?: ComponentChildren;
  children: ComponentChildren;
}) {
  useEffect(() => {
    document.title = `${baslik} | ${UYGULAMA.ad}`;
  }, [baslik]);
  const onceki = bildirim?.onceki;
  return (
    <div class="sayfa">
      <header class="ust">
        <div class={`ust-satir ${geri ? 'alt-sayfa' : ''}`}>
          {geri ? (
            <a
              class="geri"
              href={geri.href}
              aria-label="Geri"
              onClick={(e) => {
                // Nereden gelindiyse oraya; üst sayfa yalnız adres doğrudan açıldıysa.
                if (geriDon()) e.preventDefault();
              }}
            >
              <svg class="ok" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </a>
          ) : (
            <img class="ust-logo" src={yol('ikon.svg')} alt="" width="34" height="34" />
          )}
          <h1>{baslik}</h1>
          {!geri && (
            <a class="ust-dugme" href="#ayarlar">
              Ayarlar
            </a>
          )}
        </div>
        {ustYazi && <p class="soluk">{ustYazi}</p>}
      </header>
      <main class="icerik">
        {children}
        {!geri && <AltBilgi />}
      </main>
      <div class="alt">
        <div class="bildirim" role="status">
          {bildirim && (
            <p>
              {bildirim.metin}
              {onceki && (
                <button type="button" onClick={() => geriAl(onceki)}>
                  Geri al
                </button>
              )}
            </p>
          )}
        </div>
        {cubukUstu}
        <nav class="menu" aria-label="Ana menü">
          {sekmeler.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={s.id === aktif ? 'page' : undefined}>
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={s.ikon} />
                </svg>
              </span>
              {s.ad}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
