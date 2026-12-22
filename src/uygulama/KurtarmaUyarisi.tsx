import { useState } from 'preact/hooks';
import { BOZUK_ANAHTAR } from '../lib/depo';
import { UYGULAMA } from '../lib/kimlik';
import { indir } from './indir';
import { useOnay } from './Onay';

const saklanan = () => {
  try {
    return localStorage.getItem(BOZUK_ANAHTAR);
  } catch {
    return null;
  }
};

/** Okunamayan kayıt ayrı saklandıysa ilk ekranda söyler; dosya olarak verir. */
export default function KurtarmaUyarisi({ bugun }: { bugun: string }) {
  const [ham, setHam] = useState(saklanan);
  const [sor, onay] = useOnay();
  if (ham === null) return null;
  const kaldir = async () => {
    const tamam = await sor(
      'Saklanan eski kayıt silinsin mi?',
      'Uygulamadaki verilerine dokunulmaz. Eski kaydın okunamayan hali bu cihazdan silinir.',
      'Sil',
    );
    if (!tamam) return;
    localStorage.removeItem(BOZUK_ANAHTAR);
    setHam(null);
  };
  return (
    <section class="kutu" role="status">
      {onay}
      <h2>Kaydın bir kısmı okunamadı</h2>
      <p class="soluk">
        Okunabilen verilerin yüklendi, eski kaydın tamamı ayrıca saklandı. Eksik varsa Ayarlar’dan
        “Buluttan al” ya da “Yedekten yükle” ile geri getir.
      </p>
      <div class="ikili">
        <button
          type="button"
          class="dugme"
          onClick={() => indir(ham, `${UYGULAMA.id}-eski-kayit-${bugun}.json`, 'application/json')}
        >
          Eski kaydı indir
        </button>
        <button type="button" class="dugme ikincil" onClick={() => void kaldir()}>
          Verilerim tamam
        </button>
      </div>
    </section>
  );
}
