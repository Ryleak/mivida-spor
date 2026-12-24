import type { Durum } from '../lib/depo';
import { antrenmanGunleri } from '../lib/gecmis';

/** Biten antrenmanın sayıları. */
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
  return (
    <section class="kutu">
      <h2>{baslik}</h2>
      <dl class="makrolar uclu">
        <div>
          <dt>Süre</dt>
          <dd>{g.sn >= 60 ? `${Math.round(g.sn / 60)} dk` : '–'}</dd>
        </div>
        <div>
          <dt>Hareket</dt>
          <dd>{g.hareket}</dd>
        </div>
        <div>
          <dt>Set</dt>
          <dd>{g.set}</dd>
        </div>
      </dl>
    </section>
  );
}
