export const kacir = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
/** iCalendar satırı en çok 75 bayt olur; harf ortasından bölünmez. */
export function katla(satir: string): string {
  let sonuc = '';
  let boy = 0;
  for (const h of satir) {
    const n = new TextEncoder().encode(h).length;
    if (boy + n > 74) {
      sonuc += '\r\n ';
      boy = 1;
    }
    sonuc += h;
    boy += n;
  }
  return sonuc;
}
