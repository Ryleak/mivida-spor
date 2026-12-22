/** Sayfadaki uygulama dosyasının adı; içerik değişince adı da değişir. Bulunamazsa null. */
export function surumBul(html: string): string | null {
  return /<astro-island\b[^>]*\bcomponent-url="([^"]+)"/.exec(html)?.[1] ?? null;
}

/** Yayındaki sürüm açık olandan farklıysa true; biri bilinmiyorsa yenilenmez. */
export const yeniSurumVar = (acik: string | null, yayinda: string | null): boolean =>
  acik !== null && yayinda !== null && acik !== yayinda;
