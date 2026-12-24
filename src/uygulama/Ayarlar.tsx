import { version } from '../../package.json';
import { useState } from 'preact/hooks';
import { ayarOku, ayarYaz } from '../lib/ayar';
import { bosDurum } from '../lib/depo';
import { gistAyariOku } from '../lib/gist';
import { hatirlaticilar } from '../lib/hatirlatici';
import { idmanGunuMu, HAFTA } from '../lib/program';
import { programAdi } from '../lib/programlar';
import { AyarAnahtari, AyarGrubu, AyarSayfasi, AyarSecimi } from './AyarSatir';
import { kuruluMu } from './Kurulum';
import { useOnay } from './Onay';
import type { EkranOzellik } from './ortak';
import { ayarKaydet, bulut } from './otoKayit';
import { bildirimIzni, bildirimVar, cal, sesiHazirla } from './ses';
import { temaOku, temaSec } from './tema';
import { yedekYazisi } from './Yedek';

/** Sık değişen ayar burada tek dokunuştur; uzun işlerin kendi sayfası vardır. */
export default function Ayarlar({
  durum,
  bugun,
  degistir,
  silince,
}: EkranOzellik & {
  /** Bütün veriler silinirken durum dışındaki kayıtları da temizler. */
  silince: () => void;
}) {
  const [sor, onay] = useOnay();
  const [tema, setTema] = useState(temaOku);
  const [izinYok, setIzinYok] = useState(false);
  const iphone = /iPhone|iPad/.test(navigator.userAgent);
  const bildirimAciklama = iphone
    ? '“Kilitliyken de çal” da açıkken gelir'
    : 'Başka uygulamadayken haber verir';
  const ayar = ayarOku(durum);
  const yaz = (yeni: Parameters<typeof ayarYaz>[1]) => degistir(ayarYaz(durum, yeni));
  const bagli = gistAyariOku(localStorage) !== null;
  const idman = HAFTA.filter((g) => idmanGunuMu(durum.program, g)).length;
  const hatirlatici = hatirlaticilar(durum.program, durum.hatirlatici).filter((h) => h.acik).length;

  async function hepsiniSil() {
    const tamam = await sor(
      'Bütün veriler silinsin mi?',
      `Programın, antrenman kayıtların, takviyelerin ve ölçülerin bu cihazdan silinir. Saklamak istersen önce yedek al.${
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
    silince();
    if (degistir(bosDurum(), 'Bütün veriler silindi.')) location.hash = '';
  }

  return (
    <div class="ayarlar">
      {onay}
      <AyarGrubu baslik="Antrenman">
        <AyarAnahtari
          ad="Otomatik dinlenme"
          aciklama="Set bitince sayaç başlar"
          acik={ayar.otoDinlenme}
          yap={(otoDinlenme) => yaz({ otoDinlenme })}
        />
        <AyarAnahtari
          ad="Süre dolunca ses"
          aciklama={iphone ? 'iPhone sessizdeyse duyulmaz' : 'Açınca bir kez çalar'}
          acik={ayar.ses}
          yap={(ses) => {
            yaz({ ses });
            if (!ses) return;
            sesiHazirla();
            // Ses izni dokunuştan hemen sonra gelir.
            setTimeout(() => cal({ ses: true, titresim: false }), 80);
          }}
        />
        {'vibrate' in navigator && (
          <AyarAnahtari
            ad="Süre dolunca titreşim"
            acik={ayar.titresim}
            yap={(titresim) => {
              yaz({ titresim });
              if (titresim) cal({ ses: false, titresim });
            }}
          />
        )}
        <AyarAnahtari
          ad="Kilitliyken de çal"
          aciklama="Kilit ekranında geri sayar; çalan müziğini durdurabilir"
          acik={ayar.kilitli && ayar.ses}
          yap={(kilitli) => {
            sesiHazirla();
            yaz(kilitli ? { kilitli, ses: true } : { kilitli });
          }}
        />
        {bildirimVar() && (
          <AyarAnahtari
            ad="Süre dolunca bildirim"
            aciklama={izinYok ? 'İzin kapalı; telefonun ayarlarından aç' : bildirimAciklama}
            acik={ayar.bildirim && Notification.permission === 'granted'}
            yap={(bildirim) => {
              if (!bildirim) {
                yaz({ bildirim });
                return;
              }
              void bildirimIzni().then((verildi) => {
                setIzinYok(!verildi);
                if (verildi) yaz({ bildirim: true });
              });
            }}
          />
        )}
        {'wakeLock' in navigator && (
          <AyarAnahtari
            ad="Ekran açık kalsın"
            aciklama="İdman sürerken; en güvenilir yol"
            acik={ayar.ekranAcik}
            yap={(ekranAcik) => yaz({ ekranAcik })}
          />
        )}
      </AyarGrubu>
      <AyarGrubu baslik="Görünüm">
        <AyarSecimi
          ad="Tema"
          secenekler={
            [
              ['cihaz', 'Cihaz'],
              ['acik', 'Açık'],
              ['koyu', 'Koyu'],
            ] as const
          }
          secili={tema}
          sec={(t) => {
            temaSec(t);
            setTema(t);
          }}
        />
      </AyarGrubu>
      <AyarGrubu baslik="Program">
        <AyarSayfasi
          href="#programlar"
          ad="Programlarım"
          deger={idman > 0 ? programAdi(durum) : 'Boş'}
        />
        <AyarSayfasi
          href="#ayar-program"
          ad="Bütün haftayı yaz"
          deger={idman > 0 ? `${idman} idman günü` : 'Boş'}
        />
        <AyarSayfasi
          href="#ayar-hatirlatici"
          ad="Takvim hatırlatıcısı"
          deger={hatirlatici > 0 ? `${hatirlatici} saat` : 'Yok'}
        />
      </AyarGrubu>
      <AyarGrubu baslik="Verilerin">
        <AyarSayfasi href="#ayar-yedek" ad="Yedek" deger={yedekYazisi(bugun)} />
        <AyarSayfasi
          href="#ayar-bulut"
          ad="Otomatik bulut kaydı"
          deger={bagli ? 'Açık' : 'Kapalı'}
        />
        <button type="button" class="modul-satir sil-satir" onClick={() => void hepsiniSil()}>
          <span>
            <b>Bütün verileri sil</b>
          </span>
        </button>
      </AyarGrubu>
      <AyarGrubu baslik="Uygulama">
        {!kuruluMu() && <AyarSayfasi href="#ayar-kurulum" ad="Ana ekrana ekle" />}
        <div class="modul-satir">
          <span>
            <b>Sürüm</b>
          </span>
          <small class="ayar-deger">{version}</small>
        </div>
      </AyarGrubu>
    </div>
  );
}
