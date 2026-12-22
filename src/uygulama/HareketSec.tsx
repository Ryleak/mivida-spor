import { useState } from 'preact/hooks';
import type { Durum } from '../lib/depo';
import { onerilenHareketler } from '../lib/kaslar';
import { listedeMi, sporOku, type Hareket } from '../lib/program';
import Pencere from './Pencere';

/** Yalnız bugün için hareket değiştirme ya da ekleme; dokunulan öneri hemen uygulanır. */
export default function HareketSec({
  durum,
  bugun,
  metin,
  yerine,
  uye,
  uyeSec,
  sec,
  kapat,
}: {
  durum: Durum;
  bugun: string;
  /** Bugünün listesi; aynı hareket iki kez girmesin. */
  metin: string;
  /** Değişecek hareket; null ise yeni hareket eklenir. */
  yerine: Hareket | null;
  uye: number;
  uyeSec: (uye: number) => void;
  sec: (yazi: string) => void;
  kapat: () => void;
}) {
  const [yazi, setYazi] = useState('');
  const eski = yerine?.adlar[uye]?.ad ?? null;
  const oneriler = onerilenHareketler(durum, bugun, eski, yazi).filter((x) => !listedeMi(metin, x));
  const temiz = yazi.trim();
  const anlasildi = sporOku(temiz.replace(/[:+]/g, ' ')).hareketler.length > 0;
  const var_ = anlasildi && listedeMi(metin, temiz);
  return (
    <Pencere
      baslik={eski === null ? 'Bugüne hareket ekle' : 'Bugünlük değiştir'}
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={!anlasildi || var_}
          onClick={() => sec(temiz)}
        >
          Yazdığımı kullan
        </button>
      }
    >
      {yerine && yerine.adlar.length > 1 && (
        <div class="cipler" role="group" aria-label="Süpersetin hangi hareketi">
          {yerine.adlar.map((x, i) => (
            <button
              key={x.ad}
              type="button"
              class="cip"
              aria-pressed={i === uye}
              onClick={() => uyeSec(i)}
            >
              {x.ad}
            </button>
          ))}
        </div>
      )}
      <p class="soluk">
        {eski === null
          ? 'Yalnız bugünün listesine girer. Set yazmazsan 3x8-12 sayılır.'
          : `${eski} yerine, yalnız bugün. Set ve tekrar aynı kalır.`}
      </p>
      <label class="alan">
        Hareket ara ya da yaz
        <input
          type="text"
          name="search-hareket"
          autocomplete="off"
          enterkeyhint="done"
          maxLength={80}
          value={yazi}
          placeholder={eski === null ? 'Cable Curl 3x10' : 'Cable Curl'}
          onInput={(e) => setYazi(e.currentTarget.value)}
        />
      </label>
      {var_ && <p class="kotu">Bu hareket bugünün listesinde var. Fazlası için “+ Set”e dokun.</p>}
      {oneriler.length > 0 && (
        <div class="sablon-liste" role="group" aria-label="Öneriler">
          {oneriler.map((x) => (
            <button key={x} type="button" class="gun-tasi" onClick={() => sec(x)}>
              <b>{x}</b>
            </button>
          ))}
        </div>
      )}
    </Pencere>
  );
}
