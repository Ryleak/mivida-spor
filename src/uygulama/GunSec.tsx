import { useEffect, useRef } from 'preact/hooks';
import { GUN_KISA, HAFTA } from '../lib/program';

/** Haftanın günleri; her kartta o gün ne olduğu yazar. */
export default function GunSec({
  secili,
  bugunku,
  sec,
  etiket,
  yapildi,
}: {
  secili: number;
  bugunku: number;
  sec: (g: number) => void;
  etiket: (g: number) => string;
  /** Bu hafta o gün antrenman yapıldıysa işaretlenir. */
  yapildi?: (g: number) => boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const serit = ref.current;
    const kart = serit?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (serit && kart)
      serit.scrollTo({ left: kart.offsetLeft - (serit.clientWidth - kart.offsetWidth) / 2 });
  }, [secili]);
  return (
    <div class="hafta" ref={ref} role="group" aria-label="Gün">
      {HAFTA.map((g) => (
        <button key={g} type="button" aria-pressed={g === secili} onClick={() => sec(g)}>
          <b>
            {g === bugunku ? 'Bugün' : GUN_KISA[g]}
            {yapildi?.(g) && (
              <svg class="gun-tik" viewBox="0 0 24 24" role="img" aria-label="yapıldı">
                <path d="M5 12.5l4.2 4.2L19 7.5" />
              </svg>
            )}
          </b>
          <small>{etiket(g)}</small>
        </button>
      ))}
    </div>
  );
}
