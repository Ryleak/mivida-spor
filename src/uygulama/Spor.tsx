import { useEffect, useRef, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import {
  agirlikliMi,
  antrenmanYaz,
  artirabilirMi,
  gunleriDegistir,
  hepsiniYaz,
  idmanGunu,
  kgPlani,
  setiDuzelt,
  setiSil,
  setleriYaz,
  tekrarAraligi,
  yapilanSetler,
} from '../lib/antrenman';
import { ayarOku } from '../lib/ayar';
import { setKisa, setlerYaz, tekrarBasi } from '../lib/gecmis';
import { haftaBasi, haftaOzeti } from '../lib/gelisim';
import { gunKaydi, oncekiKayit, takviyeDurumu } from '../lib/gunluk';
import { HAZIR_SPOR_SABLONLARI } from '../lib/hareketler';
import { animasyonKimligi, isinmaSirasi } from '../lib/studyo';
import { baslat, duraklat, gecenSaniye, sifirla } from '../lib/kronometre';
import { bolgeBul, GUNLER, HAFTA, haftaninGunu, sporOku, type Hareket } from '../lib/program';
import { gunFarki } from '../lib/tarih';
import AntrenmanOzeti from './AntrenmanOzeti';
import Beden from './Beden';
import GunSec from './GunSec';
import type { EkranOzellik } from './ortak';
import Kart from './Kart';
import Pencere from './Pencere';
import ProgramDuzenle from './ProgramDuzenle';
import { sesiHazirla, useKronometre } from './Sayac';
import SetAyar, { ayariGoster } from './SetAyar';

const PLAKALAR: [number, string][] = [
  [70, '#d9482f'],
  [62, '#f2b632'],
  [54, '#2f9aa8'],
  [44, '#8fc9b8'],
  [34, '#e8f4f6'],
];

/** Set tamamlandıkça plaka takılan halter. */
function Halter({ oran }: { oran: number }) {
  return (
    <svg
      class="halter"
      viewBox="0 0 360 90"
      role="img"
      aria-label={`Antrenmanın yüzde ${Math.round(oran * 100)} kadarı tamam`}
    >
      <rect x="14" y="41" width="332" height="8" rx="4" fill="#b7cbd2" />
      <rect x="116" y="32" width="9" height="26" rx="3" fill="#e8f4f6" />
      <rect x="235" y="32" width="9" height="26" rx="3" fill="#e8f4f6" />
      <path d="M140 45h26M194 45h26" stroke="#6b8b97" stroke-width="8" stroke-dasharray="2 2" />
      {PLAKALAR.slice(0, Math.round(oran * 5)).flatMap(([h, renk], i) =>
        [246 + i * 15, 101 - i * 15].map((x) => (
          <rect key={x} x={x} y={45 - h / 2} width="13" height={h} rx="4" fill={renk} />
        )),
      )}
    </svg>
  );
}

/** Programda hangi güne yazılmış olursa olsun o günün idmanını bugün başlatır. */
function useIdmanBaslat({ durum, bugun, degistir }: EkranOzellik) {
  const [, saatYaz] = useKronometre(bugun);
  return (gun: number) => {
    sesiHazirla();
    saatYaz((k) => ({ ...baslat(k, Date.now()), bitis: null }));
    const { ad } = sporOku(durum.program?.spor?.[gun] ?? '');
    degistir(antrenmanYaz(durum, bugun, { ad, gun, bitti: false }));
  };
}

/** "Dün", "3 gün önce", "2 hafta önce". */
const neZaman = (gun: number): string =>
  gun <= 1 ? 'Dün' : gun < 14 ? `${gun} gün önce` : `${Math.round(gun / 7)} hafta önce`;

/** "00:00:13" biçiminde geçen süre. */
const sureYaz = (sn: number): string => {
  const s = Math.max(0, Math.floor(sn));
  const sa = Math.floor(s / 3600);
  const dk = Math.floor((s % 3600) / 60);
  const k = s % 60;
  return [sa, dk, k].map((x) => String(x).padStart(2, '0')).join(':');
};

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
          aria-label={`${i + 1}. hareket, ${hareketAdiYaz(h)}${bittiMi(h) ? ', bitti' : ''}`}
          onClick={() => ac(i)}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}

function Izle({ sahne, ad }: { sahne: string; ad: string }) {
  return (
    <a class="izle" href={adresYap('studyo', sahne)} aria-label={`${ad}: nasıl yapılır, izle`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5.5v13l10.5-6.5z" />
      </svg>
      İzle
    </a>
  );
}

// Stüdyoya ya da başka ekrana gidip dönünce açık hareket kaybolmasın.
let sonAcik: { yer: string; sira: number } | null = null;

const hareketAdiYaz = (h: Hareket) => h.adlar.map((x) => x.ad).join(' + ');

export default function Spor(p: EkranOzellik) {
  const { durum, bugun, degistir } = p;
  const bugunku = haftaninGunu(bugun);
  const aktifGun = idmanGunu(durum, bugun);
  const [gun, setGun] = useState(aktifGun);
  const [liste, setListe] = useState(false);
  const [tasiAcik, setTasiAcik] = useState(false);
  const [acik, setAcik] = useState(sonAcik);
  const [duzenle, setDuzenle] = useState(false);
  const [sablonAcik, setSablonAcik] = useState(false);
  const [sifirlaAcik, setSifirlaAcik] = useState(false);
  const [bosBitir, setBosBitir] = useState(false);
  const ayar = ayarOku(durum);
  const [saat, saatYaz] = useKronometre(bugun);
  const [, ciz] = useState(0);
  // Düzeltilen set; seçilmediyse son yapılan.
  const [secili, setSecili] = useState<{ anahtar: string; set: number } | null>(null);
  const calisiyor = saat.baslangic !== null;
  const sure = gecenSaniye(saat, Date.now());
  const a = sporOku(durum.program?.spor?.[gun] ?? '');
  // Bugün yapılan idman; programda başka güne yazılmış olabilir.
  const buGun = gun === aktifGun;
  const kayit = gunKaydi(durum, bugun);
  const yapilan = (h: Hareket) => (buGun ? Math.min(h.set, kayit.setler?.[h.anahtar] ?? 0) : 0);
  const toplam = a.hareketler.reduce((t, h) => t + h.set, 0);
  const biten = a.hareketler.reduce((t, h) => t + yapilan(h), 0);
  const bitenHareket = a.hareketler.filter((h) => yapilan(h) >= h.set).length;
  const hepsiBitti = toplam > 0 && biten >= toplam;
  const bitti = hepsiBitti || kayit.antrenman?.bitti === true;
  const basladi = calisiyor || sure > 0 || biten > 0 || bitti;
  const siradaki = a.hareketler.find((h) => yapilan(h) < h.set)?.anahtar;
  const tekTek = buGun && toplam > 0 && basladi && kayit.antrenman?.bitti !== true && !liste;
  const yer = `${bugun}:${gun}`;
  const acikSira =
    acik?.yer === yer && acik.sira < a.hareketler.length
      ? acik.sira
      : Math.max(
          0,
          a.hareketler.findIndex((h) => h.anahtar === siradaki),
        );
  const hareketAc = (sira: number) => {
    sonAcik = { yer, sira };
    setAcik(sonAcik);
    setSecili(null);
  };
  // Açık olandan sonraki bitmemiş hareket; sonda kalmadıysa atlananlara döner.
  const sonrakiSira = a.hareketler
    .map((_, i) => (acikSira + 1 + i) % a.hareketler.length)
    .find((i) => {
      const h = a.hareketler[i];
      return i !== acikSira && h !== undefined && yapilan(h) < h.set;
    });

  useEffect(() => {
    if (!calisiyor) return;
    const z = setInterval(() => ciz((n) => n + 1), 1000);
    return () => clearInterval(z);
  }, [calisiyor]);

  const setIsaretle = (h: Hareket, i: number) => {
    const onceki = yapilan(h);
    if (i < onceki && agirlikliMi(h)) {
      setSecili({ anahtar: h.anahtar, set: i });
      return;
    }
    // Ağırlığı yazılmayan harekette dolu sete dokunmak onu ve sonrasını geri alır.
    const n = i < onceki ? i : i + 1;
    sesiHazirla();
    // Son set bitince hareket kendiliğinden değişmez; geçişi kullanıcı yapar.
    if (tekTek) hareketAc(acikSira);
    setSecili(null);
    const yeni = setleriYaz(durum, bugun, h, n);
    // Bittikten sonra eklenen unutulmuş set saati ve dinlenmeyi yeniden başlatmaz.
    if (bitti) {
      degistir(yeni);
      return;
    }
    degistir(antrenmanYaz(yeni, bugun, { ad: a.ad, sn: sure, gun }));
    const sonSet = biten - onceki + n >= toplam;
    const simdi = Date.now();
    saatYaz((k) => ({
      ...(sonSet ? duraklat(k, simdi) : n > onceki ? baslat(k, simdi) : k),
      ...(ayar.otoDinlenme && n > onceki && h.dinlenme > 0 && !sonSet
        ? { bitis: simdi + h.dinlenme * 1000, uzunluk: h.dinlenme * 1000 }
        : { bitis: null }),
    }));
  };
  const saatiDurdur = () => saatYaz((k) => ({ ...duraklat(k, Date.now()), bitis: null }));
  const hepsiniSec = () => {
    saatiDurdur();
    degistir(
      hepsiniYaz(durum, bugun, a.hareketler, !hepsiBitti),
      hepsiBitti ? 'Antrenman işaretleri kaldırıldı.' : 'Tüm hareketler işaretlendi.',
    );
  };
  const antrenmaniBitir = () => {
    setBosBitir(false);
    saatiDurdur();
    // Tek tek işaretlendiyse yapılmayan set yapılmış sayılmaz.
    const yeni = biten > 0 ? durum : hepsiniYaz(durum, bugun, a.hareketler, true);
    degistir(
      antrenmanYaz(yeni, bugun, { ad: a.ad, gun, bitti: true, ...(sure > 0 && { sn: sure }) }),
      `Antrenman bitti: ${biten > 0 ? biten : toplam} set${sure > 0 ? `, ${sureYaz(sure)}` : ''}.`,
    );
  };
  const sureyiSifirla = () => {
    saatYaz(() => sifirla(bugun));
    setSifirlaAcik(false);
    degistir(antrenmanYaz(durum, bugun, { sn: 0 }));
  };
  const hepsiniSifirla = () => {
    saatYaz(() => sifirla(bugun));
    setSifirlaAcik(false);
    setSecili(null);
    sonAcik = null;
    setAcik(null);
    degistir(
      antrenmanYaz(hepsiniYaz(durum, bugun, a.hareketler, false), bugun, { sn: 0, gun: bugunku }),
      'Bugünün antrenmanı sıfırlandı.',
    );
  };
  const basla = () => {
    sesiHazirla();
    saatYaz((k) => (calisiyor ? duraklat : baslat)(k, Date.now()));
    if (!calisiyor && kayit.antrenman?.bitti)
      degistir(antrenmanYaz(durum, bugun, { bitti: false }));
  };

  const idmanBaslat = useIdmanBaslat(p);
  const gunuBaslat = (g: number) => {
    setListe(false);
    setGun(g);
    idmanBaslat(g);
    scrollTo(0, 0);
  };
  const gunTasi = (hedef: number) => {
    const tamam = degistir(
      gunleriDegistir(durum, gun, hedef, bugun),
      `${GUNLER[gun]} ile ${GUNLER[hedef]} yer değiştirdi.`,
    );
    if (!tamam) return;
    setTasiAcik(false);
    setGun(hedef);
  };
  const haftam = haftaOzeti(durum, haftaBasi(bugun));
  const yapildi = (g: number) => (haftam.gunler[HAFTA.indexOf(g)]?.set ?? 0) > 0;
  const takviye = takviyeDurumu(durum, bugun, aktifGun);
  const programBos = !Object.values(durum.program?.spor ?? {}).some(Boolean);
  const gunEtiketi = (g: number) => {
    const x = sporOku(durum.program?.spor?.[g] ?? '');
    return x.ad || (x.hareketler.length > 0 ? `${x.hareketler.length} hareket` : 'Dinlenme');
  };

  const hareketKarti = (h: Hareket, sira: number) => {
    const n = yapilan(h);
    const tamam = n === h.set;
    const agirlikli = agirlikliMi(h);
    const setler = buGun ? yapilanSetler(kayit, h.anahtar) : [];
    const plan = agirlikli && buGun ? kgPlani(durum, bugun, h) : [];
    const hedef = tekrarAraligi(h);
    const isinma = isinmaSirasi(h, a);
    const duzenlenen = secili?.anahtar === h.anahtar && secili.set < n ? secili.set : n - 1;
    const duzenlenenSet = agirlikli ? setler[duzenlenen] : undefined;
    const hareketAdi = h.adlar[0]?.ad ?? '';
    const onceki = agirlikli ? oncekiKayit(durum, h.anahtar, bugun) : null;
    return (
      <section key={h.anahtar} class={`kutu hareket ${tamam ? 'bitti' : ''}`}>
        <div class="hareket-bas">
          <div>
            {/* Tek tek gösterimde numara üstteki şeritte zaten yazar. */}
            {!tekTek && <p class="soluk">{sira + 1}. hareket</p>}
            {h.adlar.map((x, i) => {
              const sahne = isinma ? (i === 0 ? isinma : null) : animasyonKimligi(x.ad);
              return (
                <div key={x.ad} class="hareket-ad">
                  <div>
                    <h2>{x.ad}</h2>
                    {x.hedef && h.adlar.length > 1 && <p class="soluk">{x.hedef}</p>}
                  </div>
                  {sahne && <Izle sahne={sahne} ad={x.ad} />}
                </div>
              );
            })}
          </div>
          {tamam && (
            <span class="hareket-tik" aria-label="Tamamlandı">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12.5l4.2 4.2L19 7.5" />
              </svg>
            </span>
          )}
        </div>
        <p class="soluk">
          {[
            h.adlar.length > 1 && h.set > 1 && 'Süperset',
            `${h.set} set`,
            h.adlar.length === 1 && h.adlar[0]?.hedef,
            h.dinlenme > 0 && `${h.dinlenme} sn dinlenme`,
          ]
            .filter(Boolean)
            .join(', ')}
        </p>
        {onceki && (
          <p class="onceki">
            <a href={adresYap('hareket-gecmis', h.anahtar)}>
              <b>{neZaman(gunFarki(onceki.tarih, bugun))}:</b>{' '}
              {setlerYaz(yapilanSetler(gunKaydi(durum, onceki.tarih), h.anahtar))}
              <span> Geçmiş →</span>
            </a>
          </p>
        )}
        {artirabilirMi(h, onceki) && (
          <p class="onceki iyi">Üst sınıra ulaştın, ağırlığı artırabilirsin.</p>
        )}
        {buGun && (
          <div class={`setler ${agirlikli ? 'agirlikli' : ''}`}>
            {Array.from({ length: h.set }, (_, i) => {
              const x = agirlikli ? setler[i] : undefined;
              const kg = plan[i] ?? 0;
              const kgYazi = kg.toLocaleString('tr-TR');
              const deger = !agirlikli
                ? String(i + 1)
                : x
                  ? setKisa(x)
                  : kg > 0
                    ? `${kgYazi} kg`
                    : hedef
                      ? [...new Set(hedef)].join('-')
                      : 'Yap';
              const secildi = n > 1 && duzenlenenSet !== undefined && i === duzenlenen;
              return (
                <button
                  key={i}
                  type="button"
                  class={`set ${siradaki === h.anahtar && i === n ? 'sirada' : ''} ${secildi ? 'secili' : ''}`}
                  aria-pressed={i < n}
                  aria-label={
                    x
                      ? `${i + 1}. set: ${kgYazi} kg, ${x.tekrar} tekrar. Düzelt`
                      : `${i + 1}. set${kg > 0 ? `, ${kgYazi} kg` : ''}`
                  }
                  onClick={(e) => {
                    ayariGoster(e.currentTarget);
                    setIsaretle(h, i);
                  }}
                >
                  {agirlikli && <small>{i + 1}. set</small>}
                  <span>{deger}</span>
                </button>
              );
            })}
          </div>
        )}
        {duzenlenenSet && (
          <SetAyar
            ad={hareketAdi}
            sira={duzenlenen}
            set={duzenlenenSet}
            kgAdimi={ayar.kgAdimi}
            tekrarBasi={tekrarBasi(durum, h.anahtar)}
            duzelt={(yeni) => degistir(setiDuzelt(durum, bugun, h, duzenlenen, yeni))}
            sil={() => {
              setSecili(null);
              degistir(setiSil(durum, bugun, h, duzenlenen), `${duzenlenen + 1}. set silindi.`);
            }}
          />
        )}
      </section>
    );
  };
  const digerleri = HAFTA.filter(
    (g) => g !== gun && sporOku(durum.program?.spor?.[g] ?? '').hareketler.length > 0,
  );
  // Gün beklenmez; programdaki her idman buradan başlar.
  const digerIdmanlar = digerleri.length > 0 && (
    <section class="kutu">
      <h2>{toplam > 0 ? 'Başka idman başlat' : 'İstediğin idmanı başlat'}</h2>
      <ul class="liste">
        {digerleri.map((g) => (
          <li key={g} class="idman-satir">
            <span>
              <b>{gunEtiketi(g)}</b>
              <small class="soluk">{GUNLER[g]}</small>
            </span>
            <button
              type="button"
              class="dugme"
              aria-label={`${gunEtiketi(g)} idmanını başlat`}
              onClick={() => gunuBaslat(g)}
            >
              Başlat
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
  const acikHareket = a.hareketler[acikSira];
  const acikBitti = acikHareket !== undefined && yapilan(acikHareket) >= acikHareket.set;
  const sonrakiHareket = sonrakiSira === undefined ? undefined : a.hareketler[sonrakiSira];

  /** Hiç set işaretlenmediyse hepsini yapılmış saymadan önce sorar. */
  const bitirSor = () => (biten > 0 ? antrenmaniBitir() : setBosBitir(true));

  return (
    <>
      {!tekTek && (
        <GunSec secili={gun} bugunku={bugunku} sec={setGun} etiket={gunEtiketi} yapildi={yapildi} />
      )}
      <section class={`spor-ust ${tekTek ? 'tek' : ''}`}>
        <div>
          {!(tekTek && gun === bugunku) && (
            <p class="soluk">
              {!buGun ? GUNLER[gun] : gun === bugunku ? 'Bugün' : `Bugün · ${GUNLER[gun]} programı`}
            </p>
          )}
          <h2>{a.ad || (a.hareketler.length > 0 ? 'Antrenman' : 'Dinlenme')}</h2>
          {buGun && toplam > 0 ? (
            <>
              {basladi && (
                <div class="spor-sure">
                  <b aria-label={`Geçen süre ${sureYaz(sure)}`}>{sureYaz(sure)}</b>
                  {!hepsiBitti && (
                    <button type="button" onClick={basla}>
                      {calisiyor ? 'Duraklat' : 'Devam et'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => (biten > 0 ? setSifirlaAcik(true) : hepsiniSifirla())}
                  >
                    Sıfırla
                  </button>
                </div>
              )}
              <p class="spor-alt-bilgi">
                {bitenHareket} / {a.hareketler.length} egzersiz · {biten} / {toplam} set
              </p>
            </>
          ) : (
            toplam > 0 && (
              <p class="buyuk">
                {a.hareketler.length} <small>egzersiz · {toplam} set</small>
              </p>
            )
          )}
        </div>
        {!tekTek && <Beden bolgeler={bolgeBul(a)} />}
        {toplam > 0 && !tekTek && (basladi || !buGun) && <Halter oran={biten / toplam} />}
        {toplam > 0 && (!buGun || !basladi) && (
          <div class="spor-basla">
            <button type="button" class="dugme" onClick={() => gunuBaslat(gun)}>
              İdmanı başlat
            </button>
            <p>Hareketler tek tek gelir. Seti bitirince dokun, dinlenme sayar.</p>
          </div>
        )}
        {buGun && basladi && !tekTek && kayit.antrenman?.bitti !== true && (
          <div class="spor-basla">
            <button type="button" class="dugme" onClick={() => setListe(false)}>
              Tek tek göster
            </button>
          </div>
        )}
      </section>
      {!tekTek && buGun && bitti && biten > 0 && (
        <AntrenmanOzeti durum={durum} tarih={bugun} baslik="Bugünün özeti" />
      )}
      {!tekTek && takviye.kalan.length > 0 && (
        <Kart
          href="#takviye"
          ad={`Takviye: ${takviye.hepsi.length - takviye.kalan.length} / ${takviye.hepsi.length} alındı`}
          ozet={`Sırada: ${takviye.kalan[0]?.ad ?? ''}`}
        />
      )}
      {tekTek ? (
        <>
          <HareketSeridi
            hareketler={a.hareketler}
            acik={acikSira}
            bittiMi={(h) => yapilan(h) >= h.set}
            ac={hareketAc}
          />
          {acikHareket && hareketKarti(acikHareket, acikSira)}
          {sonrakiHareket && sonrakiSira !== undefined && (
            <button
              type="button"
              class={`dugme sonraki ${acikBitti ? '' : 'ikincil'}`}
              onClick={() => hareketAc(sonrakiSira)}
            >
              Sonraki: {hareketAdiYaz(sonrakiHareket)}
            </button>
          )}
          <div class="ikili">
            <button type="button" class="dugme ikincil" onClick={() => setListe(true)}>
              Tüm hareketler
            </button>
            <button type="button" class={`dugme ${hepsiBitti ? '' : 'ikincil'}`} onClick={bitirSor}>
              Bitir
            </button>
          </div>
        </>
      ) : (
        <>
          {toplam === 0 && digerIdmanlar}
          {a.hareketler.map(hareketKarti)}
          {toplam > 0 && digerIdmanlar}
        </>
      )}
      {!tekTek && (
        <>
          {buGun && toplam > 0 && (
            <div class="spor-bitir">
              <button type="button" class="anahtar" aria-pressed={hepsiBitti} onClick={hepsiniSec}>
                <span class="anahtar-iz" aria-hidden="true" />
                <span>Hepsini seç</span>
              </button>
              <button type="button" class="dugme" disabled={bitti} onClick={bitirSor}>
                {bitti ? 'Antrenman tamam' : 'Antrenmanı bitir'}
              </button>
            </div>
          )}
          {duzenle ? (
            <ProgramDuzenle {...p} tur="spor" gun={gun} kapat={() => setDuzenle(false)} />
          ) : (
            <div class="ikili">
              <button
                type="button"
                class={`dugme ${programBos ? '' : 'ikincil'}`}
                onClick={() => setSablonAcik(true)}
              >
                Hazır program
              </button>
              <button type="button" class="dugme ikincil" onClick={() => setDuzenle(true)}>
                {a.hareketler.length > 0 ? 'Günü düzenle' : 'Antrenman yaz'}
              </button>
              {a.hareketler.length > 0 && (
                <button
                  type="button"
                  class="dugme ikincil tam-en"
                  onClick={() => setTasiAcik(true)}
                >
                  Başka güne taşı
                </button>
              )}
            </div>
          )}
          <Kart
            href="#antrenmanlar"
            ad="Geçmiş antrenmanlar"
            ozet="Hangi gün, kaç kilo, kaç tekrar"
          />
          <Kart
            href="#nefes"
            ad="Nefes & Diyafram"
            ozet="360° nefes, burun vızıltısı ve kaldırış tekniği"
          />
        </>
      )}
      {tasiAcik && (
        <Pencere baslik={`${a.ad || 'Bu idman'} hangi güne?`} kapat={() => setTasiAcik(false)}>
          <div class="sablon-liste">
            <p class="soluk">İki günün idmanı her hafta için yer değiştirir.</p>
            {HAFTA.filter((g) => g !== gun).map((g) => (
              <button key={g} type="button" class="gun-tasi" onClick={() => gunTasi(g)}>
                <b>{GUNLER[g]}</b>
                <span class="soluk">{gunEtiketi(g)}</span>
              </button>
            ))}
          </div>
        </Pencere>
      )}
      {sifirlaAcik && (
        <Pencere baslik="Neyi sıfırlayayım?" kapat={() => setSifirlaAcik(false)}>
          <div class="sablon-liste">
            <button type="button" class="dugme" onClick={sureyiSifirla}>
              Yalnız süreyi
            </button>
            <p class="soluk">Saat sıfırlanır, {biten} setin kilosu ve tekrarı kalır.</p>
            <button type="button" class="dugme ikincil" onClick={hepsiniSifirla}>
              Süreyi ve bugünün setlerini
            </button>
            <p class="soluk">Antrenman baştan başlar. Geçmiş günlere dokunulmaz.</p>
          </div>
        </Pencere>
      )}
      {bosBitir && (
        <Pencere baslik="Hiç set işaretlemedin" kapat={() => setBosBitir(false)}>
          <div class="sablon-liste">
            <button type="button" class="dugme" onClick={antrenmaniBitir}>
              Hepsini yaptım
            </button>
            <p class="soluk">Bütün setler geçen seferki ağırlıkla yazılır.</p>
            <button
              type="button"
              class="dugme ikincil"
              onClick={() => {
                setBosBitir(false);
                hepsiniSifirla();
              }}
            >
              Kaydetmeden kapat
            </button>
            <p class="soluk">Bugün antrenman yapılmamış sayılır.</p>
          </div>
        </Pencere>
      )}
      {sablonAcik && (
        <Pencere baslik="Hazır 4 günlük programlar" kapat={() => setSablonAcik(false)}>
          <div class="sablon-liste">
            {Object.values(durum.program?.spor ?? {}).some(Boolean) && (
              <p>Seçtiğin, şimdiki antrenman programının yerine geçer. Geçmiş kayıtların kalır.</p>
            )}
            {HAZIR_SPOR_SABLONLARI.map((s) => (
              <div key={s.id} class="sablon-kart">
                <b>{s.ad}</b>
                <p>{s.ozet}</p>
                <p class="soluk">{s.sureNotu}</p>
                <button
                  type="button"
                  class="dugme"
                  onClick={() => {
                    const program = { ...durum.program, spor: { ...s.spor } };
                    if (degistir({ ...durum, program }, `${s.ad} uygulandı.`)) {
                      setSablonAcik(false);
                    }
                  }}
                >
                  Bu programı uygula
                </button>
              </div>
            ))}
          </div>
        </Pencere>
      )}
    </>
  );
}
