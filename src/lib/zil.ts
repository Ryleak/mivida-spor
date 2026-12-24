const HIZ = 8000;
/** Art arda üç kısa ses; saniye. */
const ARA = 0.25;
const BOY = 0.18;
const KUYRUK = 1;

/**
 * Sessiz başlayıp süre dolunca üç kez çalan ses dosyası (WAV, 8 bit, tek kanal). Telefon
 * kilitlenince zamanlayıcı durur ama çalan dosya sürer; geri sayımı dosyanın kendisi yapar.
 */
export function zilDosyasi(ms: number): Uint8Array<ArrayBuffer> {
  const bas = Math.round((Math.max(0, ms) / 1000) * HIZ);
  const ornek = bas + KUYRUK * HIZ;
  const dosya = new Uint8Array(44 + ornek);
  const g = new DataView(dosya.buffer);
  const yazi = (yer: number, s: string) => {
    for (let i = 0; i < s.length; i++) g.setUint8(yer + i, s.charCodeAt(i));
  };
  yazi(0, 'RIFF');
  g.setUint32(4, 36 + ornek, true);
  yazi(8, 'WAVEfmt ');
  g.setUint32(16, 16, true);
  g.setUint16(20, 1, true);
  g.setUint16(22, 1, true);
  g.setUint32(24, HIZ, true);
  g.setUint32(28, HIZ, true);
  g.setUint16(32, 1, true);
  g.setUint16(34, 8, true);
  yazi(36, 'data');
  g.setUint32(40, ornek, true);
  // 8 bitte sessizlik ortadaki değerdir.
  dosya.fill(128, 44);
  for (const n of [0, 1, 2]) {
    const ilk = 44 + bas + Math.round(n * ARA * HIZ);
    const boy = Math.round(BOY * HIZ);
    for (let i = 0; i < boy; i++) {
      const sonme = 1 - i / boy;
      dosya[ilk + i] = 128 + Math.round(100 * sonme * Math.sin((2 * Math.PI * 880 * i) / HIZ));
    }
  }
  return dosya;
}
