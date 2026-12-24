import { BulutYeniHatasi, type GistAyari } from './gist';

/** Değişiklikten sonra bu kadar beklenir; art arda dokunuşlar tek kayıt olur. */
export const BEKLEME_MS = 4000;

export type BulutHali =
  | { tur: 'kapali' }
  | { tur: 'bekliyor' }
  | { tur: 'kaydediyor' }
  | { tur: 'tamam'; zaman: number }
  | { tur: 'hata'; mesaj: string }
  /** Bulutta başka cihazın yeni kaydı var; habersiz ezilmez, kullanıcı seçer. */
  | { tur: 'cakisma' };

export interface OtoBulutBagimlilik {
  ayarOku: () => GistAyari | null;
  ayarYaz: (a: GistAyari) => void;
  yaz: (a: GistAyari, icerik: string, zorla: boolean) => Promise<GistAyari>;
  yeniMi: (a: GistAyari) => Promise<boolean>;
  /**
   * Buluttaki kaydı okur, cihaza yazacak işi döner. Kendiliğinden alınması güvenli değilse null; ulaşılamazsa hata.
   */
  oku: (a: GistAyari) => Promise<(() => boolean) | null>;
  /** Buluta ulaşmamış değişiklik var mı; uygulama kapansa da hatırlanır. */
  bekliyorOku: () => boolean;
  bekliyorYaz: (b: boolean) => void;
  simdi: () => number;
  zamanla: (f: () => void, ms: number) => unknown;
  iptal: (t: unknown) => void;
}

/** Her değişikliği kısa bir beklemeden sonra buluta yazar; çakışmada durur. */
export function otoBulut(b: OtoBulutBagimlilik) {
  let hal: BulutHali = b.ayarOku() ? { tur: 'tamam', zaman: 0 } : { tur: 'kapali' };
  let bekleyen: string | null = null;
  let zamanlayici: unknown = null;
  let calisiyor: Promise<void> | null = null;
  const dinleyiciler = new Set<(h: BulutHali) => void>();
  const ayarla = (h: BulutHali) => {
    hal = h;
    for (const f of dinleyiciler) f(h);
  };

  async function gonder(zorla = false): Promise<void> {
    if (zamanlayici !== null) b.iptal(zamanlayici);
    zamanlayici = null;
    if (calisiyor) await calisiyor;
    const ayar = b.ayarOku();
    if (!ayar || bekleyen === null) return;
    if (hal.tur === 'cakisma' && !zorla) return;
    const icerik = bekleyen;
    bekleyen = null;
    ayarla({ tur: 'kaydediyor' });
    calisiyor = (async () => {
      try {
        b.ayarYaz(await b.yaz(ayar, icerik, zorla));
        if (bekleyen === null) b.bekliyorYaz(false);
        ayarla({ tur: 'tamam', zaman: b.simdi() });
      } catch (e) {
        // Gönderilemeyen içerik kaybolmaz; bir sonraki değişiklikte ya da elle yeniden denenir.
        bekleyen ??= icerik;
        b.bekliyorYaz(true);
        ayarla(
          e instanceof BulutYeniHatasi
            ? { tur: 'cakisma' }
            : { tur: 'hata', mesaj: e instanceof Error ? e.message : 'Kaydedilemedi.' },
        );
      }
    })();
    await calisiyor;
    calisiyor = null;
  }

  return {
    hal: () => hal,
    abone(f: (h: BulutHali) => void) {
      dinleyiciler.add(f);
      return () => dinleyiciler.delete(f);
    },
    /** Veri değişti: bağlıysa beklemeden sonra gönderilir. */
    degisti(icerik: string) {
      if (!b.ayarOku()) return;
      bekleyen = icerik;
      b.bekliyorYaz(true);
      if (hal.tur === 'cakisma') return;
      if (zamanlayici !== null) b.iptal(zamanlayici);
      zamanlayici = b.zamanla(() => void gonder(), BEKLEME_MS);
      if (hal.tur !== 'kaydediyor') ayarla({ tur: 'bekliyor' });
    },
    /** Açılışta: geçen sefer gönderilemeyen değişiklik varsa şimdi gönderilir. */
    async basla(icerik: string) {
      if (!b.ayarOku() || !b.bekliyorOku()) return;
      bekleyen = icerik;
      await gonder();
    },
    /** Uygulamaya dönünce ve internet gelince bakar: başka cihazın kaydı varsa kullanıcıya sorulur. */
    async denetle() {
      // Gönderilemeyen kayıt önce yeniden denenir; çakışmaya o sırada da bakılır.
      if (hal.tur === 'hata' && bekleyen !== null) return gonder();
      const ayar = b.ayarOku();
      if (!ayar || hal.tur !== 'tamam') return;
      let yeni: boolean;
      try {
        yeni = await b.yeniMi(ayar);
      } catch {
        // İnternet yoksa sessiz kalınır; kayıt sırasında yeniden bakılır.
        return;
      }
      // Bakarken bu cihaz kayıt yaptıysa sonuç eskidir.
      const ayni = () => (hal as BulutHali).tur === 'tamam' && b.ayarOku()?.surum === ayar.surum;
      if (!yeni || !ayni()) return;
      // Bu cihazda gönderilmemiş bir şey yoksa sorulacak bir şey de yoktur (ADR-0012).
      const temiz = () => ayar.surum !== undefined && bekleyen === null && !b.bekliyorOku();
      if (temiz()) {
        let al: (() => boolean) | null;
        try {
          al = await b.oku(ayar);
        } catch {
          // İnternet kesildi; uygulamaya bir sonraki dönüşte yeniden bakılır.
          return;
        }
        // Okurken bu cihazda değişiklik yapıldıysa onun kaydı çakışmayı kendisi görür.
        if (!ayni()) return;
        if (al && temiz() && al()) return ayarla({ tur: 'tamam', zaman: b.simdi() });
      }
      ayarla({ tur: 'cakisma' });
    },
    /** Uygulamadan çıkarken ya da "Şimdi kaydet" ile hemen gönderir. */
    simdiGonder: (icerik?: string, zorla = false) => {
      if (icerik !== undefined) bekleyen = icerik;
      return gonder(zorla);
    },
    /** Bağlanınca, buluttan alınca ya da bağlantı kaldırılınca durum baştan kurulur. */
    sifirla() {
      if (zamanlayici !== null) b.iptal(zamanlayici);
      zamanlayici = null;
      bekleyen = null;
      b.bekliyorYaz(false);
      ayarla(b.ayarOku() ? { tur: 'tamam', zaman: b.simdi() } : { tur: 'kapali' });
    },
  };
}
