import { durumSemasi, eskiden, SURUM, YABANCI, type Durum } from './durum';
import { UYGULAMA } from './kimlik';

export type { Durum };

// ryleak.github.io altındaki bütün siteler aynı localStorage'ı paylaşır; önek karışmayı önler.
export const ANAHTAR = `${UYGULAMA.id}:durum`;
export const BOZUK_ANAHTAR = `${UYGULAMA.id}:bozuk`;
/** Üçe bölünmeden önceki Mivida'nın kaydı; yalnız okunur, hiç değiştirilmez (ADR-0010). */
export const ESKI_ANAHTAR = 'life-app:durum';

type Depolama = Pick<Storage, 'getItem' | 'setItem'>;

export const bosDurum = (): Durum => ({ surum: SURUM });

function coz(metin: string): Durum | null {
  try {
    const sonuc = durumSemasi.safeParse(JSON.parse(metin));
    return sonuc.success ? sonuc.data : null;
  } catch {
    return null;
  }
}

/** Tek bozuk alan bütün kaydı düşürmesin: yalnız geçersiz parçalar çıkarılır, gerisi kalır. */
function kurtar(metin: string): Durum | null {
  let veri: unknown;
  try {
    veri = JSON.parse(metin);
  } catch {
    return null;
  }
  for (let i = 0; i < 500; i++) {
    const sonuc = durumSemasi.safeParse(veri);
    if (sonuc.success) return sonuc.data;
    // Hatalı yolun var olan en derin parçası silinir; zorunlu alan eksikse onu taşıyan kayıt çıkar.
    let kap: unknown = null;
    let anahtar: PropertyKey = '';
    let yer = veri;
    for (const p of sonuc.error.issues[0]?.path ?? []) {
      if (typeof yer !== 'object' || yer === null || !Object.hasOwn(yer, p)) break;
      kap = yer;
      anahtar = p;
      yer = (yer as Record<PropertyKey, unknown>)[p];
    }
    if (kap === null) return null;
    if (Array.isArray(kap)) kap.splice(Number(anahtar), 1);
    else Reflect.deleteProperty(kap as object, anahtar);
  }
  return null;
}

type Kayit = Record<string, unknown>;
const cikar = (o: Kayit, alanlar: readonly string[]): Kayit =>
  Object.fromEntries(Object.entries(o).filter(([k]) => !alanlar.includes(k)));
const nesneMi = (x: unknown): x is Kayit => typeof x === 'object' && x !== null;

/** Eski ortak kayıttan yalnız bu uygulamanın alanları kalır; diğerleri öteki uygulamalarındır. */
function kendininki(d: Durum): Durum {
  const yeni = cikar(d, YABANCI.durum);
  if (nesneMi(yeni.program)) yeni.program = cikar(yeni.program, YABANCI.program);
  if (nesneMi(yeni.gunluk))
    yeni.gunluk = Object.fromEntries(
      Object.entries(yeni.gunluk)
        .map(([t, g]) => [t, nesneMi(g) ? cikar(g, YABANCI.gunluk) : {}] as const)
        .filter(([, g]) => Object.keys(g).length > 0),
    );
  return { ...yeni, ...eskiden(d) } as Durum;
}

/** Aynı cihazdaki eski kayıttan kopya; yoksa ya da yalnız örnek veriyse null. */
function eskidenAl(depolama: Depolama): Durum | null {
  const ham = depolama.getItem(ESKI_ANAHTAR);
  const eski = ham === null ? null : (coz(ham) ?? kurtar(ham));
  if (!eski || eski['ornek'] === true) return null;
  const yeni = kendininki(eski);
  return Object.keys(yeni).length > 1 ? yeni : null;
}

/**
 * 'yok': kayıt hiç yok · 'tasindi': eski Mivida'dan kopyalandı ·
 * 'kismi': bozuk parçalar çıkarıldı · 'bozuk': hiçbiri okunamadı.
 */
export type OkumaSorunu = 'yok' | 'tasindi' | 'kismi' | 'bozuk' | null;

/** Okunamayan kayıt silinmez; kurtarılabilsin diye ham hali ayrı anahtara alınır. */
export function oku(depolama: Depolama): { durum: Durum; sorun: OkumaSorunu } {
  const ham = depolama.getItem(ANAHTAR);
  if (ham === null) {
    const eski = eskidenAl(depolama);
    if (!eski) return { durum: bosDurum(), sorun: 'yok' };
    try {
      kaydet(eski, depolama);
    } catch {
      // Yer yoksa eski kayıt yerinde kalır; sonraki açılışta yeniden denenir.
    }
    return { durum: eski, sorun: 'tasindi' };
  }
  const durum = coz(ham);
  if (durum) return { durum, sorun: null };
  const kalan = kurtar(ham);
  try {
    depolama.setItem(BOZUK_ANAHTAR, ham);
    // Ham hali saklanmadan üzerine yazılmaz.
    if (kalan) kaydet(kalan, depolama);
  } catch {
    // Yer yoksa asıl kayıt yerinde kalır; sonraki açılışta yeniden denenir.
  }
  return { durum: kalan ?? bosDurum(), sorun: kalan ? 'kismi' : 'bozuk' };
}

export const yukle = (depolama: Depolama): Durum => oku(depolama).durum;

export function kaydet(durum: Durum, depolama: Depolama): void {
  depolama.setItem(ANAHTAR, JSON.stringify(durum));
}

/** Yedekte hangi uygulamanın olduğu da yazar; öteki uygulamaya yanlışlıkla yüklenmez. */
export const disaAktar = (durum: Durum): string =>
  JSON.stringify({ uygulama: UYGULAMA.id, ...durum }, null, 2);

/** Kendi yedeğini ya da eski Mivida yedeğinin bu uygulamayı ilgilendiren kısmını okur. */
export function iceAktar(metin: string): Durum {
  const veri = coz(metin);
  if (!veri) throw new Error('Bu dosya bir Mivida yedeği değil. Verine dokunulmadı.');
  const { uygulama, ...durum } = veri;
  if (uygulama === UYGULAMA.id) return durum;
  if (uygulama !== undefined)
    throw new Error('Bu yedek başka bir Mivida uygulamasının. Verine dokunulmadı.');
  const yeni = kendininki(durum);
  if (Object.keys(yeni).length < 2)
    throw new Error(`Bu yedekte ${UYGULAMA.ad} kaydı yok. Verine dokunulmadı.`);
  return yeni;
}
