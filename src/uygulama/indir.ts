/** Dosyayı indirir; telefonda takvim dosyası doğrudan Takvim'de açılır. */
export function indir(icerik: string, ad: string, type: string) {
  const adres = URL.createObjectURL(new Blob([icerik], { type }));
  const a = document.createElement('a');
  a.href = adres;
  a.download = ad;
  a.click();
  setTimeout(() => URL.revokeObjectURL(adres), 1000);
}
