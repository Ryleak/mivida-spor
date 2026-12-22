import { hareketAdlari } from '../lib/gelisim';
import { sifirla } from '../lib/kronometre';
import { bosMu, ornekDurum, ornekOnerilir } from '../lib/ornek';
import '../stil/mutfak.css';
import '../stil/program.css';
import '../stil/modul.css';
import '../stil/studyo.css';
import '../stil/bilgi.css';
import { AntrenmanGecmisi, AntrenmanGunu, HareketGecmisi } from './Antrenmanlar';
import Ayarlar from './Ayarlar';
import Bilgi, { BilgiKonu, bilgiBasligi } from './Bilgi';
import { BulutUyarisi } from './Bulut';
import Gelisim from './Gelisim';
import HareketStudyosu from './HareketStudyosu';
import Hatirlaticilar from './Hatirlaticilar';
import Kabuk, { type Sekme } from './Kabuk';
import Karsilama from './Karsilama';
import KurtarmaUyarisi from './KurtarmaUyarisi';
import Nefes from './Nefes';
import OrnekUyarisi from './OrnekUyarisi';
import ProgramAyari from './ProgramAyari';
import DinlenmeSayaci, { useKronometre } from './Sayac';
import Spor from './Spor';
import Takviye from './Takviye';
import { useAdres } from './useAdres';
import { useDurum } from './useDurum';
import YedekKarti from './YedekKarti';

const SEKMELER: readonly Sekme[] = [
  { id: 'spor', ad: 'Spor', ikon: 'M7 12h10M4 9v6M7 7v10M17 7v10M20 9v6' },
  {
    id: 'takviye',
    ad: 'Takviye',
    ikon: 'M4.5 19.5a5 5 0 0 1 0-7l8-8a5 5 0 0 1 7 7l-8 8a5 5 0 0 1-7 0zM8.5 8.5l7 7',
  },
  {
    id: 'studyo',
    ad: 'Stüdyo',
    ikon: 'M12 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4 9h16M12 9v6M12 15l-4 7M12 15l4 7',
  },
  { id: 'gelisim', ad: 'Gelişim', ikon: 'M4 19h16M7 15l4-4 3 3 5-6' },
  {
    id: 'bilgi',
    ad: 'Bilgi',
    ikon: 'M12 7v14M3 18V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2 2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v13h-7a2 2 0 0 0-2 2 2 2 0 0 0-2-2z',
  },
];

/** `ust` olan alt sayfadır; geri bağlantısı oraya döner. */
const EKRANLAR = {
  spor: { ad: 'Spor' },
  takviye: { ad: 'Takviye' },
  /** Detay: hareket kimliği; hareketten açılınca Spor'a döner. */
  studyo: { ad: 'Hareket stüdyosu' },
  gelisim: { ad: 'Gelişim' },
  bilgi: { ad: 'Bilgi' },
  nefes: { ad: 'Nefes & Diyafram', ust: 'spor' },
  antrenmanlar: { ad: 'Geçmiş antrenmanlar', ust: 'spor' },
  /** Bir günün antrenmanı; detay: "2026-12-15". */
  'antrenman-gun': { ad: 'Antrenman', ust: 'antrenmanlar' },
  /** Tek hareketin geçmişi; detay: hareket anahtarı. */
  'hareket-gecmis': { ad: 'Hareket geçmişi', ust: 'spor' },
  /** Bilgi konusu; detay: konu kimliği. */
  'bilgi-konu': { ad: 'Bilgi', ust: 'bilgi' },
  ayarlar: { ad: 'Ayarlar', ust: 'spor' },
} as const satisfies Record<string, { ad: string; ust?: string }>;
type Ekran = keyof typeof EKRANLAR;

const gunAdi = (tarih: string) =>
  new Date(`${tarih}T00:00:00`).toLocaleDateString('tr', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

export default function Uygulama() {
  const { ekran, detay } = useAdres(EKRANLAR, 'spor');
  const { durum, bugun, degistir, bildirim } = useDurum();
  const [, saatYaz] = useKronometre(bugun);
  const ortak = { durum, bugun, degistir };
  const saatiSifirla = () => saatYaz(() => sifirla(bugun));

  const bilgi: { ad: string; ust?: Ekran } = EKRANLAR[ekran];
  const ust = ekran === 'studyo' && detay ? 'spor' : bilgi.ust;
  const baslik =
    (ekran === 'antrenman-gun'
      ? durum.gunluk?.[detay] && gunAdi(detay)
      : ekran === 'hareket-gecmis'
        ? hareketAdlari(durum).get(detay)
        : ekran === 'bilgi-konu'
          ? bilgiBasligi(detay)
          : '') || bilgi.ad;
  const sekme = ekran === 'antrenman-gun' ? 'spor' : (bilgi.ust ?? ekran);

  return (
    <Kabuk
      sekmeler={SEKMELER}
      aktif={sekme}
      baslik={baslik}
      ustYazi={ekran === 'spor' ? gunAdi(bugun) : undefined}
      geri={ust && { href: `#${ust}`, ad: EKRANLAR[ust].ad }}
      bildirim={bildirim}
      geriAl={degistir}
      cubukUstu={<DinlenmeSayaci bugun={bugun} />}
    >
      {ekran === 'spor' && (
        <>
          <KurtarmaUyarisi bugun={bugun} />
          <BulutUyarisi {...ortak} />
          <OrnekUyarisi {...ortak} temizlenince={saatiSifirla} />
          {bosMu(durum) && (
            <Karsilama
              tanitim="Programını yaz ya da hazır birini seç; setini işaretle, ağırlığını ve ilerlemeni gör."
              ornek={
                ornekOnerilir(durum)
                  ? () => degistir({ ...durum, ...ornekDurum() }, 'Örnek veri yüklendi.')
                  : undefined
              }
            />
          )}
          <Spor {...ortak} />
          {!durum.ornek && <YedekKarti gunler={Object.keys(durum.gunluk ?? {})} bugun={bugun} />}
        </>
      )}
      {ekran === 'takviye' && <Takviye {...ortak} />}
      {ekran === 'studyo' && <HareketStudyosu key={detay} ilkId={detay} />}
      {ekran === 'gelisim' && <Gelisim {...ortak} />}
      {ekran === 'bilgi' && <Bilgi />}
      {ekran === 'nefes' && <Nefes />}
      {ekran === 'antrenmanlar' && <AntrenmanGecmisi durum={durum} />}
      {ekran === 'antrenman-gun' && <AntrenmanGunu durum={durum} tarih={detay} />}
      {ekran === 'hareket-gecmis' && (
        <HareketGecmisi durum={durum} anahtar={detay} ad={baslik} bugun={bugun} />
      )}
      {ekran === 'bilgi-konu' && <BilgiKonu id={detay} />}
      {ekran === 'ayarlar' && (
        <Ayarlar
          {...ortak}
          ust={<ProgramAyari {...ortak} aciklama="Antrenman ve takviyeni tek seferde yapıştır." />}
          silinecekler="Programın, antrenman kayıtların, takviyelerin ve ölçülerin"
          silince={saatiSifirla}
        >
          <Hatirlaticilar {...ortak} />
        </Ayarlar>
      )}
    </Kabuk>
  );
}
