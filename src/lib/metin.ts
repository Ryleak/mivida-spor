/** Arama anahtarı: küçük harf, Türkçe harfler sadeleşmiş, yalnız harf ve rakam. */
export function duzle(metin: string): string {
  return metin
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
