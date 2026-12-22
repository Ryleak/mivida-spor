import { useState } from 'preact/hooks';
import type { EkranOzellik } from './ortak';
import { ProgramYapistir } from './ProgramDuzenle';

/** Ayarlar'da bütün haftayı tek seferde yapıştırma. */
export default function ProgramAyari({ aciklama, ...p }: EkranOzellik & { aciklama: string }) {
  const [acik, setAcik] = useState(false);
  if (acik) return <ProgramYapistir {...p} kapat={() => setAcik(false)} />;
  return (
    <section class="kutu">
      <h2>Program</h2>
      <p class="soluk">{aciklama}</p>
      <button type="button" class="dugme" onClick={() => setAcik(true)}>
        Programı yapıştır
      </button>
    </section>
  );
}
