import { useEffect, useRef, useState } from 'preact/hooks';
import {
  GUN_FILTRELERI,
  HAREKETLER_3D,
  KAS_ETIKETLERI,
  hareketIdIleBul,
  hareketToplamSuresi,
  type GunKodu,
  type NefesTipi,
} from '../lib/hareketler';
import { saniyeYaz } from '../lib/kronometre';
import Sahne3D, { type KameraAcisi } from './Sahne3D';

const HIZLAR = [0.25, 0.5, 1] as const;
const KAMERALAR: readonly { id: KameraAcisi; etiket: string }[] = [
  { id: 'threeq', etiket: '3/4' },
  { id: 'side', etiket: 'Yan' },
  { id: 'front', etiket: 'Ön' },
  { id: 'back', etiket: 'Arka' },
];

const nefesMetni = (tip: NefesTipi) =>
  tip === 'in' ? 'Burundan 360° al' : tip === 'out' ? '"Tıssss" ver' : 'Kor kilitli tut';

const saniyeBicimle = (sn: number) =>
  `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`;

export default function Studyo({ ilkId }: { ilkId?: string | undefined }) {
  const [gunFiltre, setGunFiltre] = useState<'all' | GunKodu>('all');
  const [seciliId, setSeciliId] = useState(() => hareketIdIleBul(ilkId ?? '').id);
  const [fazIndeks, setFazIndeks] = useState(0);
  const [fazGecen, setFazGecen] = useState(0);
  const [tekrarNo, setTekrarNo] = useState(1);
  const [oynuyor, setOynuyor] = useState(false);
  const [hiz, setHiz] = useState<number>(0.5);
  const [sesAcik, setSesAcik] = useState(false);
  const [kamera, setKamera] = useState<KameraAcisi>('threeq');
  const [kameraTetik, setKameraTetik] = useState(0);
  const [otoDon, setOtoDon] = useState(false);
  const [dinlenmeKalan, setDinlenmeKalan] = useState(() => hareketIdIleBul(ilkId ?? '').dinlenmeSn);
  const [dinlenmeAktif, setDinlenmeAktif] = useState(false);

  const audioRef = useRef<AudioContext | null>(null);
  const hareket = hareketIdIleBul(seciliId);

  useEffect(() => {
    if (!ilkId) return;
    const h = hareketIdIleBul(ilkId);
    setSeciliId(h.id);
    setFazIndeks(0);
    setFazGecen(0);
    setTekrarNo(1);
    setOynuyor(false);
    setKamera('threeq');
    setDinlenmeAktif(false);
    setDinlenmeKalan(h.dinlenmeSn);
  }, [ilkId]);

  const sesCal = (tip: NefesTipi) => {
    if (!sesAcik) return;
    try {
      const Ctx = window.AudioContext;
      if (!Ctx) return;
      audioRef.current ??= new Ctx();
      if (audioRef.current.state === 'suspended') void audioRef.current.resume();
      const o = audioRef.current.createOscillator();
      const g = audioRef.current.createGain();
      o.frequency.value = tip === 'in' ? 420 : tip === 'out' ? 660 : 520;
      g.gain.setValueAtTime(0.05, audioRef.current.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioRef.current.currentTime + 0.13);
      o.connect(g);
      g.connect(audioRef.current.destination);
      o.start();
      o.stop(audioRef.current.currentTime + 0.14);
    } catch {
      // Ses kapalı cihazlarda sessiz devam eder.
    }
  };

  // Hareket animasyon döngüsü
  useEffect(() => {
    if (!oynuyor) return;
    let onceki = performance.now();
    let raf = 0;
    let aktifFaz = fazIndeks;
    let gecen = fazGecen;
    let tekrar = tekrarNo;

    const adim = (simdi: number) => {
      const dt = Math.min(0.08, (simdi - onceki) / 1000);
      onceki = simdi;
      gecen += dt * hiz;
      const suAn = hareket.fazlar[aktifFaz] ?? hareket.fazlar[0];
      if (!suAn) return;
      if (gecen >= suAn.sn) {
        gecen -= suAn.sn;
        aktifFaz += 1;
        if (aktifFaz >= hareket.fazlar.length) {
          aktifFaz = 0;
          tekrar = tekrar >= hareket.tekrar ? 1 : tekrar + 1;
          setTekrarNo(tekrar);
        }
        setFazIndeks(aktifFaz);
        const yeniFaz = hareket.fazlar[aktifFaz];
        if (yeniFaz) sesCal(yeniFaz.nefes);
      }
      setFazGecen(gecen);
      raf = requestAnimationFrame(adim);
    };
    raf = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(raf);
  }, [oynuyor, hiz, hareket, sesAcik]);

  // Set arası dinlenme sayacı
  useEffect(() => {
    if (!dinlenmeAktif) return;
    const z = setInterval(() => {
      setDinlenmeKalan((k) => {
        if (k <= 1) {
          setDinlenmeAktif(false);
          navigator.vibrate?.([180, 90, 180]);
          sesCal('out');
          return 0;
        }
        return k - 1;
      });
    }, 1000);
    return () => clearInterval(z);
  }, [dinlenmeAktif]);

  const hareketSec = (id: string) => {
    const h = hareketIdIleBul(id);
    setSeciliId(h.id);
    setFazIndeks(0);
    setFazGecen(0);
    setTekrarNo(1);
    setOynuyor(false);
    setKamera('threeq');
    setKameraTetik((t) => t + 1);
    setDinlenmeAktif(false);
    setDinlenmeKalan(h.dinlenmeSn);
  };

  const gorunenler = HAREKETLER_3D.filter(
    (h) => gunFiltre === 'all' || h.gunler.includes(gunFiltre),
  );
  const faz = hareket.fazlar[fazIndeks] ?? hareket.fazlar[0];
  const fazSn = faz?.sn ?? 1;
  const fazOrani = Math.max(0, Math.min(1, fazGecen / fazSn));
  const toplamSn = hareketToplamSuresi(hareket);
  const toplamGecen = hareket.fazlar.slice(0, fazIndeks).reduce((t, f) => t + f.sn, 0) + fazGecen;
  const yuzde = Math.max(0, Math.min(100, (toplamGecen / toplamSn) * 100));

  const zamanaAtla = (deger: number) => {
    setOynuyor(false);
    let hedef = (deger / 1000) * toplamSn;
    for (let i = 0; i < hareket.fazlar.length; i++) {
      const f = hareket.fazlar[i];
      if (!f) continue;
      if (hedef <= f.sn || i === hareket.fazlar.length - 1) {
        setFazIndeks(i);
        setFazGecen(Math.max(0, Math.min(f.sn - 0.01, hedef)));
        break;
      }
      hedef -= f.sn;
    }
  };

  if (!faz) return null;

  return (
    <div class="studyo">
      <div class="cipler" role="group" aria-label="Gün filtresi">
        {GUN_FILTRELERI.map((g) => (
          <button
            key={g.id}
            type="button"
            class="cip"
            aria-pressed={gunFiltre === g.id}
            onClick={() => {
              setGunFiltre(g.id);
              const uygun = HAREKETLER_3D.filter((h) => g.id === 'all' || h.gunler.includes(g.id));
              if (uygun[0] && !uygun.some((x) => x.id === seciliId)) {
                hareketSec(uygun[0].id);
              }
            }}
          >
            {g.etiket}
          </button>
        ))}
      </div>

      <div class="studyo-serit" role="listbox" aria-label="Hareket seçimi">
        {gorunenler.map((h) => (
          <button
            key={h.id}
            type="button"
            class="studyo-hap"
            aria-pressed={h.id === hareket.id}
            onClick={() => hareketSec(h.id)}
          >
            {h.ad}
          </button>
        ))}
      </div>

      <section class="kutu studyo-sahne-kart">
        <div class="studyo-ust">
          <div>
            <h2>{hareket.ad}</h2>
            <p class="soluk">{hareket.ozet}</p>
          </div>
          <div class="studyo-sayac-rozet">
            <b>{saniyeYaz(Math.max(0, faz.sn - fazGecen))} sn</b>
            <small>
              Tekrar {tekrarNo}/{hareket.tekrar}
            </small>
          </div>
        </div>

        <Sahne3D
          hareket={hareket}
          fazIndeks={fazIndeks}
          fazOrani={fazOrani}
          kameraAcisi={kamera}
          kameraTetik={kameraTetik}
          otoDon={otoDon}
        />

        <div class={`studyo-ipucu nefes-${faz.nefes}`}>
          <div>
            <small>{faz.etiket}</small>
            <p>{faz.ipucu}</p>
          </div>
          <span class="studyo-nefes-rozet">{nefesMetni(faz.nefes)}</span>
        </div>

        <div class="studyo-cizelge" aria-hidden="true">
          {hareket.fazlar.map((f) => (
            <span
              key={f.anahtar}
              class={`studyo-parca ${f.anahtar === 'es' ? 'es' : `nefes-${f.nefes}`}`}
              style={{ width: `${(f.sn / toplamSn) * 100}%` }}
            >
              {f.anahtar === 'es' ? 'ES' : `${f.sn.toLocaleString('tr-TR')} sn`}
            </span>
          ))}
          <span class="studyo-imlec" style={{ left: `${yuzde}%` }} />
        </div>

        <label class="studyo-kaydir">
          <span class="soluk">Zaman ({saniyeYaz(toplamSn - 1.5)} sn + 1,5 sn es)</span>
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(yuzde * 10)}
            onInput={(e) => zamanaAtla(Number(e.currentTarget.value))}
          />
        </label>

        <div class="studyo-adimlar">
          {hareket.fazlar.map((f, i) => (
            <button
              key={f.anahtar}
              type="button"
              class="studyo-mini"
              aria-pressed={i === fazIndeks}
              onClick={() => {
                setOynuyor(false);
                setFazIndeks(i);
                setFazGecen(f.bas !== f.bitis ? f.sn * 0.55 : 0);
              }}
            >
              {i + 1}. {f.etiket} ({f.sn.toLocaleString('tr-TR')} sn)
            </button>
          ))}
        </div>

        <div class="studyo-kontrol">
          <button
            type="button"
            class="studyo-btn"
            onClick={() => {
              setFazIndeks(0);
              setFazGecen(0);
              setTekrarNo(1);
              setOynuyor(true);
            }}
          >
            Baştan
          </button>
          <button type="button" class="studyo-btn ana" onClick={() => setOynuyor((o) => !o)}>
            {oynuyor ? 'Duraklat' : 'Başlat'}
          </button>
          <button
            type="button"
            class="studyo-btn"
            onClick={() => {
              setOynuyor(false);
              setFazIndeks((i) => (i - 1 + hareket.fazlar.length) % hareket.fazlar.length);
              setFazGecen(0);
            }}
          >
            ◀ Adım
          </button>
          <button
            type="button"
            class="studyo-btn"
            onClick={() => {
              setOynuyor(false);
              setFazIndeks((i) => (i + 1) % hareket.fazlar.length);
              setFazGecen(0);
            }}
          >
            Adım ▶
          </button>
        </div>

        <div class="studyo-alt-kontrol">
          <div class="studyo-grup" role="group" aria-label="Hız">
            {HIZLAR.map((s) => (
              <button
                key={s}
                type="button"
                class="studyo-mini"
                aria-pressed={hiz === s}
                onClick={() => setHiz(s)}
              >
                {s}×
              </button>
            ))}
            <button
              type="button"
              class="studyo-mini"
              aria-pressed={sesAcik}
              onClick={() => setSesAcik((v) => !v)}
            >
              {sesAcik ? 'Ses açık' : 'Ses'}
            </button>
          </div>
          <div class="studyo-grup" role="group" aria-label="Kamera açısı">
            {KAMERALAR.map((k) => (
              <button
                key={k.id}
                type="button"
                class="studyo-mini"
                aria-pressed={!otoDon && kamera === k.id}
                onClick={() => {
                  setOtoDon(false);
                  setKamera(k.id);
                  setKameraTetik((t) => t + 1);
                }}
              >
                {k.etiket}
              </button>
            ))}
            <button
              type="button"
              class="studyo-mini"
              aria-pressed={otoDon}
              onClick={() => setOtoDon((d) => !d)}
            >
              360° Dön
            </button>
          </div>
        </div>
      </section>

      <section class="kutu">
        <div class="studyo-kaslar">
          {hareket.birincil.map((k) => (
            <span key={k} class="kas-rozet birincil">
              Birincil: {KAS_ETIKETLERI[k]}
            </span>
          ))}
          {hareket.yardimci.map((k) => (
            <span key={k} class="kas-rozet yardimci">
              Yardımcı: {KAS_ETIKETLERI[k]}
            </span>
          ))}
        </div>
        <div class="studyo-bilgi">
          <b>Başlangıç → Bitiş (Doğru Form)</b>
          <p>{hareket.form}</p>
        </div>
        <div class="studyo-bilgi">
          <b>Nefes Haritası</b>
          <p>{hareket.nefes}</p>
        </div>
        <div class="studyo-bilgi">
          <b>En Sık 2 Hata</b>
          <ul>
            {hareket.hatalar.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
        <div class="studyo-bilgi">
          <b>Bilimsel Dayanak</b>
          <p class="soluk">{hareket.bilim}</p>
        </div>
      </section>

      <section class="kutu studyo-dinlenme">
        <div class="studyo-ust">
          <div>
            <b>Set Arası Dinlenme (Singer 2024)</b>
            <p class="soluk">
              Önerilen: {hareket.dinlenmeSn >= 120 ? '2 dk' : `${hareket.dinlenmeSn} sn`}
            </p>
          </div>
          <span class="studyo-saat">{saniyeBicimle(dinlenmeKalan)}</span>
        </div>
        <div class="ikili">
          <button
            type="button"
            class="dugme"
            onClick={() => {
              if (!dinlenmeAktif && dinlenmeKalan <= 0) setDinlenmeKalan(hareket.dinlenmeSn);
              setDinlenmeAktif((a) => !a);
            }}
          >
            {dinlenmeAktif
              ? 'Duraklat'
              : dinlenmeKalan === 0
                ? 'Tekrar başlat'
                : 'Dinlenmeyi başlat'}
          </button>
          <button
            type="button"
            class="dugme ikincil"
            onClick={() => {
              setDinlenmeAktif(false);
              setDinlenmeKalan(hareket.dinlenmeSn);
            }}
          >
            Sıfırla
          </button>
        </div>
      </section>
    </div>
  );
}
