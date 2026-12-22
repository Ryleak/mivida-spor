import { useState } from 'preact/hooks';
import {
  GUNLER,
  GUN_KISA,
  HAFTA,
  programMetni,
  programYapistir,
  sporOku,
  takviyeOku,
  yukariAl,
} from '../lib/program';
import { programiYaz } from '../lib/antrenman';
import type { EkranOzellik } from './ortak';
import SayfaIci from './SayfaIci';

const ORNEK = {
  spor: 'Bacak:\nLeg extension 3x12 60 sn 30 kg\nPlank 60 sn + Crunch 15 tekrar 2 tur\nTempolu yürüyüş 45 dk',
  takviye: 'Sabah: D3 2 kapsül, omega-3\nAkşam: glutamin 10 g\nYatmadan önce: magnezyum 1 tablet',
};
const YARDIM = {
  spor: 'Her satıra bir hareket. Süperset için araya + koy.',
  takviye: 'Önce zaman, iki nokta, sonra takviyeler. Miktarı yanına yaz: 2 kapsül, 10 g, 5 ml.',
};
/**
 * iPhone "Kişiyi Otomatik Doldur" önermesin: Safari autocomplete="off"u yok sayar,
 * adında "search" geçen alanı doldurmaz. Program metninde otomatik düzeltme de istenmez.
 */
const YAZI_ALANI = {
  name: 'search-program',
  autocomplete: 'off' as const,
  // Preact "off" yazısını özelliğe true diye geçirir; öznitelik doğrudan yazılır.
  ref: (t: HTMLTextAreaElement | null) => t?.setAttribute('autocorrect', 'off'),
  autocapitalize: 'sentences' as const,
  spellcheck: false,
};
const BIRAK = 'Değişiklik kaydedilmedi. Yine de kapatılsın mı?';

export default function ProgramDuzenle({
  tur,
  gun,
  durum,
  bugun,
  degistir,
  kapat,
}: EkranOzellik & { tur: 'spor' | 'takviye'; gun: number; kapat: () => void }) {
  const p = durum.program ?? {};
  const ilk = (tur === 'takviye' ? p.takviye : p[tur]?.[gun]) ?? '';
  const [metin, setMetin] = useState(ilk);
  const [gunler, setGunler] = useState<number[]>([gun]);

  const degisti = metin !== ilk || gunler.length > 1;
  const kaydet = () => {
    const temiz = metin.trim();
    const yeni = { ...p };
    if (tur === 'takviye') yeni.takviye = temiz;
    else for (const g of gunler) yeni[tur] = { ...yeni[tur], [g]: temiz };
    if (degistir(programiYaz(durum, yeni, bugun), 'Program kaydedildi.')) kapat();
  };

  return (
    <SayfaIci
      baslik={tur === 'takviye' ? 'Takviye programı' : `${GUNLER[gun] ?? ''} programı`}
      kapat={kapat}
      birakma={degisti ? BIRAK : undefined}
    >
      <label class="alan">
        {YARDIM[tur]}
        <textarea
          rows={8}
          value={metin}
          placeholder={ORNEK[tur]}
          {...YAZI_ALANI}
          onInput={(e) => setMetin(e.currentTarget.value)}
        />
      </label>
      {tur === 'spor' && <SporOnizleme metin={metin} yaz={setMetin} />}
      {tur === 'takviye' && (
        <ul class="onizle">
          {takviyeOku(metin).map((z) => (
            <li key={z.ad}>
              <b>{z.ad}</b> {z.icerik.join(', ')}
            </li>
          ))}
        </ul>
      )}
      {tur !== 'takviye' && (
        <div>
          <p class="soluk">Bu günlere de aynısını yaz:</p>
          <div class="gunler">
            {HAFTA.map((g) => (
              <button
                key={g}
                type="button"
                disabled={g === gun}
                aria-pressed={gunler.includes(g)}
                onClick={() =>
                  setGunler(gunler.includes(g) ? gunler.filter((x) => x !== g) : [...gunler, g])
                }
              >
                {GUN_KISA[g]}
              </button>
            ))}
          </div>
        </div>
      )}
      <button type="button" class="dugme" onClick={kaydet}>
        {gunler.length > 1 ? `${gunler.length} güne kaydet` : 'Kaydet'}
      </button>
    </SayfaIci>
  );
}

function SporOnizleme({ metin, yaz }: { metin: string; yaz: (m: string) => void }) {
  return (
    <ul class="onizle">
      {sporOku(metin).hareketler.map((h, i) => (
        <li key={h.anahtar} class="sira">
          <span>
            <b>{h.adlar.map((x) => x.ad).join(' + ')}</b> {h.set > 1 ? `${h.set} set, ` : ''}
            {h.adlar
              .map((x) => x.hedef)
              .filter(Boolean)
              .join(' + ')}
            {h.dinlenme > 0 ? `, ${h.dinlenme} sn ara` : ''}
            {h.kg === null ? '' : `, ${h.kg.toLocaleString('tr')} kg`}
          </span>
          {i > 0 && (
            <button
              type="button"
              class="kucuk-dugme"
              aria-label={`${h.adlar[0]?.ad ?? ''} yukarı`}
              onClick={() => yaz(yukariAl(metin, i))}
            >
              ↑
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Bütün haftayı tek seferde yapıştırma. */
export function ProgramYapistir({
  durum,
  bugun,
  degistir,
  kapat,
}: EkranOzellik & { kapat: () => void }) {
  const [ilk] = useState(() => programMetni(durum.program ?? {}));
  const [metin, setMetin] = useState(ilk);
  const s = programYapistir(metin, durum.program ?? {});
  return (
    <SayfaIci baslik="Programı yapıştır" kapat={kapat} birakma={metin !== ilk ? BIRAK : undefined}>
      <label class="alan">
        Bölümleri # ile başlat. Yalnız yazdığın günler değişir.
        <textarea
          rows={12}
          value={metin}
          placeholder={'# Spor salı, cuma\nBacak:\nLunge 3x10\n\n# Takviye\nSabah: D3'}
          {...YAZI_ALANI}
          onInput={(e) => setMetin(e.currentTarget.value)}
        />
      </label>
      {s.sorun && <p class="kotu">{s.sorun}</p>}
      <ul class="onizle">
        {s.ozet.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ul>
      <button
        type="button"
        class="dugme"
        disabled={s.ozet.length === 0}
        onClick={() => {
          if (degistir(programiYaz(durum, s.program, bugun), 'Program kaydedildi.')) kapat();
        }}
      >
        Kaydet
      </button>
    </SayfaIci>
  );
}
