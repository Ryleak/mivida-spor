import { UYGULAMA } from '../lib/kimlik';

/** Kaydı yoksa cihazın temasıdır. */
export type TemaTercihi = 'cihaz' | 'acik' | 'koyu';
const ANAHTAR = `${UYGULAMA.id}:tema`;

export function temaOku(): TemaTercihi {
  try {
    const t = localStorage.getItem(ANAHTAR);
    return t === 'acik' || t === 'koyu' ? t : 'cihaz';
  } catch {
    return 'cihaz';
  }
}

/** Tercihi saklar; temayı public/tema.js uygular. */
export function temaSec(t: TemaTercihi): void {
  if (t === 'cihaz') localStorage.removeItem(ANAHTAR);
  else localStorage.setItem(ANAHTAR, t);
  window.dispatchEvent(new Event('mivida-tema'));
}
