import { useState } from 'preact/hooks';
import type { Nokta } from '../lib/gelisim';

export const tarihYaz = (t: string) =>
  new Date(`${t}T00:00:00`).toLocaleDateString('tr', { day: 'numeric', month: 'short' });
export const sayiYaz = (n: number) => n.toLocaleString('tr', { maximumFractionDigits: 1 });

/** Tek seri; noktaya dokununca o günün değeri yazar. */
export default function Cizgi({ seri, birim, ad }: { seri: Nokta[]; birim: string; ad: string }) {
  const [secili, setSecili] = useState<number | null>(null);
  const i = Math.min(secili ?? seri.length - 1, seri.length - 1);
  const n = seri[i];
  if (!n) return null;
  const ilk = Date.parse(seri[0]?.tarih ?? n.tarih);
  const sure = Date.parse(seri.at(-1)?.tarih ?? n.tarih) - ilk || 1;
  const degerler = seri.map((x) => x.deger);
  const [az, cok] = [Math.min(...degerler), Math.max(...degerler)];
  const acik = cok - az || 1;
  const nokta = seri.map((x) => ({
    x: 12 + ((Date.parse(x.tarih) - ilk) / sure) * 296,
    y: 88 - ((x.deger - az) / acik) * 72,
  }));
  const s = nokta[i] ?? { x: 0, y: 0 };
  return (
    <figure class="cizgi">
      <figcaption>
        <b>
          {sayiYaz(n.deger)} {birim}
        </b>
        <span class="soluk">{tarihYaz(n.tarih)}</span>
      </figcaption>
      <svg
        viewBox="0 0 320 100"
        role="img"
        aria-label={`${ad}: ${seri.map((x) => `${tarihYaz(x.tarih)} ${sayiYaz(x.deger)} ${birim}`).join(', ')}`}
        onPointerDown={(e) => {
          const k = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - k.left) / k.width) * 320;
          let yakin = 0;
          nokta.forEach((p, j) => {
            if (Math.abs(p.x - x) < Math.abs((nokta[yakin]?.x ?? 0) - x)) yakin = j;
          });
          setSecili(yakin);
        }}
      >
        <path class="taban" d="M12 96H308" />
        <path class="imlec" d={`M${s.x} 8V96`} />
        <polyline points={nokta.map((p) => `${p.x},${p.y}`).join(' ')} />
        {nokta.map((p, j) => (
          <circle key={j} cx={p.x} cy={p.y} r={j === i ? 6 : 4} />
        ))}
      </svg>
      <div class="cizgi-alt soluk">
        <span>{tarihYaz(seri[0]?.tarih ?? '')}</span>
        <span>
          En az {sayiYaz(az)}, en çok {sayiYaz(cok)} {birim}
        </span>
        <span>{tarihYaz(seri.at(-1)?.tarih ?? '')}</span>
      </div>
    </figure>
  );
}
