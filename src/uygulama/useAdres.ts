import { useEffect, useState } from 'preact/hooks';
import { adresCoz } from '../lib/adres';

/** Adresteki ekran; tanınmayan ekran `ilk` sayılır. Ekran değişince sayfa başa döner. */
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
  useEffect(() => {
    const degisti = () => {
      const yeni = oku();
      setAdres((eski) => {
        if (eski.ekran !== yeni.ekran) window.scrollTo(0, 0);
        return yeni;
      });
    };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);
  return adres;
}
