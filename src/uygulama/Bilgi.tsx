import { BILGI_KONULARI, KAYNAKLAR, bilgiKonusu, kaynakBul } from '../lib/bilgi';
import { adresYap } from '../lib/adres';
import Kart from './Kart';

/** Konu listesi; her konu kendi sayfasında açılır. */
export default function Bilgi() {
  return (
    <>
      <p class="soluk">
        Antrenman, uyku, nefes ve takviye üzerine makalelere dayanan kısa notlar. Tanı ve tedavi
        yerine geçmez.
      </p>
      <div class="kart-liste">
        {BILGI_KONULARI.map((k) => (
          <Kart key={k.id} href={adresYap('bilgi-konu', k.id)} ad={k.ad} ozet={k.ozet} />
        ))}
        <Kart
          href={adresYap('bilgi-konu', 'kaynaklar')}
          ad="Kaynaklar"
          ozet={`${KAYNAKLAR.length} makale ve ne buldukları`}
        />
      </div>
    </>
  );
}

function KaynakListesi({ idler }: { idler: readonly string[] }) {
  const liste = idler.flatMap((id) => kaynakBul(id) ?? []);
  if (liste.length === 0) return null;
  return (
    <section class="kutu">
      <h2 class="bolum-baslik">Dayandığı makaleler</h2>
      <ul class="bilgi-kaynak">
        {liste.map((k) => (
          <li key={k.id}>
            <b>{k.atif}</b>
            <span>{k.bulgu}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BilgiKonu({ id }: { id: string }) {
  if (id === 'kaynaklar') return <KaynakListesi idler={KAYNAKLAR.map((k) => k.id)} />;
  const konu = bilgiKonusu(id);
  if (!konu) return <p class="soluk">Bu konu bulunamadı.</p>;
  return (
    <>
      {konu.bolumler.map((b) => (
        <section key={b.baslik} class="kutu">
          <h2 class="bolum-baslik">{b.baslik}</h2>
          <ul class="bilgi-madde">
            {b.maddeler.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </section>
      ))}
      <KaynakListesi idler={konu.kaynaklar} />
    </>
  );
}

export const bilgiBasligi = (id: string) =>
  id === 'kaynaklar' ? 'Kaynaklar' : (bilgiKonusu(id)?.ad ?? 'Bilgi');
