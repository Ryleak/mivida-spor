import { useState } from 'preact/hooks';
import Pencere from './Pencere';

interface Soru {
  baslik: string;
  metin: string;
  evet: string;
  cevapla: (b: boolean) => void;
}

/**
 * Geri dönüşü zor işten önce sorar. Tarayıcının kendi onay kutusu bazı uygulama içi
 * tarayıcılarda hiç açılmadığı için soru uygulamanın penceresinde sorulur.
 */
export function useOnay() {
  const [soru, setSoru] = useState<Soru | null>(null);
  const sor = (baslik: string, metin: string, evet: string) =>
    new Promise<boolean>((cevapla) => setSoru({ baslik, metin, evet, cevapla }));
  const bitir = (b: boolean) => {
    soru?.cevapla(b);
    setSoru(null);
  };
  const pencere = soru && (
    <Pencere baslik={soru.baslik} kapat={() => bitir(false)}>
      <p>{soru.metin}</p>
      <div class="ikili">
        <button type="button" class="dugme ikincil" onClick={() => bitir(false)}>
          Vazgeç
        </button>
        <button type="button" class="dugme" onClick={() => bitir(true)}>
          {soru.evet}
        </button>
      </div>
    </Pencere>
  );
  return [sor, pencere] as const;
}
