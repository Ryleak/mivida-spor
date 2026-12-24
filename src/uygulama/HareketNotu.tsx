import { useState } from 'preact/hooks';
import Pencere from './Pencere';

/** Harekete kalıcı kısa not; her antrenmanda hareketin altında görünür. */
export default function HareketNotu({
  ad,
  ilk,
  kaydet,
  kapat,
}: {
  ad: string;
  ilk: string;
  kaydet: (yazi: string) => void;
  kapat: () => void;
}) {
  const [yazi, setYazi] = useState(ilk);
  return (
    <Pencere
      baslik="Hareket notu"
      kapat={kapat}
      birakma={yazi === ilk ? undefined : 'Not kaydedilmedi. Yine de kapatılsın mı?'}
      alt={
        <button type="button" class="dugme" disabled={yazi === ilk} onClick={() => kaydet(yazi)}>
          Kaydet
        </button>
      }
    >
      <label class="alan">
        {ad}
        <textarea
          rows={3}
          maxLength={200}
          value={yazi}
          placeholder="60 kg, koltuk 4, dar tutuş"
          onInput={(e) => setYazi(e.currentTarget.value)}
        />
      </label>
      <p class="soluk">Bir sonraki antrenmanda da görünür. Silmek için boş bırakıp kaydet.</p>
    </Pencere>
  );
}
