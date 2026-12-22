/** Uygulama içinde gezilen yer; `sira` her sayfada tarayıcı geçmişine de yazılır. */
export interface Gezinti {
  /** Açık sayfanın sırası; 0 ise uygulama içinde dönülecek sayfa yoktur. */
  sira: number;
  /** Sıradaki sayfadan ayrılırken kaydırılan yer. */
  yerler: readonly number[];
}

/**
 * Yeni sayfaya geçince geziyi günceller ve sayfanın açılacağı yeri verir. Tarayıcının kaydında
 * sıra varsa o sayfaya geri ya da ileri dönülmüştür ve kaldığı yerden açılır; yoksa yeni bir
 * sayfadır. Adrese bakılmaz: az önceki sayfaya bağlantıyla gitmek de ileri gitmektir.
 */
export function gec(g: Gezinti, kayitli: number | null, y: number): Gezinti & { y: number } {
  const yerler = [...g.yerler];
  yerler[g.sira] = y;
  if (kayitli !== null) return { sira: kayitli, yerler, y: yerler[kayitli] ?? 0 };
  // Yeni sayfa, ilerideki eski sayfaları tarayıcıda da siler.
  return { sira: g.sira + 1, yerler: yerler.slice(0, g.sira + 1), y: 0 };
}

/** Tarayıcı geçmişindeki kayıttan sıra; bizim yazmadığımız kayıt null sayılır. */
export function kayittanSira(kayit: unknown): number | null {
  const n = (kayit as { sira?: unknown } | null)?.sira;
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : null;
}
