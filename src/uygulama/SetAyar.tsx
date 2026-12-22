import type { YapilanSet } from '../lib/antrenman';

const yaz = (n: number) => String(n).replace('.', ',');

/** Dokunulan setin ayarı ekranın altında kaldıysa görünecek kadar kaydırır. */
export function ayariGoster(dugme: Element): void {
  const kart = dugme.closest('.hareket');
  // Ayar satırı dokunuştan sonraki çizimde açılır.
  setTimeout(() => {
    kart?.querySelector('.set-ayar')?.scrollIntoView({
      block: 'nearest',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, 50);
}

/** Eksi, sayı, artı. Sayıya dokununca seçilir; silmeden yenisi yazılır. */
function SayiAyari({
  ad,
  birim,
  deger,
  adim,
  bilinmeyen,
  yap,
}: {
  ad: string;
  birim: 'kg' | 'tekrar';
  deger: number;
  adim: number;
  /** 0 "bilinmiyor" demekse ilk dokunuş bu sayıyı yazar. */
  bilinmeyen?: number;
  yap: (n: number) => void;
}) {
  const yok = bilinmeyen !== undefined && deger === 0;
  const gorunen = yok ? '' : yaz(deger);
  return (
    <div class="kg">
      <button
        type="button"
        aria-label={`${ad}: ${birim} azalt`}
        onClick={() => yap(yok ? bilinmeyen : Math.max(0, deger - adim))}
      >
        −
      </button>
      <label>
        <input
          type="text"
          inputMode={birim === 'kg' ? 'decimal' : 'numeric'}
          autocomplete="off"
          enterkeyhint="done"
          value={gorunen}
          placeholder="?"
          aria-label={`${ad}, ${birim}`}
          onFocus={(e) => e.currentTarget.select()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
          onChange={(e) => {
            const yazi = e.currentTarget.value.trim().replace(',', '.');
            const n = Number(yazi);
            if (yazi !== '' && Number.isFinite(n) && n >= 0) yap(n);
            // Anlaşılmayan yazı ekranda kalmasın; kayıtlı sayı geri gelir.
            else e.currentTarget.value = gorunen;
          }}
        />
        {birim}
      </label>
      <button
        type="button"
        aria-label={`${ad}: ${birim} artır`}
        onClick={() => yap(yok ? bilinmeyen : deger + adim)}
      >
        +
      </button>
    </div>
  );
}

/** Yapılan tek setin ağırlığı ve tekrarı; en sık dokunulan sayılar en üsttedir. */
export default function SetAyar({
  ad,
  sira,
  set,
  kgAdimi,
  tekrarBasi,
  duzelt,
  baslik = false,
}: {
  ad: string;
  /** Süpersette hangi hareketin ayarı olduğu yazar. */
  baslik?: boolean;
  sira: number;
  set: YapilanSet;
  kgAdimi: number;
  tekrarBasi: number;
  duzelt: (yeni: Partial<YapilanSet>) => void;
}) {
  return (
    <>
      {baslik && <b>{ad}</b>}
      <div class="set-ayar" key={sira}>
        <SayiAyari
          ad={`${ad}, ${sira + 1}. set`}
          birim="kg"
          deger={set.kg}
          adim={kgAdimi}
          yap={(kg) => duzelt({ kg })}
        />
        <SayiAyari
          ad={`${ad}, ${sira + 1}. set`}
          birim="tekrar"
          deger={set.tekrar}
          adim={1}
          bilinmeyen={tekrarBasi}
          yap={(tekrar) => duzelt({ tekrar })}
        />
      </div>
    </>
  );
}

export function SetSil({ sira, sil }: { sira: number; sil: () => void }) {
  return (
    <div class="set-bas">
      <b>{sira + 1}. set</b>
      <button type="button" onClick={sil}>
        Bu seti sil
      </button>
    </div>
  );
}
