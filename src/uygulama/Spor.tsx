import { useEffect, useRef, useState } from 'preact/hooks';
import {
  antrenmanYaz,
  geriAlinacak,
  gunleriDegistir,
  gunlukDegisikligiBirak,
  gununMetni,
  hepsiniYaz,
  idmanGunu,
  notYaz,
  setleriYaz,
  sonrakiSira,
  yapilanSayisi,
} from '../lib/antrenman';
import { ayarOku } from '../lib/ayar';
import { haftaBasi, haftaOzeti } from '../lib/gelisim';
import { gunKaydi, takviyeDurumu } from '../lib/gunluk';
import { baslat, duraklat, gecenSaniye, sifirla, sureKisa } from '../lib/kronometre';
import {
  bolgeBul,
  GUNLER,
  HAFTA,
  haftaninGunu,
  hareketAdi,
  hareketDegistir,
  hareketEkle,
  setEkle,
  sporOku,
  type Hareket,
} from '../lib/program';
import { animasyonKimligi, isinmaSirasi } from '../lib/studyo';
import AntrenmanOzeti from './AntrenmanOzeti';
import Beden from './Beden';
import HareketNotu from './HareketNotu';
import HareketSec from './HareketSec';
import GunSec from './GunSec';
import Idman from './Idman';
import Izle from './Izle';
import type { EkranOzellik } from './ortak';
import Kart from './Kart';
import Pencere from './Pencere';
import ProgramDuzenle from './ProgramDuzenle';
import { useKronometre } from './Sayac';
import { birKezCal, calmadanGec, sesiHazirla } from './ses';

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
    saatYaz((k) => ({ ...baslat(k, Date.now()), bitis: null, is: null, kalan: undefined }));
    const { ad } = sporOku(durum.program?.spor?.[gun] ?? '');
    degistir(antrenmanYaz(gunlukDegisikligiBirak(durum, bugun), bugun, { ad, gun, bitti: false }));
  };
}

// Stüdyoya ya da başka ekrana gidip dönünce açık hareket kaybolmasın.
let sonAcik: { yer: string; sira: number } | null = null;
/** En son set işaretlenen hareket; geri alma oradan yapılır. */
let sonYapilan: { yer: string; sira: number } | null = null;

export default function Spor(p: EkranOzellik) {
  const { durum, bugun, degistir } = p;
  const bugunku = haftaninGunu(bugun);
  const aktifGun = idmanGunu(durum, bugun);
  const [gun, setGun] = useState(aktifGun);
  const [liste, setListe] = useState(false);
  const [tasiAcik, setTasiAcik] = useState(false);
  const [acik, setAcik] = useState(sonAcik);
  const [duzenle, setDuzenle] = useState(false);
  // Bugünlük değişiklik: hangi hareketin (süpersette hangi üyenin) yerine; -1 yeni hareket.
  const [degisen, setDegisen] = useState<{ sira: number; uye: number } | null>(null);
  const [notAcik, setNotAcik] = useState<Hareket | null>(null);
  const [sifirlaAcik, setSifirlaAcik] = useState(false);
  const [bosBitir, setBosBitir] = useState(false);
  const ayar = ayarOku(durum);
  const [saat, saatYaz] = useKronometre(bugun);
  const [, ciz] = useState(0);
  const [diger, setDiger] = useState(false);
  const calisiyor = saat.baslangic !== null;
  const sure = gecenSaniye(saat, Date.now());
  const metin = gununMetni(durum, bugun, gun);
  const a = sporOku(metin);
  // Bugün yapılan idman; programda başka güne yazılmış olabilir.
  const buGun = gun === aktifGun;
  const kayit = gunKaydi(durum, bugun);
  const yapilan = (h: Hareket) => (buGun ? yapilanSayisi(kayit, h) : 0);
  const degismis = buGun && kayit.antrenman?.metin !== undefined;
  const toplam = a.hareketler.reduce((t, h) => t + h.set * h.adlar.length, 0);
  const biten = a.hareketler.reduce((t, h) => t + yapilan(h) * h.adlar.length, 0);
  const bitenHareket = a.hareketler.filter((h) => yapilan(h) >= h.set).length;
  const hepsiBitti = toplam > 0 && biten >= toplam;
  const bitti = hepsiBitti || kayit.antrenman?.bitti === true;
  const basladi = calisiyor || sure > 0 || biten > 0 || bitti;
  const siradaki = a.hareketler.find((h) => yapilan(h) < h.set)?.anahtar;
  const suruyor = buGun && toplam > 0 && basladi && kayit.antrenman?.bitti !== true;
  const tekTek = suruyor && !liste;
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
  };
  const acikHareket = a.hareketler[acikSira];
  const geriSira = geriAlinacak(
    kayit,
    a.hareketler,
    acikSira,
    sonYapilan?.yer === yer ? sonYapilan.sira : null,
  );

  useEffect(() => {
    if (!calisiyor) return;
    const z = setInterval(() => ciz((n) => n + 1), 1000);
    return () => clearInterval(z);
  }, [calisiyor]);

  /**
   * Hareketin sıradaki setini işaretler, dinlenmeyi başlatır; hareket bittiyse sonrakine geçer.
   * `an` setin bittiği andır; süre sayımı ekran kapalıyken dolduysa geçmişte kalabilir.
   */
  const setBitir = (sira: number, an = Date.now()) => {
    const h = a.hareketler[sira];
    if (!h || yapilan(h) >= h.set) return;
    sesiHazirla();
    const n = yapilan(h) + 1;
    const yeni = antrenmanYaz(setleriYaz(durum, bugun, h, n), bugun, { ad: a.ad, sn: sure, gun });
    if (!degistir(yeni)) return;
    sonYapilan = { yer, sira };
    hareketAc(n < h.set ? sira : (sonrakiSira(gunKaydi(yeni, bugun), a.hareketler, sira) ?? sira));
    const sonSet = biten + h.adlar.length >= toplam;
    const simdi = Date.now();
    saatYaz((k) => ({
      ...(sonSet ? duraklat(k, simdi) : baslat(k, simdi)),
      ...(ayar.otoDinlenme && h.dinlenme > 0 && !sonSet
        ? { bitis: an + h.dinlenme * 1000, uzunluk: h.dinlenme * 1000 }
        : { bitis: null }),
      is: null,
      kalan: undefined,
    }));
  };
  const geriAl = (sira: number) => {
    const h = a.hareketler[sira];
    if (!h || !degistir(setleriYaz(durum, bugun, h, yapilan(h) - 1))) return;
    sonYapilan = null;
    hareketAc(sira);
    // Son set saati durdurmuştu; geri alınınca idman sürer.
    saatYaz((k) => ({
      ...(hepsiBitti ? baslat(k, Date.now()) : k),
      bitis: null,
      is: null,
      kalan: undefined,
    }));
  };
  const sureBaslat = (h: Hareket, sn: number) => {
    sesiHazirla();
    const simdi = Date.now();
    saatYaz((k) => ({
      ...baslat(k, simdi),
      bitis: null,
      kalan: undefined,
      is: { anahtar: h.anahtar, bitis: simdi + sn * 1000, uzunluk: sn * 1000 },
    }));
  };
  // Süre dolunca set işaretlenir; sayarken kayıt değişmiş olabilir, son hali kullanılır.
  const sureDoldu = useRef(() => {});
  sureDoldu.current = () => {
    if (!saat.is) return;
    if (!buGun) {
      setGun(aktifGun);
      return;
    }
    const { anahtar, bitis } = saat.is;
    birKezCal(bitis, ayar, 'Süre doldu');
    const sira = a.hareketler.findIndex((x) => x.anahtar === anahtar);
    const h = a.hareketler[sira];
    if (h && yapilan(h) < h.set) setBitir(sira, bitis);
    else saatYaz((k) => ({ ...k, is: null }));
  };
  const sureBitis = saat.is?.bitis;
  useEffect(() => {
    if (sureBitis === undefined) return;
    const z = setTimeout(() => sureDoldu.current(), Math.max(0, sureBitis - Date.now()));
    return () => clearTimeout(z);
  }, [sureBitis, buGun]);
  const saatiDurdur = () =>
    saatYaz((k) => ({ ...duraklat(k, Date.now()), bitis: null, is: null, kalan: undefined }));
  const antrenmaniBitir = () => {
    setBosBitir(false);
    saatiDurdur();
    setListe(false);
    // Tek tek işaretlendiyse yapılmayan set yapılmış sayılmaz.
    const yeni = biten > 0 ? durum : hepsiniYaz(durum, bugun, a.hareketler, true);
    degistir(
      antrenmanYaz(yeni, bugun, { ad: a.ad, gun, bitti: true, ...(sure > 0 && { sn: sure }) }),
      `Antrenman bitti: ${biten > 0 ? biten : toplam} set${sure > 0 ? `, ${sureKisa(sure)}` : ''}.`,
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
    sonAcik = null;
    sonYapilan = null;
    setAcik(null);
    degistir(
      antrenmanYaz(
        gunlukDegisikligiBirak(hepsiniYaz(durum, bugun, a.hareketler, false), bugun),
        bugun,
        { sn: 0, gun: bugunku },
      ),
      'Bugünün antrenmanı sıfırlandı.',
    );
  };
  /** Eksik setle bitirilen antrenmana geri döner. */
  const surdurBitmisi = () => {
    sesiHazirla();
    saatYaz((k) => baslat(k, Date.now()));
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
  /** Yalnız bugünün listesini değiştirir; program aynı kalır. */
  const bugunuYaz = (yeni: string, bilgi: string) =>
    degistir(antrenmanYaz(durum, bugun, { metin: yeni }), bilgi);
  const gunEtiketi = (g: number) => {
    const x = sporOku(durum.program?.spor?.[g] ?? '');
    return x.ad || (x.hareketler.length > 0 ? `${x.hareketler.length} hareket` : 'Dinlenme');
  };

  /** Listede hareket tek satırdır; idman sürerken dokununca o hareket açılır. */
  const hareketSatiri = (h: Hareket, sira: number) => {
    const n = yapilan(h);
    const tamam = n >= h.set;
    const sahne = isinmaSirasi(h, a) ?? animasyonKimligi(h.adlar[0]?.ad ?? '');
    const not = durum.hareketNot?.[h.anahtar];
    const ozet = [
      h.adlar.length > 1 ? `${h.set} tur süperset` : `${h.set} set`,
      h.adlar.length === 1 && h.adlar[0]?.hedef,
      h.dinlenme > 0 && `${h.dinlenme} sn ara`,
    ]
      .filter(Boolean)
      .join(' · ');
    const icerik = (
      <>
        <i class={tamam ? 'dolu' : ''} aria-hidden="true">
          {tamam ? (
            <svg viewBox="0 0 24 24">
              <path d="M5 12.5l4.2 4.2L19 7.5" />
            </svg>
          ) : (
            sira + 1
          )}
        </i>
        <span>
          <b>{hareketAdi(h)}</b>
          <small>{buGun && basladi ? `${n} / ${ozet}` : ozet}</small>
          {not && <small class="satir-not">{not}</small>}
        </span>
      </>
    );
    return (
      <li key={h.anahtar}>
        {suruyor ? (
          <button
            type="button"
            class="hareket-satir"
            onClick={() => {
              hareketAc(sira);
              setListe(false);
              scrollTo(0, 0);
            }}
          >
            {icerik}
          </button>
        ) : (
          <div class="hareket-satir">{icerik}</div>
        )}
        {sahne && <Izle sahne={sahne} ad={h.adlar[0]?.ad ?? ''} />}
      </li>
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
              class="dugme ikincil"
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
  /** Hiç set işaretlenmediyse hepsini yapılmış saymadan önce sorar. */
  const bitirSor = () => (biten > 0 ? antrenmaniBitir() : setBosBitir(true));

  return (
    <>
      {tekTek ? (
        <Idman
          a={a}
          sira={acikSira}
          yapilan={yapilan}
          not={acikHareket && durum.hareketNot?.[acikHareket.anahtar]}
          saat={saat}
          saatYaz={saatYaz}
          sonraki={sonrakiSira(kayit, a.hareketler, acikSira)}
          hareketAc={hareketAc}
          setBitir={() => setBitir(acikSira)}
          sureBaslat={(sn) => acikHareket && sureBaslat(acikHareket, sn)}
          sureBitir={() => {
            const simdi = Date.now();
            calmadanGec(simdi);
            saatYaz((k) => (k.is ? { ...k, is: { ...k.is, bitis: simdi } } : k));
          }}
          geriAl={geriSira === undefined ? undefined : () => geriAl(geriSira)}
          notAc={() => setNotAcik(acikHareket ?? null)}
          digerAc={() => setDiger(true)}
          listeAc={() => setListe(true)}
          bitir={bitirSor}
        />
      ) : (
        <>
          <GunSec
            secili={gun}
            bugunku={bugunku}
            sec={setGun}
            etiket={gunEtiketi}
            yapildi={yapildi}
          />
          <section class="spor-ust">
            <div>
              <p class="soluk">
                {!buGun
                  ? GUNLER[gun]
                  : gun === bugunku
                    ? 'Bugün'
                    : `Bugün · ${GUNLER[gun]} programı`}
              </p>
              <h2>{a.ad || (a.hareketler.length > 0 ? 'Antrenman' : 'Dinlenme')}</h2>
              {buGun && basladi && toplam > 0 ? (
                <>
                  <div class="spor-sure">
                    <b aria-label={`Geçen süre ${sureKisa(sure)}`}>{sureKisa(sure)}</b>
                  </div>
                  <p class="spor-alt-bilgi">
                    {bitenHareket} / {a.hareketler.length} hareket · {biten} / {toplam} set
                  </p>
                </>
              ) : (
                toplam > 0 && (
                  <p class="buyuk">
                    {a.hareketler.length} <small>hareket · {toplam} set</small>
                  </p>
                )
              )}
            </div>
            <Beden bolgeler={bolgeBul(a)} />
            {toplam > 0 && buGun && basladi && <Halter oran={biten / toplam} />}
            {toplam > 0 && !(buGun && basladi) && (
              <div class="spor-basla">
                <button type="button" class="dugme" onClick={() => gunuBaslat(gun)}>
                  İdmanı başlat
                </button>
              </div>
            )}
            {suruyor && (
              <div class="spor-basla">
                <button type="button" class="dugme" onClick={() => setListe(false)}>
                  İdmana dön
                </button>
              </div>
            )}
            {buGun && toplam > 0 && bitti && !suruyor && !hepsiBitti && (
              <div class="spor-basla">
                <button type="button" class="dugme" onClick={surdurBitmisi}>
                  Devam et
                </button>
              </div>
            )}
          </section>
          {buGun && bitti && biten > 0 && !suruyor && (
            <AntrenmanOzeti durum={durum} tarih={bugun} baslik="Bugünün özeti" />
          )}
          {takviye.kalan.length > 0 && !suruyor && (
            <Kart
              href="#takviye"
              ad={`Takviye: ${takviye.hepsi.length - takviye.kalan.length} / ${takviye.hepsi.length} alındı`}
              ozet={`Sırada: ${takviye.kalan[0]?.ad ?? ''}`}
            />
          )}
          {toplam === 0 && digerIdmanlar}
          {a.hareketler.length > 0 && (
            <ul class="hareket-liste">{a.hareketler.map(hareketSatiri)}</ul>
          )}
          {degismis && (
            <section class="kutu">
              <p class="soluk">Listeyi yalnız bugün için değiştirdin. Programın aynı duruyor.</p>
              <button
                type="button"
                class="dugme ikincil"
                onClick={() =>
                  degistir(
                    gunlukDegisikligiBirak(durum, bugun),
                    'Programdaki listeye dönüldü. Yaptığın setler duruyor.',
                  )
                }
              >
                Programdaki listeye dön
              </button>
            </section>
          )}
          {buGun && toplam > 0 && (
            <div class="ikili">
              {bitti && !suruyor ? null : (
                <button
                  type="button"
                  class={`dugme ikincil ${basladi ? '' : 'tam-en'}`}
                  onClick={bitirSor}
                >
                  {basladi ? 'Antrenmanı bitir' : 'Yaptım say'}
                </button>
              )}
              {basladi && (
                <button
                  type="button"
                  class="dugme ikincil"
                  onClick={() => (biten > 0 ? setSifirlaAcik(true) : hepsiniSifirla())}
                >
                  Sıfırla
                </button>
              )}
            </div>
          )}
          {!suruyor && (
            <>
              {toplam > 0 && digerIdmanlar}
              {duzenle ? (
                <ProgramDuzenle {...p} tur="spor" gun={gun} kapat={() => setDuzenle(false)} />
              ) : (
                <div class="ikili">
                  <a class={`dugme ${programBos ? '' : 'ikincil'}`} href="#programlar">
                    {programBos ? 'Hazır program' : 'Programlarım'}
                  </a>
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
                ozet="Hangi gün, kaç set, kaç dakika"
              />
              <Kart
                href="#nefes"
                ad="Nefes & Diyafram"
                ozet="360° nefes, burun vızıltısı ve kaldırış tekniği"
              />
            </>
          )}
        </>
      )}
      {diger && acikHareket && (
        <Pencere baslik={hareketAdi(acikHareket)} kapat={() => setDiger(false)}>
          <div class="sablon-liste">
            {(
              [
                [
                  'Not',
                  'Kilo, koltuk ayarı, tutuş',
                  () => {
                    setNotAcik(acikHareket);
                  },
                ],
                [
                  'Hareketi değiştir',
                  'Yalnız bugün',
                  () => {
                    setDegisen({ sira: acikSira, uye: 0 });
                  },
                ],
                [
                  'Bir set ekle',
                  'Yalnız bugün',
                  () => {
                    if (acikHareket.set < 20)
                      bugunuYaz(setEkle(metin, acikSira), 'Bugün için bir set eklendi.');
                  },
                ],
                [
                  'Hareket ekle',
                  'Yalnız bugün',
                  () => {
                    setDegisen({ sira: -1, uye: 0 });
                  },
                ],
                [
                  'Sıfırla',
                  'Süreyi ya da setleri',
                  () => {
                    if (biten > 0) setSifirlaAcik(true);
                    else hepsiniSifirla();
                  },
                ],
              ] as const
            ).map(([ad, aciklama, yap]) => (
              <button
                key={ad}
                type="button"
                class="gun-tasi"
                onClick={() => {
                  setDiger(false);
                  yap();
                }}
              >
                <b>{ad}</b>
                <span class="soluk">{aciklama}</span>
              </button>
            ))}
          </div>
        </Pencere>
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
            <p class="soluk">Saat sıfırlanır, işaretli {biten} set kalır.</p>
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
            <p class="soluk">Bütün setler yapılmış sayılır.</p>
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
      {degisen && (
        <HareketSec
          durum={durum}
          bugun={bugun}
          metin={metin}
          yerine={degisen.sira < 0 ? null : (a.hareketler[degisen.sira] ?? null)}
          uye={degisen.uye}
          uyeSec={(uye) => setDegisen({ ...degisen, uye })}
          kapat={() => setDegisen(null)}
          sec={(yazi) => {
            const { sira, uye } = degisen;
            const tamam =
              sira < 0
                ? bugunuYaz(hareketEkle(metin, yazi), 'Hareket bugüne eklendi.')
                : bugunuYaz(hareketDegistir(metin, sira, uye, yazi), 'Hareket bugün için değişti.');
            if (!tamam) return;
            setDegisen(null);
            if (tekTek) hareketAc(sira < 0 ? a.hareketler.length : sira);
          }}
        />
      )}
      {notAcik && (
        <HareketNotu
          ad={hareketAdi(notAcik)}
          ilk={durum.hareketNot?.[notAcik.anahtar] ?? ''}
          kapat={() => setNotAcik(null)}
          kaydet={(yazi) => {
            if (degistir(notYaz(durum, notAcik.anahtar, yazi), 'Not kaydedildi.')) setNotAcik(null);
          }}
        />
      )}
    </>
  );
}
