/** "#is/ogun:Öğle" → ekran "is", detay "ogun:Öğle". Bozuk adres detaysız sayılır. */
export function adresCoz(hash: string): { ekran: string; detay: string } {
  const [, ekran = '', ham = ''] = /^#?([^/]*)\/?(.*)$/s.exec(hash) ?? [];
  try {
    return { ekran, detay: decodeURIComponent(ham) };
  } catch {
    return { ekran, detay: '' };
  }
}

export const adresYap = (ekran: string, detay: string) => `#${ekran}/${encodeURIComponent(detay)}`;
