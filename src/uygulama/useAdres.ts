import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { adresCoz } from '../lib/adres';
import { gec, kayittanSira, type Gezinti } from '../lib/yigin';

let gezinti: Gezinti = { sira: 0, yerler: [] };
const siraYaz = () => history.replaceState({ sira: gezinti.sira }, '');

/** Uygulama içinde bir önceki sayfa varsa oraya döner; yoksa false (sayfa doğrudan açılmış). */
export function geriDon(): boolean {
  if (gezinti.sira === 0) return false;
  history.back();
  return true;
}

/**
 * Adresteki ekran; tanınmayan ekran `ilk` sayılır. Yeni ekran baştan açılır, geri dönülen
 * ekran kaldığı yerden.
 */
export function useAdres<E extends string>(
  ekranlar: Readonly<Record<E, unknown>>,
  ilk: NoInfer<E>,
): { ekran: E; detay: string } {
  const oku = () => {
    const { ekran, detay } = adresCoz(location.hash);
    return Object.hasOwn(ekranlar, ekran)
      ? { ekran: ekran as E, detay }
      : { ekran: ilk, detay: '' };
  };
  const [adres, setAdres] = useState(oku);
  const kaydir = useRef<number | null>(null);
  useEffect(() => {
    // Yer burada yönetilir; tarayıcınınki içerik çizilmeden uygulanıp kayboluyor.
    history.scrollRestoration = 'manual';
    // Sayfa yenilendiyse sıra tarayıcının kaydından sürer; geri düğmesi yine çalışır.
    gezinti = { sira: kayittanSira(history.state) ?? 0, yerler: [] };
    siraYaz();
    const degisti = () => {
      const { y, ...yeni } = gec(gezinti, kayittanSira(history.state), window.scrollY);
      gezinti = yeni;
      siraYaz();
      kaydir.current = y;
      setAdres(oku());
    };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);
  useLayoutEffect(() => {
    if (kaydir.current === null) return;
    window.scrollTo(0, kaydir.current);
    kaydir.current = null;
  }, [adres]);
  return adres;
}
