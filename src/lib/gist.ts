import { z } from 'zod';
import { UYGULAMA } from './kimlik';

const ADRES = 'https://api.github.com/gists';
// Şifresiz; kullanıcının kendi hesabında gizli Gist olarak durur (ADR-0006).
const DOSYA = `${UYGULAMA.id}.json`;
/** GitHub bundan büyük dosyayı geri vermez; okunamayacak yedek yazılmaz. */
const SINIR_BAYT = 10 * 1024 * 1024;

/** Yalnız bu cihazda durur; yedeğe ve dışa aktarıma girmez. */
export const GIST_ANAHTARI = `${UYGULAMA.id}:gist`;
const ayarSemasi = z.object({
  anahtar: z.string().min(1),
  id: z.string().optional(),
  /** Bu cihazın bildiği son bulut sürümü. */
  surum: z.string().optional(),
});
export type GistAyari = z.infer<typeof ayarSemasi>;

/**
 * Yerel kayıt eksik ya da bozuksa bulut sürümü unutulur: sonraki kayıt
 * buluttaki dolu yedeği habersiz ezemez, önce hangisinin kalacağı sorulur.
 */
export const surumuUnut = ({ anahtar, id }: GistAyari): GistAyari => ({
  anahtar,
  ...(id === undefined ? {} : { id }),
});

export function gistAyariOku(depolama: Pick<Storage, 'getItem'>): GistAyari | null {
  try {
    return ayarSemasi.parse(JSON.parse(depolama.getItem(GIST_ANAHTARI) ?? ''));
  } catch {
    return null;
  }
}

const gistSemasi = z.object({
  id: z.string(),
  updated_at: z.string(),
  files: z.record(
    z.string(),
    z.object({
      content: z.string().optional(),
      truncated: z.boolean().optional(),
      raw_url: z.string().optional(),
    }),
  ),
});
type Gist = z.infer<typeof gistSemasi>;

/** Buluttaki yedek bu cihazın bilmediği bir sürüm; üzerine yazmadan sorulur. */
export class BulutYeniHatasi extends Error {
  constructor() {
    super('Bulutta bu cihazın görmediği bir yedek var.');
  }
}

type Getir = typeof fetch;

async function iste(anahtar: string, yol: string, secenek: RequestInit, getir: Getir) {
  let y: Response;
  try {
    y = await getir(`${ADRES}${yol}`, {
      ...secenek,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${anahtar}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
  } catch {
    throw new Error('GitHub’a ulaşılamadı. İnternetini denetle.');
  }
  if (y.status === 404) return null;
  if (y.status === 401 || y.status === 403)
    throw new Error('GitHub anahtarı geçersiz ya da Gist yetkisi yok.');
  if (!y.ok) throw new Error(`GitHub isteği kabul etmedi (${y.status}).`);
  return (await y.json()) as unknown;
}

async function bul(ayar: GistAyari, getir: Getir): Promise<Gist | null> {
  if (ayar.id) {
    const g = await iste(ayar.anahtar, `/${encodeURIComponent(ayar.id)}`, {}, getir);
    if (g) return gistSemasi.parse(g);
  }
  // Yeni cihaz: yedek, dosya adından bulunur.
  for (let sayfa = 1; sayfa <= 10; sayfa++) {
    const l = z
      .array(gistSemasi)
      .parse((await iste(ayar.anahtar, `?per_page=100&page=${sayfa}`, {}, getir)) ?? []);
    const g = l.find((x) => Object.hasOwn(x.files, DOSYA));
    if (g)
      return gistSemasi.parse(await iste(ayar.anahtar, `/${encodeURIComponent(g.id)}`, {}, getir));
    if (l.length < 100) break;
  }
  return null;
}

const sonAyar = (ayar: GistAyari, g: Gist): GistAyari => ({
  ...ayar,
  id: g.id,
  surum: g.updated_at,
});

/** Alan sırası farkına bakmadan iki yedek aynı mı. */
function ayniIcerik(a: string, b: string): boolean {
  const sirali = (metin: string) =>
    JSON.stringify(JSON.parse(metin), (_k, v: unknown) =>
      typeof v === 'object' && v !== null && !Array.isArray(v)
        ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1)))
        : v,
    );
  try {
    return a === b || sirali(a) === sirali(b);
  } catch {
    return false;
  }
}

export async function bulutaYaz(
  ayar: GistAyari,
  icerik: string,
  zorla = false,
  getir: Getir = fetch,
): Promise<GistAyari> {
  if (new TextEncoder().encode(icerik).length > SINIR_BAYT)
    throw new Error('Verin bulut sınırını (10 MB) aştı. Ayarlar’dan dosya olarak yedek al.');
  const var_ = await bul(ayar, getir);
  if (var_ && var_.updated_at !== ayar.surum && !zorla) {
    // Uygulama tam kayıt sırasında kapandıysa buluttaki bu cihazın kendi yazdığıdır; sorulmaz.
    const eldeki = var_.files[DOSYA]?.content;
    if (eldeki !== undefined && ayniIcerik(eldeki, icerik)) return sonAyar(ayar, var_);
    throw new BulutYeniHatasi();
  }
  const g = await iste(
    ayar.anahtar,
    var_ ? `/${encodeURIComponent(var_.id)}` : '',
    {
      method: var_ ? 'PATCH' : 'POST',
      body: JSON.stringify({
        description: `${UYGULAMA.ad} yedeği`,
        files: { [DOSYA]: { content: icerik } },
        ...(var_ ? {} : { public: false }),
      }),
    },
    getir,
  );
  return sonAyar(ayar, gistSemasi.parse(g));
}

/** Bulutta bu cihazın bilmediği bir kayıt var mı; hiçbir şeyi değiştirmez. */
export async function bulutYeniMi(ayar: GistAyari, getir: Getir = fetch): Promise<boolean> {
  const g = await bul(ayar, getir);
  return g !== null && g.updated_at !== ayar.surum;
}

export async function buluttanOku(
  ayar: GistAyari,
  getir: Getir = fetch,
): Promise<{ ayar: GistAyari; icerik: string }> {
  const g = await bul(ayar, getir);
  const dosya = g?.files[DOSYA];
  if (!g || !dosya) throw new Error('Bulutta yedek bulunamadı.');
  if (!dosya.truncated && dosya.content !== undefined)
    return { ayar: sonAyar(ayar, g), icerik: dosya.content };
  // 1 MB'ı geçen dosya kırpık gelir; tamamı ham adresinden, anahtar gönderilmeden okunur.
  return { ayar: sonAyar(ayar, g), icerik: await tamami(dosya.raw_url, getir) };
}

async function tamami(adres: string | undefined, getir: Getir): Promise<string> {
  const hata = 'Buluttaki yedeğin tamamı okunamadı. Verine dokunulmadı, sonra yeniden dene.';
  if (!adres?.startsWith('https://gist.githubusercontent.com/')) throw new Error(hata);
  try {
    const y = await getir(adres, { cache: 'no-store' });
    if (y.ok) return await y.text();
  } catch {
    // Aşağıdaki açıklama ikisi için de geçerli.
  }
  throw new Error(hata);
}
