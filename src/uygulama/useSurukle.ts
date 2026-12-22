import type { RefObject } from 'preact';
import { useRef } from 'preact/hooks';

const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EGRI = 'cubic-bezier(0.32, 0.72, 0, 1)';
/** Bu kadar oynamadan sürükleme sayılmaz, px. */
const ESIK = 8;

/** Hızla bırakılan pencerenin kendi başına gideceği yol, px. */
const savrulma = (hiz: number) => (hiz / 1000) * (0.99 / (1 - 0.99));
/** Yukarı çekince pencere giderek direnir. */
const lastik = (fazla: number, boy: number) => (fazla * boy * 0.55) / (boy + 0.55 * fazla);

/**
 * Alttan açılan pencereyi parmakla indirip kapatma. Pencere parmağı birebir izler; bırakınca
 * hızına göre ya kapanır ya yerine döner. Hareket sürerken yeniden tutulabilir.
 */
export function useSurukle(
  ref: RefObject<HTMLDialogElement | null>,
  /** Yolu bitince kapatır; kapanamıyorsa (kaydedilmemiş iş) false döner. */
  birakildi: () => boolean,
) {
  const tut = useRef<{ bas: number; ilk: number; iz: [number, number][]; oldu: boolean } | null>(
    null,
  );
  const canli = useRef<Animation | null>(null);

  const yer = (d: HTMLElement) => new DOMMatrix(getComputedStyle(d).transform).m42;
  const koy = (d: HTMLElement, y: number) => {
    d.style.transform = y === 0 ? '' : `translateY(${y}px)`;
  };
  const git = (d: HTMLElement, y: number, bitince?: () => void) => {
    const simdi = yer(d);
    canli.current?.cancel();
    koy(d, y);
    if (azHareket()) {
      bitince?.();
      return;
    }
    const a = d.animate(
      [{ transform: `translateY(${simdi}px)` }, { transform: `translateY(${y}px)` }],
      { duration: 320, easing: EGRI },
    );
    canli.current = a;
    a.onfinish = () => {
      canli.current = null;
      bitince?.();
    };
  };

  /** Geldiği yoldan aşağı inip kapanır. */
  const indir = () => {
    const d = ref.current;
    if (d?.open) git(d, d.offsetHeight, () => d.close());
  };

  const olaylar = {
    onPointerDown: (e: PointerEvent) => {
      const d = ref.current;
      if (!d || (e.target as Element).closest('button, input, a')) return;
      const simdi = yer(d);
      canli.current?.cancel();
      canli.current = null;
      koy(d, simdi);
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
      tut.current = { bas: e.clientY, ilk: simdi, iz: [[e.timeStamp, e.clientY]], oldu: simdi > 0 };
    },
    onPointerMove: (e: PointerEvent) => {
      const d = ref.current;
      const t = tut.current;
      if (!d || !t) return;
      const fark = e.clientY - t.bas;
      if (!t.oldu && Math.abs(fark) < ESIK) return;
      t.oldu = true;
      t.iz = [...t.iz.slice(-4), [e.timeStamp, e.clientY]];
      const y = t.ilk + fark;
      koy(d, y >= 0 ? y : -lastik(-y, d.offsetHeight));
    },
    onPointerUp: (e: PointerEvent) => {
      const d = ref.current;
      const t = tut.current;
      tut.current = null;
      if (!d || !t?.oldu) return;
      const [z, y] = t.iz[0] ?? [e.timeStamp, e.clientY];
      const hiz = ((e.clientY - y) / Math.max(1, e.timeStamp - z)) * 1000;
      if (yer(d) + savrulma(hiz) > d.offsetHeight / 2 && birakildi()) indir();
      else git(d, 0);
    },
    onPointerCancel: () => {
      const d = ref.current;
      if (d && tut.current) git(d, 0);
      tut.current = null;
    },
  };
  return { olaylar, indir };
}
