import { acKapa, hatirlaticilar, hatirlaticiTakvimi, saatYaz } from '../lib/hatirlatici';
import { GUN_KISA, HAFTA } from '../lib/program';
import { UYGULAMA } from '../lib/kimlik';
import { indir } from './indir';
import type { EkranOzellik } from './ortak';

const gunYazisi = (gunler: number[]) =>
  gunler.length === 7
    ? 'Her gün'
    : HAFTA.filter((g) => gunler.includes(g))
        .map((g) => GUN_KISA[g])
        .join(', ');

/** Takviye ve antrenman saatleri; telefonun takvimine haftalık tekrarlayan hatırlatıcı olarak gider. */
export default function Hatirlaticilar({ durum, degistir, bugun }: EkranOzellik) {
  const ayar = durum.hatirlatici;
  const liste = hatirlaticilar(durum.program, ayar);
  const takvim = hatirlaticiTakvimi(liste, bugun);
  if (liste.length === 0)
    return (
      <p class="soluk">
        Önce antrenman ya da takviye programını yaz; saatleri burada seçip takvimine eklersin.
      </p>
    );
  return (
    <section class="kutu hatirlatici">
      <p class="soluk">
        Saatleri seç. Takvimine eklersen takvim tam vaktinde kilit ekranına bildirim gönderir ve her
        hafta kendiliğinden tekrarlar.
      </p>
      <ul class="hatirlatici-liste">
        {liste.map((h) => (
          <li key={h.anahtar}>
            <label class="hatirlatici-ad">
              <input
                type="checkbox"
                checked={h.acik}
                onChange={(e) =>
                  degistir({
                    ...durum,
                    hatirlatici: acKapa(ayar, h.anahtar, e.currentTarget.checked),
                  })
                }
              />
              <span>
                <b>{h.baslik}</b>
                <small>{gunYazisi(h.gunler)}</small>
              </span>
            </label>
            <input
              type="time"
              aria-label={`${h.baslik} saati`}
              value={h.saat}
              step={300}
              disabled={!h.acik}
              onChange={(e) => {
                const v = e.currentTarget.value;
                if (/^\d\d:\d\d$/.test(v))
                  degistir({ ...durum, hatirlatici: saatYaz(ayar, h.anahtar, v) });
              }}
            />
          </li>
        ))}
      </ul>
      <button
        type="button"
        class="dugme"
        disabled={!takvim}
        onClick={() => takvim && indir(takvim, `${UYGULAMA.id}-hatirlatici.ics`, 'text/calendar')}
      >
        Takvime ekle
      </button>
      <p class="soluk">
        Saat değiştirirsen takvimdeki eski hatırlatıcıları sil, sonra yeniden ekle; yoksa ikisi de
        çalar.
      </p>
    </section>
  );
}
