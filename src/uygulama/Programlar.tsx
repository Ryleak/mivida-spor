import { useState } from 'preact/hooks';
import { HAZIR_SPOR_SABLONLARI } from '../lib/hareketler';
import { idmanSayisi, programAdi, programaGec, programSil } from '../lib/programlar';
import { GUN_KISA, HAFTA, sporOku } from '../lib/program';
import type { EkranOzellik } from './ortak';
import { geriDon } from './useAdres';

const haftaYaz = (spor: Record<string, string>) =>
  HAFTA.flatMap((g) => {
    const a = sporOku(spor[g] ?? '');
    return a.hareketler.length > 0 ? [`${GUN_KISA[g] ?? ''}: ${a.ad || 'Antrenman'}`] : [];
  }).join(' · ');

/** Kullanılan, kenarda duran ve hazır programlar; geçince eskisi kenara konur. */
export default function Programlar({ durum, bugun, degistir }: EkranOzellik) {
  const spor = durum.program?.spor ?? {};
  const dolu = Object.values(spor).some(Boolean);
  const [ad, setAd] = useState(() => programAdi(durum));
  const gec = (yeni: Parameters<typeof programaGec>[1], bilgi: string) => {
    if (!degistir(programaGec(durum, yeni, bugun), bilgi)) return;
    if (!geriDon()) location.hash = '#spor';
  };
  const kenar = durum.programlar ?? [];
  return (
    <>
      {dolu && (
        <section class="kutu">
          <h2>Şu anki programın</h2>
          <label class="alan">
            Adı
            <input
              type="text"
              name="search-program-adi"
              autocomplete="off"
              enterkeyhint="done"
              maxLength={60}
              value={ad}
              onInput={(e) => setAd(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              onChange={() => {
                const temiz = ad.trim();
                if (temiz) degistir({ ...durum, programAdi: temiz }, 'Programın adı değişti.');
                else setAd(programAdi(durum));
              }}
            />
          </label>
          <p class="soluk">{haftaYaz(spor)}</p>
        </section>
      )}
      {dolu && (
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => gec({ ad: 'Yeni program', spor: {} }, 'Boş program açıldı.')}
        >
          Yeni boş program
        </button>
      )}
      {kenar.length > 0 && <h2>Kenarda duranlar</h2>}
      {kenar.map((p) => (
        <section key={p.id} class="kutu">
          <h2>{p.ad}</h2>
          <p class="soluk">{haftaYaz(p.spor)}</p>
          <div class="ikili">
            <button
              type="button"
              class="dugme"
              aria-label={`${p.ad} programına geç`}
              onClick={() => gec(p, `${p.ad} programına geçildi.`)}
            >
              Buna geç
            </button>
            <button
              type="button"
              class="dugme ikincil"
              aria-label={`${p.ad} programını sil`}
              onClick={() => degistir(programSil(durum, p.id), `${p.ad} silindi.`)}
            >
              Sil
            </button>
          </div>
        </section>
      ))}
      <h2>Hazır programlar</h2>
      {dolu && (
        <p class="soluk">Birine geçince şimdiki programın kenarda durur, geçmişin aynı kalır.</p>
      )}
      {HAZIR_SPOR_SABLONLARI.map((s) => (
        <section key={s.id} class="kutu">
          <h2>{s.ad}</h2>
          <p>
            Haftada {idmanSayisi(s.spor)} gün. {s.ozet}
          </p>
          <p class="soluk">{s.sureNotu}</p>
          <button
            type="button"
            class="dugme"
            aria-label={`${s.ad} programını uygula`}
            onClick={() => gec({ ad: s.ad, spor: s.spor }, `${s.ad} uygulandı.`)}
          >
            Bu programı uygula
          </button>
        </section>
      ))}
    </>
  );
}
