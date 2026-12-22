import { adresYap } from '../lib/adres';
import type { Durum } from '../lib/depo';
import {
  antrenmanGunleri,
  birAyOnce,
  gunDokumu,
  hareketGecmisi,
  setlerYaz,
  setYaz,
  type HareketGunu,
} from '../lib/gecmis';
import Cizgi from './Cizgi';
import Kart from './Kart';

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

/** Yapılan bütün antrenmanlar. */
export function AntrenmanGecmisi({ durum }: { durum: Durum }) {
  const l = antrenmanGunleri(durum);
  if (l.length === 0)
    return <p class="soluk">Set işaretlediğin antrenmanlar tarihleriyle burada birikir.</p>;
  return (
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
  );
}

/** Tek günün antrenmanı: her hareketin her seti. */
export function AntrenmanGunu({ durum, tarih }: { durum: Durum; tarih: string }) {
  const g = antrenmanGunleri(durum).find((x) => x.tarih === tarih);
  if (!g) return <p class="soluk">Bu tarihte kayıtlı antrenman yok.</p>;
  return (
    <>
      <p class="soluk">{gunOzeti(g)}</p>
      <div class="kart-liste">
        {gunDokumu(durum, tarih).map((h) => (
          <Kart
            key={h.anahtar}
            href={adresYap('hareket-gecmis', h.anahtar)}
            ad={h.ad}
            ozet={setlerYaz(h.setler)}
          />
        ))}
      </div>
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
