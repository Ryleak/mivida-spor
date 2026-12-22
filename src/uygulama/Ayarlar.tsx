import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { bosDurum, disaAktar, iceAktar } from '../lib/depo';
import { gistAyariOku } from '../lib/gist';
import { UYGULAMA } from '../lib/kimlik';
import { safariSekmesi, yedekAlindi } from '../lib/yedekHatirlat';
import Bulut from './Bulut';
import type { EkranOzellik } from './ortak';
import { indir } from './indir';
import { useOnay } from './Onay';
import { ayarKaydet, bulut } from './otoKayit';

type Tema = 'acik' | 'koyu';

/** Telefonda paylaşım penceresi ("Dosyalara Kaydet"), bilgisayarda indirme. */
async function yedekVer(icerik: string, ad: string) {
  const dosya = new File([icerik], ad, { type: 'application/json' });
  if (
    matchMedia('(pointer: coarse)').matches &&
    'canShare' in navigator &&
    navigator.canShare({ files: [dosya] })
  ) {
    try {
      await navigator.share({ files: [dosya] });
      return true;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false;
    }
  }
  indir(icerik, ad, 'application/json');
  return true;
}

/** Tema, yedek, bulut ve silme; uygulamaya özel bölümler araya girer. */
export default function Ayarlar({
  ust,
  silinecekler,
  silince,
  children,
  ...p
}: EkranOzellik & {
  /** En üstteki bölümler. */
  ust?: ComponentChildren;
  /** Silme sorusunda sayılanlar: "Programın, kayıtların". */
  silinecekler: string;
  /** Bütün veriler silinirken durum dışındaki kayıtları da temizler. */
  silince?: () => void;
  children?: ComponentChildren;
}) {
  const { durum, bugun, degistir } = p;
  const [sor, onay] = useOnay();
  const [tema, setTema] = useState(document.documentElement.dataset['tema'] as Tema);
  const [mesaj, setMesaj] = useState<{ metin: string; hata: boolean } | null>(null);

  function temaSec(yeni: Tema) {
    document.documentElement.dataset['tema'] = yeni;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', getComputedStyle(document.body).getPropertyValue('--bg').trim());
    localStorage.setItem(`${UYGULAMA.id}:tema`, yeni);
    setTema(yeni);
  }

  async function yedektenAl(girdi: HTMLInputElement) {
    const dosya = girdi.files?.[0];
    if (!dosya) return;
    try {
      const yeni = iceAktar(await dosya.text());
      if (
        await sor(
          'Yedekten yüklensin mi?',
          'Bu cihazdaki veriler yedektekiyle değiştirilecek.',
          'Yükle',
        )
      ) {
        if (degistir(yeni)) setMesaj({ metin: 'Yedek geri yüklendi.', hata: false });
      }
    } catch (e) {
      setMesaj({ metin: e instanceof Error ? e.message : 'Dosya okunamadı.', hata: true });
    }
    girdi.value = '';
  }

  async function hepsiniSil() {
    const bagli = gistAyariOku(localStorage) !== null;
    const tamam = await sor(
      'Bütün veriler silinsin mi?',
      `${silinecekler} bu cihazdan silinir. Saklamak istersen önce yedek al.${
        bagli ? ' Buluttaki kayıt kalır, bağlantısı kesilir.' : ''
      }`,
      'Sil',
    );
    if (!tamam) return;
    // Boş veri buluttaki kaydın üzerine yazılmasın; süren kayıt bitmeden bağlantı kesilmez.
    if (bagli) {
      await bulut.simdiGonder();
      ayarKaydet(null);
      bulut.sifirla();
    }
    silince?.();
    if (degistir(bosDurum(), 'Bütün veriler silindi.')) location.hash = '';
  }

  return (
    <>
      {onay}
      {ust}
      <section class="kutu">
        <h2>Tema</h2>
        <div class="ikili">
          {(['acik', 'koyu'] as const).map((t) => (
            <button
              key={t}
              type="button"
              class={`dugme ${t === tema ? '' : 'ikincil'}`}
              aria-pressed={t === tema}
              onClick={() => temaSec(t)}
            >
              {t === 'acik' ? 'Açık' : 'Koyu'}
            </button>
          ))}
        </div>
      </section>
      <section class="kutu">
        <h2>Yedek</h2>
        <p class="soluk">
          Verilerin yalnız bu cihazda durur. Yedeği dosya olarak sakla. Eski Mivida’dan aldığın
          yedeği de yükleyebilirsin; yalnız bu uygulamanın kısmı alınır.
        </p>
        <div class="ikili">
          <button
            type="button"
            class="dugme"
            onClick={() =>
              void yedekVer(disaAktar(durum), `${UYGULAMA.id}-yedek-${bugun}.json`).then((t) => {
                if (!t) return;
                yedekAlindi(bugun);
                setMesaj({ metin: 'Yedek hazırlandı.', hata: false });
              })
            }
          >
            Yedek al
          </button>
          <label class="dugme ikincil">
            Yedekten yükle
            <input
              class="gizli"
              type="file"
              accept="application/json"
              onChange={(e) => void yedektenAl(e.currentTarget)}
            />
          </label>
        </div>
        {safariSekmesi() && (
          <p class="soluk">
            iPhone’da Safari, uzun süre girmezsen verini silebilir. Önlemek için yedek al, Safari’de
            Paylaş’a dokunup “Ana Ekrana Ekle”yi seç. Ana ekrandaki uygulama boş açılır; orada
            “Yedekten yükle” ile verini geri getir.
          </p>
        )}
        {mesaj && (
          <p role="status" class={mesaj.hata ? 'kotu' : ''}>
            {mesaj.metin}
          </p>
        )}
      </section>
      <Bulut {...p} />
      {children}
      <section class="kutu">
        <h2>Verileri sil</h2>
        <p class="soluk">Baştan başlamak ya da bu cihazı bırakmak için.</p>
        <button type="button" class="dugme ikincil" onClick={() => void hepsiniSil()}>
          Bütün verileri sil
        </button>
      </section>
    </>
  );
}
