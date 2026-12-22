import { useEffect, useState } from 'preact/hooks';
import { NEFES_PROTOKOLLERI } from '../lib/hareketler';
import { saniyeYaz } from '../lib/kronometre';

export default function Nefes() {
  const ilkProtokol = NEFES_PROTOKOLLERI[0];
  const [protokolId, setProtokolId] = useState(ilkProtokol?.id ?? 'diyafram-360');
  const [aktif, setAktif] = useState(false);
  const [adimIndeks, setAdimIndeks] = useState(0);
  const [gecen, setGecen] = useState(0);
  const [tur, setTur] = useState(0);

  const protokol = NEFES_PROTOKOLLERI.find((p) => p.id === protokolId) ?? ilkProtokol;
  const adim = protokol?.adimlar[adimIndeks] ?? protokol?.adimlar[0];

  useEffect(() => {
    if (!aktif || !protokol) return;
    let once = performance.now();
    let raf = 0;
    let idx = adimIndeks;
    let sn = gecen;
    let t = tur;

    const dongu = (simdi: number) => {
      const dt = Math.min(0.1, (simdi - once) / 1000);
      once = simdi;
      sn += dt;
      const cur = protokol.adimlar[idx] ?? protokol.adimlar[0];
      if (!cur) return;
      if (sn >= cur.sn) {
        sn -= cur.sn;
        idx += 1;
        if (idx >= protokol.adimlar.length) {
          idx = 0;
          t += 1;
          setTur(t);
        }
        setAdimIndeks(idx);
      }
      setGecen(sn);
      raf = requestAnimationFrame(dongu);
    };
    raf = requestAnimationFrame(dongu);
    return () => cancelAnimationFrame(raf);
  }, [aktif, protokol]);

  if (!protokol || !adim) return null;
  const oran = Math.max(0, Math.min(1, gecen / adim.sn));
  const olcek =
    adim.tip === 'in' ? 0.72 + 0.28 * oran : adim.tip === 'hold' ? 1.0 : 1.0 - 0.28 * oran;

  return (
    <div class="studyo">
      <div class="cipler" role="group" aria-label="Nefes protokolü">
        {NEFES_PROTOKOLLERI.map((p) => (
          <button
            key={p.id}
            type="button"
            class="cip"
            aria-pressed={p.id === protokol.id}
            onClick={() => {
              setProtokolId(p.id);
              setAktif(false);
              setAdimIndeks(0);
              setGecen(0);
              setTur(0);
            }}
          >
            {p.ad.split('(')[0]?.trim()}
          </button>
        ))}
      </div>

      <section class="kutu nefes-kart">
        <h2>{protokol.ad}</h2>
        <p class="soluk">{protokol.ozet}</p>

        <div class="nefes-daire-alan">
          <div
            class={`nefes-daire nefes-${adim.tip}`}
            style={{ transform: `scale(${olcek.toFixed(3)})` }}
          >
            <b>{saniyeYaz(Math.max(0, adim.sn - gecen))} sn</b>
            <span>{adim.etiket}</span>
          </div>
        </div>

        <p class="nefes-ipucu">{adim.ipucu}</p>
        <p class="soluk">Tamamlanan tur: {tur}</p>

        <div class="ikili">
          <button type="button" class="dugme" onClick={() => setAktif((a) => !a)}>
            {aktif ? 'Duraklat' : 'Başlat'}
          </button>
          <button
            type="button"
            class="dugme ikincil"
            onClick={() => {
              setAktif(false);
              setAdimIndeks(0);
              setGecen(0);
              setTur(0);
            }}
          >
            Sıfırla
          </button>
        </div>
      </section>

      <section class="kutu">
        <h2>360° Diyafram Nasıl Yapılır?</h2>
        <ol class="adimlar">
          <li>Bir elini göğsüne, diğer elini yan kaburgalarına koy.</li>
          <li>
            Burundan 4 sn sakince nefes alırken göğüs ve omuzlar yükselmeden yan belin genişlesin.
          </li>
          <li>Dudaklarını büzüp mum üfler gibi 6 sn kontrollü boşalt; karın içeri çekilsin.</li>
          <li>
            Ağırlık kaldırırken boğazı kilitleme: inişte karnı %75 360° kilitle, kalkış/itiş anında
            dudaktan "tıssss" ver.
          </li>
        </ol>
        <p class="soluk">{protokol.bilim}</p>
      </section>
    </div>
  );
}
