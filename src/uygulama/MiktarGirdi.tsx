import { useState } from 'preact/hooks';

/** Eksi, elle yazılan miktar, artı. Sayıya dokununca silmeden yenisi yazılır. */
export default function MiktarGirdi({
  ad,
  miktar,
  birim,
  adim,
  yap,
}: {
  ad: string;
  miktar: number;
  birim: string;
  adim: number;
  yap: (n: number) => void;
}) {
  // Yazarken eski miktar soluk görünür; hiçbir şey yazılmazsa geri gelir.
  const [taslak, setTaslak] = useState<string | null>(null);
  const dokun = (n: number) => {
    setTaslak(null);
    yap(Math.max(0, n));
  };
  return (
    <div class="adim">
      <button type="button" aria-label={`${ad} azalt`} onClick={() => dokun(miktar - adim)}>
        −
      </button>
      <label>
        <input
          type="text"
          inputMode="decimal"
          autocomplete="off"
          enterkeyhint="done"
          aria-label={`${ad} miktarı, ${birim}`}
          placeholder={String(miktar)}
          value={taslak ?? String(miktar)}
          onFocus={() => setTaslak('')}
          onBlur={() => setTaslak(null)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
          onInput={(e) => {
            const yazi = e.currentTarget.value;
            setTaslak(yazi);
            const n = Number(yazi.trim().replace(',', '.'));
            if (Number.isFinite(n) && n > 0) yap(n);
          }}
        />
        {birim}
      </label>
      <button type="button" aria-label={`${ad} artır`} onClick={() => dokun(miktar + adim)}>
        +
      </button>
    </div>
  );
}
