import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { setiDuzelt, setiSil } from '../lib/antrenman';
import { ayarOku } from '../lib/ayar';
import type { Durum } from '../lib/depo';
import {
  antrenmaniSil,
  antrenmanGunleri,
  birAyOnce,
  gucSerisi,
  gunDokumu,
  hareketGecmisi,
  setKisa,
  setlerYaz,
  setYaz,
  sonBosGun,
  tekrarBasi,
  unutulaniEkle,
  type HareketGunu,
} from '../lib/gecmis';
import { GUNLER, HAFTA, haftaninGunu, sporOku } from '../lib/program';
import { gunEkle } from '../lib/tarih';
import AntrenmanOzeti from './AntrenmanOzeti';
import Cizgi from './Cizgi';
import Kart from './Kart';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import SetAyar, { ayariGoster, SetSil } from './SetAyar';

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
      <p class="soluk">Setler son ağırlığınla eklenir; sonraki sayfada tek tek düzeltirsin.</p>
    </Pencere>
  );
}

/** Tek günün antrenmanı: her hareketin her seti; sete dokununca düzeltilir. */
export function AntrenmanGunu({ durum, bugun, degistir, tarih }: EkranOzellik & { tarih: string }) {
  const [secili, setSecili] = useState<{ anahtar: string; set: number } | null>(null);
  const g = antrenmanGunleri(durum).find((x) => x.tarih === tarih);
  if (!g) return <p class="soluk">Bu tarihte kayıtlı antrenman yok.</p>;
  const { kgAdimi } = ayarOku(durum);
  return (
    <>
      <AntrenmanOzeti durum={durum} tarih={tarih} baslik={g.ad} />
      {gunDokumu(durum, tarih).map((h) => {
        const sira = secili?.anahtar === h.anahtar ? secili.set : -1;
        const set = h.setler[sira];
        return (
          <section key={h.anahtar} class="kutu hareket">
            <a class="olcum-ac" href={adresYap('hareket-gecmis', h.anahtar)}>
              {h.ad}
            </a>
            {h.agirlikli ? (
              <div class="setler agirlikli">
                {h.setler.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    class={`set ${i === sira ? 'secili' : ''}`}
                    aria-pressed="true"
                    aria-label={`${i + 1}. set: ${setYaz(s)}. Düzelt`}
                    onClick={(e) => {
                      ayariGoster(e.currentTarget);
                      setSecili(i === sira ? null : { anahtar: h.anahtar, set: i });
                    }}
                  >
                    <small>{i + 1}. set</small>
                    <span>{setKisa(s)}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p class="soluk">{setlerYaz(h.setler)}</p>
            )}
            {set && (
              <>
                <SetAyar
                  ad={h.ad}
                  sira={sira}
                  set={set}
                  kgAdimi={kgAdimi}
                  tekrarBasi={tekrarBasi(durum, h.anahtar)}
                  duzelt={(yeni) => degistir(setiDuzelt(durum, tarih, h, sira, yeni))}
                />
                <SetSil
                  sira={sira}
                  sil={() => {
                    setSecili(null);
                    degistir(setiSil(durum, tarih, h, sira), `${sira + 1}. set silindi.`);
                  }}
                />
              </>
            )}
          </section>
        );
      })}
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

function Setler({ gun }: { gun: HareketGunu }) {
  if (gun.setler.every((s) => s.kg === 0 && s.tekrar === 0)) return <p>{setlerYaz(gun.setler)}</p>;
  return (
    <ol class="gecmis-set">
      {gun.setler.map((s, i) => (
        <li key={i}>
          <small>{i + 1}. set</small>
          <b>{setYaz(s)}</b>
        </li>
      ))}
    </ol>
  );
}

/** Tek hareketin geçmişi: bir ay önceyle karşılaştırma, çizgi ve bütün günler. */
export function HareketGecmisi({
  durum,
  anahtar,
  ad,
  bugun,
}: {
  durum: Durum;
  anahtar: string;
  ad: string;
  bugun: string;
}) {
  const l = hareketGecmisi(durum, anahtar);
  const [son] = l;
  if (!son) return <p class="soluk">Bu hareketi yaptıkça setlerin burada birikir.</p>;
  const ay = birAyOnce(l, bugun);
  const guc = gucSerisi(durum, anahtar);
  const seri = l
    .map((x) => ({ tarih: x.tarih, deger: Math.max(...x.setler.map((s) => s.kg)) }))
    .filter((x) => x.deger > 0)
    .reverse();
  return (
    <>
      <section class="kutu">
        <h2>Son antrenman</h2>
        <p class="soluk">{son.tarih === bugun ? 'Bugün' : tarihYaz(son.tarih)}</p>
        <Setler gun={son} />
      </section>
      <section class="kutu">
        <h2>Bir ay önce</h2>
        {ay ? (
          <>
            <p class="soluk">{tarihYaz(ay.tarih)}</p>
            <Setler gun={ay} />
          </>
        ) : (
          <p class="soluk">O günlerde bu hareketin kaydı yok.</p>
        )}
      </section>
      {guc.length > 1 && (
        <section class="kutu">
          <h2>Tahmini güç</h2>
          <Cizgi seri={guc} birim="kg" ad={`${ad}, tahmini güç`} />
          <p class="soluk">
            Bir kez kaldırabileceğin tahmini ağırlık. Aynı kiloda tekrarın artınca da yükselir.
          </p>
        </section>
      )}
      {seri.length > 1 && (
        <section class="kutu">
          <h2>En ağır set</h2>
          <Cizgi seri={seri} birim="kg" ad={`${ad}, en ağır set`} />
        </section>
      )}
      <section class="kutu">
        <h2>Bütün günler</h2>
        <ul class="liste">
          {l.map((x) => (
            <li key={x.tarih} class="gecmis-gun">
              <b>{tarihYaz(x.tarih)}</b>
              <span class="soluk">{setlerYaz(x.setler)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
