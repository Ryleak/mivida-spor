import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import type { Durum } from '../lib/depo';
import { antrenmanGunleri } from '../lib/gecmis';
import { GUN_KISA, HAFTA } from '../lib/program';
import { ayEkle, ayGunleri } from '../lib/tarih';

/** Ay görünümü; antrenman yapılan güne dokununca o gün açılır. */
export default function AyTakvimi({ durum, bugun }: { durum: Durum; bugun: string }) {
  const buAy = bugun.slice(0, 7);
  const [ay, setAy] = useState(buAy);
  const yapilan = new Map(antrenmanGunleri(durum).map((g) => [g.tarih, g]));
  const gunler = ayGunleri(ay);
  const kac = gunler.filter((t) => t !== null && yapilan.has(t)).length;
  const ad = new Date(`${ay}-01T00:00:00`).toLocaleDateString('tr', {
    month: 'long',
    year: 'numeric',
  });
  return (
    <section class="kutu">
      <div class="hafta-bas">
        <button type="button" aria-label="Önceki ay" onClick={() => setAy(ayEkle(ay, -1))}>
          ‹
        </button>
        <h2>{ad}</h2>
        <button
          type="button"
          aria-label="Sonraki ay"
          disabled={ay >= buAy}
          onClick={() => setAy(ayEkle(ay, 1))}
        >
          ›
        </button>
      </div>
      <div class="ay">
        {HAFTA.map((g) => (
          <small key={g} aria-hidden="true">
            {GUN_KISA[g]}
          </small>
        ))}
        {gunler.map((t, i) => {
          if (t === null) return <span key={`bos-${i}`} />;
          const g = yapilan.get(t);
          const gun = Number(t.slice(8));
          const bu = t === bugun ? 'date' : undefined;
          return g ? (
            <a
              key={t}
              href={adresYap('antrenman-gun', t)}
              aria-current={bu}
              aria-label={`${gun} ${ad}: ${g.ad}, ${g.set} set`}
            >
              <b>{gun}</b>
            </a>
          ) : (
            <span key={t} aria-current={bu}>
              <b>{gun}</b>
            </span>
          );
        })}
      </div>
      <p class="soluk">{kac > 0 ? `${kac} gün antrenman yaptın.` : 'Bu ay antrenman kaydı yok.'}</p>
    </section>
  );
}
