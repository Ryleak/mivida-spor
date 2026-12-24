import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import {
  antrenmaniSil,
  antrenmanGunleri,
  gunDokumu,
  setlerYaz,
  sonBosGun,
  unutulaniEkle,
} from '../lib/gecmis';
import { GUNLER, HAFTA, haftaninGunu, sporOku } from '../lib/program';
import { gunEkle } from '../lib/tarih';
import AntrenmanOzeti from './AntrenmanOzeti';
import Kart from './Kart';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';

const tarihYaz = (t: string) =>
  new Date(`${t}T00:00:00`).toLocaleDateString('tr', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });

const gunOzeti = (g: ReturnType<typeof antrenmanGunleri>[number]) =>
  [g.ad, `${g.hareket} hareket`, `${g.set} set`, g.sn >= 60 ? `${Math.round(g.sn / 60)} dk` : '']
    .filter(Boolean)
    .join(' · ');

/** Yapılan bütün antrenmanlar; işaretlemesi unutulan buradan eklenir. */
export function AntrenmanGecmisi(p: EkranOzellik) {
  const [ekle, setEkle] = useState(false);
  const l = antrenmanGunleri(p.durum);
  const programVar = Object.values(p.durum.program?.spor ?? {}).some(Boolean);
  return (
    <>
      {programVar && (
        <button type="button" class="dugme ikincil" onClick={() => setEkle(true)}>
          Unuttuğunu ekle
        </button>
      )}
      {l.length === 0 && (
        <p class="soluk">Set işaretlediğin antrenmanlar tarihleriyle burada birikir.</p>
      )}
      <div class="kart-liste">
        {l.map((g) => (
          <Kart
            key={g.tarih}
            href={adresYap('antrenman-gun', g.tarih)}
            ad={tarihYaz(g.tarih)}
            ozet={gunOzeti(g)}
          />
        ))}
      </div>
      {ekle && <UnutulanEkle {...p} kapat={() => setEkle(false)} />}
    </>
  );
}

function UnutulanEkle({ durum, bugun, degistir, kapat }: EkranOzellik & { kapat: () => void }) {
  const dun = gunEkle(bugun, -1);
  const idmanlar = HAFTA.flatMap((g) => {
    const a = sporOku(durum.program?.spor?.[g] ?? '');
    return a.hareketler.length > 0 ? [{ g, ad: a.ad || 'Antrenman' }] : [];
  });
  const [tarih, setTarih] = useState(() => sonBosGun(durum, bugun));
  // Seçilmediyse o tarihin kendi günü.
  const [secilen, setSecilen] = useState<number | null>(null);
  const gun = secilen ?? (tarih ? haftaninGunu(tarih) : -1);
  const dolu = antrenmanGunleri(durum).some((x) => x.tarih === tarih);
  const tamam = tarih !== '' && tarih <= dun && !dolu && idmanlar.some((x) => x.g === gun);
  return (
    <Pencere
      baslik="Unutulan antrenman"
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={!tamam}
          onClick={() => {
            if (degistir(unutulaniEkle(durum, tarih, gun), 'Antrenman eklendi.'))
              location.hash = adresYap('antrenman-gun', tarih);
          }}
        >
          Ekle
        </button>
      }
    >
      <label class="alan">
        Hangi gün yaptın?
        <input
          type="date"
          max={dun}
          value={tarih}
          onInput={(e) => setTarih(e.currentTarget.value)}
        />
      </label>
      {dolu && <p class="kotu">Bu tarihte kayıt var. Düzeltmek için listeden aç.</p>}
      <p class="soluk">Hangi idman?</p>
      <div class="sablon-liste" role="group" aria-label="İdman">
        {idmanlar.map((x) => (
          <button
            key={x.g}
            type="button"
            class="gun-tasi"
            aria-pressed={x.g === gun}
            onClick={() => setSecilen(x.g)}
          >
            <b>{x.ad}</b>
            <span class="soluk">{GUNLER[x.g]}</span>
          </button>
        ))}
      </div>
    </Pencere>
  );
}

/** Tek günün antrenmanı; kilo ve tekrar yalnız eski kayıtlarda yazar. */
export function AntrenmanGunu({ durum, bugun, degistir, tarih }: EkranOzellik & { tarih: string }) {
  const g = antrenmanGunleri(durum).find((x) => x.tarih === tarih);
  if (!g) return <p class="soluk">Bu tarihte kayıtlı antrenman yok.</p>;
  return (
    <>
      <AntrenmanOzeti durum={durum} tarih={tarih} baslik={g.ad} />
      <section class="kutu">
        <h2>Yaptıkların</h2>
        <ul class="liste">
          {gunDokumu(durum, tarih).map((h) => (
            <li key={h.anahtar} class="gecmis-gun">
              <b>{h.ad}</b>
              <span class="soluk">{setlerYaz(h.setler)}</span>
            </li>
          ))}
        </ul>
      </section>
      {tarih < bugun && (
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => degistir(antrenmaniSil(durum, tarih), 'Antrenman silindi.')}
        >
          Bu antrenmanı sil
        </button>
      )}
    </>
  );
}
