import { idmanGunu } from '../lib/antrenman';
import { useState } from 'preact/hooks';
import { gunKaydi, takviyeDurumu, takviyeIsaretle, takviyeIzliyor } from '../lib/gunluk';
import { duzle } from '../lib/metin';
import {
  haftaninGunu,
  idmanGunuMu,
  takviyeAdi,
  takviyeDozu,
  takviyeOku,
  type TakviyeBirimi,
  type TakviyeZamani,
} from '../lib/program';
import {
  alimYaz,
  BITIYOR_GUN,
  birimYaz,
  dozYaz,
  kutuEkle,
  TAKVIYE_BIRIMLERI,
  takviyeRafi,
  type Takviye as Kayit,
} from '../lib/takviye';
import { adresYap } from '../lib/adres';
import { gunEkle } from '../lib/tarih';
import Kart from './Kart';
import MiktarGirdi from './MiktarGirdi';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import ProgramDuzenle from './ProgramDuzenle';

const RENKLER = ['#7a5bb8', '#d58f12', '#d9702f', '#3f6fb5', '#4b9154', '#b93a2a', '#0b6673'];
const renk = (ad: string) =>
  RENKLER[[...duzle(ad)].reduce((t, c) => t + c.charCodeAt(0), 0) % RENKLER.length] ?? '#0b6673';
const tozMu = (yazi: string) =>
  takviyeDozu(yazi)?.birim === 'g' || /\d\s*(servis|ölçek)(?!\p{L})/iu.test(yazi);
const sayi = (n: number) => n.toLocaleString('tr', { maximumFractionDigits: 1 });

export function Hap({ yazi }: { yazi: string }) {
  const r = renk(takviyeAdi(yazi));
  return (
    <svg class="hap" viewBox="0 0 40 24" aria-hidden="true">
      {tozMu(yazi) ? (
        <>
          <circle cx="20" cy="12" r="11" fill={r} />
          <circle cx="20" cy="12" r="5" fill="#fff" opacity=".75" />
        </>
      ) : (
        <g transform="rotate(-18 20 12)">
          <rect x="2" y="4" width="36" height="16" rx="8" fill="#fff" stroke="#b9cdd3" />
          <path d="M20 4h-10a8 8 0 0 0 0 16h10z" fill={r} />
        </g>
      )}
    </svg>
  );
}

function Sise({ ad, toz }: { ad: string; toz: boolean }) {
  const r = renk(ad);
  return (
    <svg viewBox="0 0 72 84" aria-hidden="true">
      <path
        d={
          toz
            ? 'M12 24h48v50q0 6-6 6H18q-6 0-6-6z'
            : 'M22 22h28q7 5 7 14v38q0 6-6 6H21q-6 0-6-6V36q0-9 7-14z'
        }
        fill={r}
      />
      <rect x={toz ? 9 : 19} y="8" width={toz ? 54 : 34} height="16" rx="5" fill="#f4f8f9" />
      <path d={toz ? 'M12 38h48v28H12z' : 'M15 42h42v24H15z'} fill="#fffbe8" />
      <circle cx="36" cy={toz ? 52 : 54} r="7" fill={r} />
      <path
        d={toz ? 'M18 30v46' : 'M21 36v38'}
        stroke="#fff"
        stroke-width="3.5"
        stroke-linecap="round"
        opacity=".4"
      />
    </svg>
  );
}

export function HapGozu({ z, p }: { z: TakviyeZamani; p: EkranOzellik }) {
  const alindi = gunKaydi(p.durum, p.bugun).takviye?.includes(z.ad) ?? false;
  return (
    <button
      type="button"
      class="goz"
      aria-pressed={alindi}
      onClick={() => p.degistir(takviyeIsaretle(p.durum, p.bugun, z.ad, z.icerik))}
    >
      <span>
        <b>{z.ad}</b>
        <small>{z.icerik.join(', ')}</small>
      </span>
      {alindi ? (
        <b class="aldim">Aldım</b>
      ) : (
        <span class="haplar">
          {z.icerik.map((x) => (
            <Hap key={x} yazi={x} />
          ))}
        </span>
      )}
    </button>
  );
}

/** O günün hap kutusu. */
function HapKutusu(p: EkranOzellik) {
  const gun = idmanGunu(p.durum, p.bugun);
  const { hepsi } = takviyeDurumu(p.durum, p.bugun, gun);
  const idman = idmanGunuMu(p.durum.program, gun);
  const zamanlar = takviyeOku(p.durum.program?.takviye ?? '');
  return (
    <div class="hapkutu">
      {hepsi.map((z) => (
        <HapGozu key={z.ad} z={z} p={p} />
      ))}
      {hepsi.length < zamanlar.length && (
        <p class="hapkutu-not">
          {idman ? 'Dinlenme' : 'İdman'} gününde alınanlar burada gösterilmiyor.
        </p>
      )}
    </div>
  );
}

/** Geçmiş bir günün takviyesi; unutulan işaret sonradan konur. */
export function TakviyeGunu({ tarih, ...p }: EkranOzellik & { tarih: string }) {
  if (!/^\d{4}-\d\d-\d\d$/.test(tarih) || tarih > p.bugun)
    return <p class="soluk">Bu gün için takviye yok.</p>;
  return (
    <>
      <p class="soluk">Aldıklarına dokun; stoktan da düşer.</p>
      <HapKutusu {...p} bugun={tarih} />
    </>
  );
}

export default function Takviye(p: EkranOzellik) {
  const { durum } = p;
  const [duzenle, setDuzenle] = useState(false);
  const [secili, setSecili] = useState<string | null>(null);
  const zamanlar = takviyeOku(durum.program?.takviye ?? '');
  const dun = gunEkle(p.bugun, -1);
  const dunku = takviyeIzliyor(durum, p.bugun)
    ? takviyeDurumu(durum, dun, idmanGunu(durum, dun)).kalan
    : [];
  const raf = takviyeRafi(durum);
  const acik = secili === null ? undefined : raf.get(secili);

  return (
    <>
      {zamanlar.length > 0 ? (
        <HapKutusu {...p} />
      ) : (
        <section class="kutu">
          <h2>Takviye programın boş</h2>
          <p class="soluk">Ne zaman ne aldığını yaz; hap kutun buna göre dolar.</p>
        </section>
      )}
      {dunku.length > 0 && (
        <Kart
          href={adresYap('takviye-gun', dun)}
          ad="Dün eksik kaldı"
          ozet={dunku.map((z) => z.ad).join(', ')}
        />
      )}
      {raf.size > 0 && (
        <>
          <h2>Takviye rafı</h2>
          <div class="kiler">
            <div class="raf">
              {[...raf].map(([k, x]) => {
                const { gun } = x;
                return (
                  <button key={k} type="button" class="urun" onClick={() => setSecili(k)}>
                    <span class="ust2">
                      <Sise ad={x.ad} toz={x.birim !== 'adet'} />
                    </span>
                    <b>{x.ad}</b>
                    {gun === null ? (
                      <small>Kalanı gir</small>
                    ) : (
                      <span
                        class={`skt ${gun <= 3 ? 'gecti' : gun <= BITIYOR_GUN ? 'yakin' : 'iyi'}`}
                      >
                        {gun} gün yeter
                      </span>
                    )}
                  </button>
                );
              })}
              {Array.from({ length: (3 - (raf.size % 3)) % 3 }, (_, i) => (
                <div key={i} class="urun bos" aria-hidden="true">
                  <span class="ust2" />
                </div>
              ))}
            </div>
          </div>
          {secili !== null && acik && (
            <TakviyePenceresi {...p} k={secili} t={acik} kapat={() => setSecili(null)} />
          )}
        </>
      )}
      {duzenle ? (
        <ProgramDuzenle
          {...p}
          tur="takviye"
          gun={haftaninGunu(p.bugun)}
          kapat={() => setDuzenle(false)}
        />
      ) : (
        <button
          type="button"
          class={`dugme ${zamanlar.length > 0 ? 'ikincil' : ''}`}
          onClick={() => setDuzenle(true)}
        >
          {zamanlar.length > 0 ? 'Takviye programını düzenle' : 'Takviyeleri yaz'}
        </button>
      )}
    </>
  );
}

function TakviyePenceresi({
  durum,
  degistir,
  k,
  t,
  kapat,
}: EkranOzellik & { k: string; t: Kayit; kapat: () => void }) {
  const azaldi = t.gun !== null && t.gun <= BITIYOR_GUN;
  const b = TAKVIYE_BIRIMLERI[t.birim];
  return (
    <Pencere baslik={t.ad} kapat={kapat}>
      <p class="soluk">Nasıl alıyorsun?</p>
      <div class="cipler">
        {(Object.keys(TAKVIYE_BIRIMLERI) as TakviyeBirimi[]).map((x) => (
          <button
            key={x}
            type="button"
            class="cip"
            aria-pressed={x === t.birim}
            onClick={() => {
              if (x !== t.birim)
                degistir(birimYaz(durum, k, x), `${t.ad}: ${TAKVIYE_BIRIMLERI[x].ad}.`);
            }}
          >
            {TAKVIYE_BIRIMLERI[x].ad}
          </button>
        ))}
      </div>
      <p class="soluk">Her alımda</p>
      <MiktarGirdi
        ad={`${t.ad} alımı`}
        miktar={t.alim}
        birim={b.kisa}
        adim={t.birim === 'adet' ? 1 : 5}
        yap={(n) => degistir(alimYaz(durum, k, n))}
      />
      <p class="soluk">
        Günde {t.kez} kez, toplam {sayi(t.gunluk)} {b.kisa}. Her "Aldım" {sayi(t.alim)} {b.kisa}{' '}
        düşer.
      </p>
      <p class="soluk">
        {t.doz === null ? 'Elinde kalan' : `Elinde kalan: ${t.gun ?? 0} gün yeter.`}
      </p>
      <MiktarGirdi
        ad={t.ad}
        miktar={t.doz ?? 0}
        birim={b.kisa}
        adim={b.adim}
        yap={(n) => degistir(dozYaz(durum, k, n))}
      />
      <p class="soluk">Bir kutuda</p>
      <MiktarGirdi
        ad={`${t.ad} kutusu`}
        miktar={t.kutu ?? 0}
        birim={b.kisa}
        adim={t.birim === 'adet' ? 10 : 50}
        yap={(n) =>
          degistir({ ...durum, takviyeKutu: { ...durum.takviyeKutu, [k]: Math.max(0, n) } })
        }
      />
      {t.kutu ? (
        <button type="button" class="dugme" onClick={() => degistir(kutuEkle(durum, k))}>
          Yeni kutu aldım (+{sayi(t.kutu)} {b.kisa})
        </button>
      ) : null}
      {azaldi && <p class="kotu">Az kaldı, yenisini alma zamanı.</p>}
    </Pencere>
  );
}
