import { useEffect, useState } from 'preact/hooks';
import { disaAktar, iceAktar } from '../lib/depo';
import { buluttanOku, BulutYeniHatasi, gistAyariOku, bulutaYaz, surumuUnut } from '../lib/gist';
import { UYGULAMA } from '../lib/kimlik';
import type { BulutHali } from '../lib/otoBulut';
import { yedekAlindi } from '../lib/yedekHatirlat';
import { ayarKaydet, bulut } from './otoKayit';
import { useOnay } from './Onay';
import type { EkranOzellik } from './ortak';

type Sor = ReturnType<typeof useOnay>[0];

const buluttanSor = (sor: Sor) =>
  sor('Buluttan alınsın mı?', 'Bu cihazdaki veriler buluttakiyle değiştirilecek.', 'Al');
const bulutaSor = (sor: Sor) =>
  sor('Buluta yazılsın mı?', 'Buluttaki kaydın üzerine bu cihazdaki yazılacak.', 'Yaz');

const saatYaz = (ms: number) =>
  new Date(ms).toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' });

function halYazisi(h: BulutHali): string {
  switch (h.tur) {
    case 'kapali':
      return '';
    case 'bekliyor':
    case 'kaydediyor':
      return 'Kaydediliyor…';
    case 'tamam':
      return h.zaman
        ? `Buluta kaydedildi, ${saatYaz(h.zaman)}.`
        : 'Değişiklikler buluta kaydedilir.';
    case 'hata':
      return h.mesaj;
    case 'cakisma':
      return 'Bulutta bu cihazdakinden farklı bir kayıt var. Hangisi kalsın?';
  }
}

async function buluttanAl(
  sor: Sor,
  degistir: EkranOzellik['degistir'],
  setCalisiyor: (b: boolean) => void,
  setHata: (h: string | null) => void,
) {
  const a = gistAyariOku(localStorage);
  if (!a) return;
  setCalisiyor(true);
  setHata(null);
  try {
    const s = await buluttanOku(a);
    const yeni = iceAktar(s.icerik);
    if (await buluttanSor(sor)) {
      ayarKaydet(s.ayar);
      bulut.sifirla();
      if (degistir(yeni, 'Buluttaki kayıt yüklendi.')) bulut.sifirla();
      // Cihaza yazılamadıysa eldeki eski veri buluttakini habersiz ezmesin.
      else ayarKaydet(surumuUnut(s.ayar));
    }
  } catch (e) {
    setHata(e instanceof Error ? e.message : 'Buluttan alınamadı.');
  }
  setCalisiyor(false);
}

/** Bulutta seçim bekleyen ya da kaydedilemeyen bir şey varsa ilk ekranda sorar. */
export function BulutUyarisi({ durum, degistir }: EkranOzellik) {
  const [hal, setHal] = useState(bulut.hal);
  const [sor, onay] = useOnay();
  const ustuneYaz = async () => {
    if (await bulutaSor(sor)) await bulut.simdiGonder(disaAktar(durum), true);
  };
  const [calisiyor, setCalisiyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  useEffect(() => bulut.abone(setHal) as () => void, []);
  if (hal.tur !== 'cakisma' && hal.tur !== 'hata') return null;
  return (
    <section class="kutu" role="status">
      {onay}
      <h2>{hal.tur === 'cakisma' ? 'Bulutta farklı bir kayıt var' : 'Buluta kaydedilemedi'}</h2>
      <p class="soluk">
        {hal.tur === 'cakisma'
          ? 'Başka bir cihazdan kaydedilmiş ya da bu cihazdaki kayıt eksilmiş olabilir. Hangisi kalsın? Seçmediğinin üzerine yazılır. Uygulama beklenmedik şekilde boşsa “Buluttaki”ni seç.'
          : `${hal.mesaj} Verin bu cihazda duruyor.`}
      </p>
      {hata && <p class="kotu">{hata}</p>}
      {hal.tur === 'cakisma' ? (
        <div class="ikili">
          <button
            type="button"
            class="dugme"
            disabled={calisiyor}
            onClick={() => void buluttanAl(sor, degistir, setCalisiyor, setHata)}
          >
            Buluttaki
          </button>
          <button
            type="button"
            class="dugme ikincil"
            disabled={calisiyor}
            onClick={() => void ustuneYaz()}
          >
            Bu cihazdaki
          </button>
        </div>
      ) : (
        <button
          type="button"
          class="dugme"
          onClick={() => void bulut.simdiGonder(disaAktar(durum))}
        >
          Yeniden dene
        </button>
      )}
    </section>
  );
}

export default function Bulut({ durum, bugun, degistir }: EkranOzellik) {
  const [bagli, setBagli] = useState(() => gistAyariOku(localStorage) !== null);
  const [hal, setHal] = useState(bulut.hal);
  const [sor, onay] = useOnay();
  const ustuneYaz = async () => {
    if (await bulutaSor(sor)) await bulut.simdiGonder(disaAktar(durum), true);
  };
  const [anahtar, setAnahtar] = useState('');
  const [calisiyor, setCalisiyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  useEffect(() => bulut.abone(setHal) as () => void, []);

  /** Bağlanınca bulutta yedek varsa sorulur; yoksa bu cihazdaki hemen kaydedilir. */
  async function baglan() {
    const a = { anahtar: anahtar.trim() };
    setCalisiyor(true);
    setHata(null);
    try {
      ayarKaydet(await bulutaYaz(a, disaAktar(durum)));
      yedekAlindi(bugun);
      setAnahtar('');
      setBagli(true);
      bulut.sifirla();
    } catch (e) {
      if (e instanceof BulutYeniHatasi) {
        ayarKaydet(a);
        setAnahtar('');
        setBagli(true);
        bulut.sifirla();
        await bulut.simdiGonder(disaAktar(durum));
      } else setHata(e instanceof Error ? e.message : 'Bağlanılamadı.');
    }
    setCalisiyor(false);
  }

  return (
    <section class="kutu">
      {onay}
      <h2>Buluta otomatik kayıt</h2>
      {!bagli ? (
        <>
          <p class="soluk">
            Her değişiklik kendi GitHub hesabındaki gizli bir Gist’e kendiliğinden kaydedilir; başka
            telefonda aynı anahtarla girince verin gelir. Gist bağlantısını bilen biri içeriği
            görebilir, bağlantıyı paylaşma.
          </p>
          <a
            href={`https://github.com/settings/tokens/new?scopes=gist&description=${UYGULAMA.id}`}
            target="_blank"
            rel="noopener noreferrer"
            class="baglanti"
          >
            GitHub’da anahtar oluştur
          </a>
          <p class="soluk">
            Açılan sayfada yalnız “gist” işaretli olsun, en altta “Generate token” de ve çıkan
            anahtarı buraya yapıştır. Anahtarı kimseyle paylaşma.
          </p>
          <label class="alan">
            GitHub anahtarı
            <input
              type="password"
              name="search-anahtar"
              autocomplete="off"
              value={anahtar}
              onInput={(e) => setAnahtar(e.currentTarget.value)}
            />
          </label>
          <button
            type="button"
            class="dugme"
            disabled={calisiyor || anahtar.trim() === ''}
            onClick={() => void baglan()}
          >
            Bağlan
          </button>
        </>
      ) : (
        <>
          <p role="status" class={hal.tur === 'hata' ? 'kotu' : 'soluk'}>
            {halYazisi(hal)}
          </p>
          {hal.tur === 'cakisma' ? (
            <div class="ikili">
              <button
                type="button"
                class="dugme"
                disabled={calisiyor}
                onClick={() => void buluttanAl(sor, degistir, setCalisiyor, setHata)}
              >
                Buluttaki
              </button>
              <button
                type="button"
                class="dugme ikincil"
                disabled={calisiyor}
                onClick={() => void ustuneYaz()}
              >
                Bu cihazdaki
              </button>
            </div>
          ) : (
            <div class="ikili">
              <button
                type="button"
                class="dugme ikincil"
                disabled={calisiyor || hal.tur === 'kaydediyor'}
                onClick={() => void bulut.simdiGonder(disaAktar(durum))}
              >
                Şimdi kaydet
              </button>
              <button
                type="button"
                class="dugme ikincil"
                disabled={calisiyor}
                onClick={() => void buluttanAl(sor, degistir, setCalisiyor, setHata)}
              >
                Buluttan al
              </button>
            </div>
          )}
          <button
            type="button"
            class="kucuk-dugme"
            onClick={() => {
              ayarKaydet(null);
              setBagli(false);
              bulut.sifirla();
            }}
          >
            Bağlantıyı kaldır
          </button>
        </>
      )}
      {calisiyor && <p role="status">Çalışıyor…</p>}
      {hata && (
        <p role="status" class="kotu">
          {hata}
        </p>
      )}
    </section>
  );
}
