import { useEffect, useRef, useState } from 'preact/hooks';
import {
  dinlenmeyiAyarla,
  durdur,
  gecenSaniye,
  sureKisa,
  surdur,
  type Kronometre,
} from '../lib/kronometre';
import { hareketAdi, hedefSaniye, type Antrenman, type Hareket } from '../lib/program';
import { animasyonKimligi, isinmaSirasi } from '../lib/studyo';
import Izle from './Izle';

/** İki kez basılan düğme iki set saymasın. */
const CIFT_DOKUNUS_MS = 600;
const CEVRE = 2 * Math.PI * 54;

/** Hareket numaraları tek satırdadır; açık olan ortaya kayar. */
function HareketSeridi({
  hareketler,
  acik,
  bittiMi,
  ac,
}: {
  hareketler: Hareket[];
  acik: number;
  bittiMi: (h: Hareket) => boolean;
  ac: (sira: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const serit = ref.current;
    const d = serit?.children[acik];
    if (serit && d instanceof HTMLElement)
      serit.scrollTo({ left: d.offsetLeft - (serit.clientWidth - d.offsetWidth) / 2 });
  }, [acik]);
  return (
    <div class="hareket-serit" ref={ref} role="group" aria-label="Hareketler">
      {hareketler.map((h, i) => (
        <button
          key={h.anahtar}
          type="button"
          class={`set ${i === acik ? 'secili' : ''}`}
          aria-pressed={bittiMi(h)}
          aria-current={i === acik ? 'step' : undefined}
          aria-label={`${i + 1}. hareket, ${hareketAdi(h)}${bittiMi(h) ? ', bitti' : ''}`}
          onClick={() => ac(i)}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}

interface Gorunum {
  ust: string;
  buyuk: string;
  alt: string;
  /** Halkanın dolu kısmı, 0-1. */
  oran: number;
  dugme: string;
  yap: () => void;
  /** Dinlenirken düğme geri çekilir; asıl olan süredir. */
  sakin?: boolean;
}

/** Süren idman: tek hareket, tek halka, tek büyük düğme. Gerisi "Diğer" penceresindedir. */
export default function Idman({
  a,
  sira,
  yapilan,
  not,
  saat,
  saatYaz,
  sonraki,
  hareketAc,
  setBitir,
  sureBaslat,
  sureBitir,
  geriAl,
  notAc,
  digerAc,
  listeAc,
  bitir,
}: {
  a: Antrenman;
  /** Açık hareket. */
  sira: number;
  yapilan: (h: Hareket) => number;
  not: string | undefined;
  saat: Kronometre;
  saatYaz: (f: (k: Kronometre) => Kronometre) => void;
  /** Bitmemiş sıradaki hareket; hepsi bittiyse yoktur. */
  sonraki: number | undefined;
  hareketAc: (sira: number) => void;
  setBitir: () => void;
  sureBaslat: (sn: number) => void;
  sureBitir: () => void;
  /** Geri alınacak set yoksa yoktur. */
  geriAl: (() => void) | undefined;
  notAc: () => void;
  digerAc: () => void;
  listeAc: () => void;
  bitir: () => void;
}) {
  const calisiyor = saat.baslangic !== null;
  const [, ciz] = useState(0);
  useEffect(() => {
    if (!calisiyor) return;
    const z = setInterval(() => ciz((n) => n + 1), 250);
    return () => clearInterval(z);
  }, [calisiyor]);
  const sonDokunus = useRef(0);
  const h = a.hareketler[sira];
  if (!h) return null;

  const simdi = Date.now();
  const n = yapilan(h);
  const tamam = n >= h.set;
  const hepsiBitti = tamam && sonraki === undefined;
  const sn = hedefSaniye(h);
  const isinma = isinmaSirasi(h, a);
  const superset = h.adlar.length > 1;
  const sayim = saat.is?.anahtar === h.anahtar ? saat.is : null;
  const kalanSn = saat.bitis === null ? null : Math.ceil((saat.bitis - simdi) / 1000);
  const dinleniyor = kalanSn !== null && kalanSn > 0;
  const doldu = kalanSn !== null && kalanSn <= 0;
  const sonrakiHareket = sonraki === undefined ? undefined : a.hareketler[sonraki];

  const setGorunumu = {
    buyuk: `${n + 1}/${h.set}`,
    alt: superset ? 'süperset' : (h.adlar[0]?.hedef ?? ''),
    oran: n / h.set,
    ...(sn === null
      ? { dugme: h.set > 1 ? `${n + 1}. seti bitirdim` : 'Bitirdim', yap: setBitir }
      : { dugme: `${sureKisa(sn)} başlat`, yap: () => sureBaslat(sn) }),
  };
  const g = ((): Gorunum => {
    if (hepsiBitti)
      return {
        ust: 'Tamam',
        buyuk: `${a.hareketler.length}/${a.hareketler.length}`,
        alt: 'hareket bitti',
        oran: 1,
        dugme: 'Antrenmanı bitir',
        yap: bitir,
      };
    if (!calisiyor)
      return {
        ust: 'Durdu',
        buyuk: saat.kalan ? sureKisa(Math.ceil(saat.kalan / 1000)) : setGorunumu.buyuk,
        alt: saat.kalan ? 'dinlenme kaldı' : setGorunumu.alt,
        oran: saat.kalan && saat.uzunluk ? saat.kalan / saat.uzunluk : setGorunumu.oran,
        dugme: 'Devam et',
        yap: () => saatYaz((k) => surdur(k, Date.now())),
      };
    if (sayim) {
      const kalan = Math.max(0, sayim.bitis - simdi);
      return {
        ust: 'Süre',
        buyuk: sureKisa(Math.ceil(kalan / 1000)),
        alt: `${n + 1}. set`,
        oran: sayim.uzunluk ? kalan / sayim.uzunluk : 0,
        dugme: 'Erken bitir',
        yap: sureBitir,
        sakin: true,
      };
    }
    if (tamam)
      return {
        ust: 'Bu hareket',
        buyuk: `${n}/${h.set}`,
        alt: 'bitti',
        oran: 1,
        dugme: `Sonraki: ${sonrakiHareket ? hareketAdi(sonrakiHareket) : ''}`,
        yap: () => sonraki !== undefined && hareketAc(sonraki),
      };
    if (dinleniyor && saat.bitis !== null)
      return {
        ...setGorunumu,
        ust: 'Dinlen',
        buyuk: sureKisa(kalanSn),
        alt: `sonra ${n + 1}. set`,
        oran: saat.uzunluk ? Math.min(1, (saat.bitis - simdi) / saat.uzunluk) : 0,
        sakin: true,
      };
    if (doldu) return { ...setGorunumu, ust: 'Hadi', oran: 1, alt: `+${sureKisa(-kalanSn)} geçti` };
    return { ...setGorunumu, ust: 'Set' };
  })();

  const saatSn = gecenSaniye(saat, simdi);
  return (
    <section class="idman" aria-label={a.ad || 'Antrenman'}>
      <div class="idman-ust">
        <button type="button" class="idman-yuvarlak" aria-label="Tüm hareketler" onClick={listeAc}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" />
          </svg>
        </button>
        <div class="idman-saat">
          <b aria-label={`Geçen süre ${sureKisa(saatSn)}`}>{sureKisa(saatSn)}</b>
          {!hepsiBitti && (
            <button
              type="button"
              class="idman-yuvarlak"
              aria-label={calisiyor ? 'Durdur' : 'Devam et'}
              onClick={() =>
                saatYaz((k) => (calisiyor ? durdur(k, Date.now()) : surdur(k, Date.now())))
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={calisiyor ? 'M9 6v12M15 6v12' : 'M8 6l10 6-10 6z'} />
              </svg>
            </button>
          )}
        </div>
        <button type="button" class="idman-bitir" onClick={bitir}>
          Bitir
        </button>
      </div>

      <HareketSeridi
        hareketler={a.hareketler}
        acik={sira}
        bittiMi={(x) => yapilan(x) >= x.set}
        ac={hareketAc}
      />

      <div class="idman-hareket">
        {h.adlar.map((x, i) => {
          const sahne = isinma ? (i === 0 ? isinma : null) : animasyonKimligi(x.ad);
          return (
            <div key={x.ad} class="hareket-ad">
              <div>
                <h2>{x.ad}</h2>
                {superset && x.hedef && <p class="soluk">{x.hedef}</p>}
              </div>
              {sahne && <Izle sahne={sahne} ad={x.ad} />}
            </div>
          );
        })}
        {not && (
          <button type="button" class="hareket-not" onClick={notAc}>
            {not}
          </button>
        )}
      </div>

      <div class="halka-yer">
        <div
          class={`halka ${doldu && !tamam ? 'hadi' : ''} ${calisiyor || hepsiBitti ? '' : 'duran'}`}
        >
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="54" />
            <circle
              class="halka-dolu"
              cx="60"
              cy="60"
              r="54"
              stroke-dasharray={CEVRE}
              stroke-dashoffset={CEVRE * (1 - g.oran)}
            />
          </svg>
          <div role="timer">
            <span>{g.ust}</span>
            <b>{g.buyuk}</b>
            <span>{g.alt}</span>
          </div>
        </div>
      </div>
      <p class="gizli" role="status">
        {doldu && !tamam ? `Dinlenme bitti. ${n + 1}. set.` : ''}
      </p>

      <div class="idman-ara">
        {sayim && calisiyor ? (
          <button type="button" onClick={() => saatYaz((k) => ({ ...k, is: null }))}>
            Vazgeç
          </button>
        ) : dinleniyor && calisiyor ? (
          <>
            <button
              type="button"
              aria-label="15 saniye kısalt"
              onClick={() => saatYaz((k) => dinlenmeyiAyarla(k, -15_000, Date.now()))}
            >
              −15 sn
            </button>
            <button type="button" onClick={() => saatYaz((k) => ({ ...k, bitis: null }))}>
              Geç
            </button>
            <button
              type="button"
              aria-label="15 saniye uzat"
              onClick={() => saatYaz((k) => dinlenmeyiAyarla(k, 15_000, Date.now()))}
            >
              +15 sn
            </button>
          </>
        ) : (
          !tamam && h.dinlenme > 0 && <p class="soluk">Setten sonra {h.dinlenme} sn dinlenme</p>
        )}
      </div>

      <div class="idman-alt">
        <button
          type="button"
          class={`dugme ${g.sakin ? 'ikincil' : ''}`}
          onClick={() => {
            if (Date.now() - sonDokunus.current < CIFT_DOKUNUS_MS) return;
            sonDokunus.current = Date.now();
            g.yap();
          }}
        >
          {g.dugme}
        </button>
        <div class="ikili">
          <button type="button" class="idman-kucuk" disabled={!geriAl} onClick={geriAl}>
            Son seti geri al
          </button>
          <button type="button" class="idman-kucuk" onClick={digerAc}>
            Diğer
          </button>
        </div>
      </div>
    </section>
  );
}
