import { adresYap } from '../lib/adres';
import type { Durum } from '../lib/depo';
import { antrenmanGunleri, antrenmanOzeti } from '../lib/gecmis';
import { sayiYaz } from './Cizgi';

/** Biten antrenmanın sayıları ve ilk kez çıkılan ağırlıklar. */
export default function AntrenmanOzeti({
  durum,
  tarih,
  baslik,
}: {
  durum: Durum;
  tarih: string;
  baslik: string;
}) {
  const g = antrenmanGunleri(durum).find((x) => x.tarih === tarih);
  if (!g) return null;
  const { kaldirilan, rekorlar, tekrarRekorlari } = antrenmanOzeti(durum, tarih);
  return (
    <section class="kutu">
      <h2>{baslik}</h2>
      <dl class="makrolar uclu">
        <div>
          <dt>Süre</dt>
          <dd>{g.sn >= 60 ? `${Math.round(g.sn / 60)} dk` : '–'}</dd>
        </div>
        <div>
          <dt>Set</dt>
          <dd>{g.set}</dd>
        </div>
        <div>
          <dt>Toplam</dt>
          <dd>{kaldirilan > 0 ? `${kaldirilan.toLocaleString('tr')} kg` : '–'}</dd>
        </div>
      </dl>
      {rekorlar.length + tekrarRekorlari.length > 0 && (
        <ul class="rekorlar" aria-label="Yeni rekorlar">
          {rekorlar.map((r) => (
            <li key={r.anahtar}>
              <a href={adresYap('hareket-gecmis', r.anahtar)}>
                <span>
                  <small>Yeni en ağır</small>
                  <b>{r.ad}</b>
                </span>
                <span class="iyi">
                  {sayiYaz(r.onceki)} → {sayiYaz(r.kg)} kg
                </span>
              </a>
            </li>
          ))}
          {tekrarRekorlari.map((r) => (
            <li key={r.anahtar}>
              <a href={adresYap('hareket-gecmis', r.anahtar)}>
                <span>
                  <small>Yeni en çok tekrar, {sayiYaz(r.kg)} kg</small>
                  <b>{r.ad}</b>
                </span>
                <span class="iyi">
                  {r.onceki} → {r.tekrar}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
