import { bosDurum } from '../lib/depo';
import type { EkranOzellik } from './ortak';

/** Örnekle gezilirken: temizleyip kendi verisine geçme ya da örneği sahiplenme. */
export default function OrnekUyarisi({
  durum,
  degistir,
  temizlenince,
}: EkranOzellik & { temizlenince?: () => void }) {
  if (!durum.ornek) return null;
  return (
    <section class="kutu" aria-label="Örnek veri">
      <p>
        <b>Örnek veriyle geziyorsun.</b> Hazır olunca temizle, kendininkini yaz.
      </p>
      <div class="ikili">
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => {
            temizlenince?.();
            degistir(bosDurum(), 'Örnek veri temizlendi.');
          }}
        >
          Temizle
        </button>
        <button
          type="button"
          class="dugme ikincil"
          onClick={() => degistir({ ...durum, ornek: undefined }, 'Veriler artık senin.')}
        >
          Bununla sürdür
        </button>
      </div>
    </section>
  );
}
