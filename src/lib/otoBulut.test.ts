import { describe, expect, it } from 'vitest';
import { BulutYeniHatasi, type GistAyari } from './gist';
import { BEKLEME_MS, otoBulut, type BulutHali } from './otoBulut';

function kur(
  yaz: (a: GistAyari, icerik: string, zorla: boolean) => Promise<GistAyari>,
  yeni = false,
  bekliyor = false,
  { surum, oku }: { surum?: string; oku?: () => Promise<(() => boolean) | null> } = {},
) {
  let ayar: GistAyari | null = { anahtar: 'a', ...(surum ? { surum } : {}) };
  const isler: { f: () => void; ms: number }[] = [];
  const o = otoBulut({
    ayarOku: () => ayar,
    ayarYaz: (a) => (ayar = a),
    yaz,
    yeniMi: () => Promise.resolve(yeni),
    oku: oku ?? (() => Promise.reject(new Error('okumamalı'))),
    bekliyorOku: () => bekliyor,
    bekliyorYaz: (b) => (bekliyor = b),
    simdi: () => 42,
    zamanla: (f, ms) => isler.push({ f, ms }),
    iptal: (t) => isler.splice(Number(t) - 1, 1, { f: () => undefined, ms: 0 }),
  });
  const haller: BulutHali['tur'][] = [];
  o.abone((h) => haller.push(h.tur));
  return {
    o,
    haller,
    bekliyor: () => bekliyor,
    zamanGecsin: async () => {
      const son = isler.at(-1);
      expect(son?.ms).toBe(BEKLEME_MS);
      son?.f();
      await new Promise((r) => setTimeout(r, 0));
    },
    baglantiyiKes: () => (ayar = null),
  };
}

describe('otomatik bulut kaydı', () => {
  it('art arda değişiklikleri bekleyip tek kayıt yapar', async () => {
    const yazilan: string[] = [];
    const t = kur((a, icerik) => {
      yazilan.push(icerik);
      return Promise.resolve({ ...a, surum: 's1' });
    });
    t.o.degisti('v1');
    t.o.degisti('v2');
    await t.zamanGecsin();
    expect(yazilan).toEqual(['v2']);
    expect(t.o.hal()).toEqual({ tur: 'tamam', zaman: 42 });
  });

  it('bulutta başka cihazın kaydı varsa ezmez, elle zorlanınca yazar', async () => {
    const zorlar: boolean[] = [];
    const t = kur((a, _icerik, zorla) => {
      zorlar.push(zorla);
      return zorla ? Promise.resolve(a) : Promise.reject(new BulutYeniHatasi());
    });
    t.o.degisti('v1');
    await t.zamanGecsin();
    expect(t.o.hal().tur).toBe('cakisma');
    t.o.degisti('v2');
    await t.o.simdiGonder();
    expect(zorlar).toEqual([false]);
    await t.o.simdiGonder(undefined, true);
    expect(zorlar).toEqual([false, true]);
    expect(t.o.hal().tur).toBe('tamam');
  });

  it('hata olursa içerik kaybolmaz, sonra yeniden dener', async () => {
    let kez = 0;
    const yazilan: string[] = [];
    const t = kur((a, icerik) => {
      if (++kez === 1) return Promise.reject(new Error('GitHub’a ulaşılamadı.'));
      yazilan.push(icerik);
      return Promise.resolve(a);
    });
    t.o.degisti('v1');
    await t.zamanGecsin();
    expect(t.o.hal()).toEqual({ tur: 'hata', mesaj: 'GitHub’a ulaşılamadı.' });
    await t.o.simdiGonder();
    expect(yazilan).toEqual(['v1']);
  });

  it('gönderilemeyen değişiklik uygulama kapansa da hatırlanır, açılışta gönderilir', async () => {
    const t = kur(() => Promise.reject(new Error('ağ')));
    t.o.degisti('v1');
    expect(t.bekliyor()).toBe(true);
    await t.zamanGecsin();
    expect(t.bekliyor()).toBe(true);

    const yazilan: string[] = [];
    const yaz = (a: GistAyari, icerik: string) => {
      yazilan.push(icerik);
      return Promise.resolve(a);
    };
    const acilis = kur(yaz, false, true);
    await acilis.o.basla('v1');
    expect(yazilan).toEqual(['v1']);
    expect(acilis.bekliyor()).toBe(false);
    // Bekleyen yoksa açılışta hiçbir şey yazılmaz.
    await kur(yaz).o.basla('v2');
    expect(yazilan).toEqual(['v1']);
  });

  it('hatadan sonra uygulamaya dönünce ya da internet gelince yeniden dener', async () => {
    let kez = 0;
    const t = kur((a) => (++kez === 1 ? Promise.reject(new Error('ağ')) : Promise.resolve(a)));
    t.o.degisti('v1');
    await t.zamanGecsin();
    expect(t.o.hal().tur).toBe('hata');
    await t.o.denetle();
    expect(t.o.hal().tur).toBe('tamam');
    expect(t.bekliyor()).toBe(false);
  });

  it('bu cihazda bekleyen yoksa öteki cihazın kaydını sormadan alır', async () => {
    const yaz = () => Promise.reject(new Error('yazmamalı'));
    let alindi = 0;
    const oku = () => Promise.resolve(() => ++alindi > 0);
    const t = kur(yaz, true, false, { surum: 's1', oku });
    await t.o.denetle();
    expect(alindi).toBe(1);
    expect(t.o.hal().tur).toBe('tamam');
  });

  it('bekleyen değişiklik, bilinmeyen sürüm ya da güvensiz kayıt varsa sorar', async () => {
    const yaz = () => Promise.reject(new Error('yazmamalı'));
    const oku = () => Promise.resolve(() => true);
    for (const t of [
      kur(yaz, true, true, { surum: 's1', oku }),
      kur(yaz, true, false, { oku }),
      kur(yaz, true, false, { surum: 's1', oku: () => Promise.resolve(null) }),
    ]) {
      await t.o.denetle();
      expect(t.o.hal().tur).toBe('cakisma');
    }
  });

  it('okurken bu cihazda değişiklik yapılırsa üzerine yazmaz', async () => {
    let alindi = false;
    const t = kur(() => Promise.reject(new BulutYeniHatasi()), true, false, {
      surum: 's1',
      oku: () => {
        t.o.degisti('bu cihazdaki');
        return Promise.resolve(() => (alindi = true));
      },
    });
    await t.o.denetle();
    expect(alindi).toBe(false);
    await t.zamanGecsin();
    expect(t.o.hal().tur).toBe('cakisma');
  });

  it('bağlı değilken hiçbir şey göndermez', async () => {
    const t = kur(() => Promise.reject(new Error('olmamalı')));
    t.baglantiyiKes();
    t.o.sifirla();
    t.o.degisti('v1');
    await t.o.simdiGonder();
    expect(t.o.hal().tur).toBe('kapali');
  });

  it('açılışta buluttaki yeni kaydı haber verir, hiçbir şey yazmaz', async () => {
    const yaz = () => Promise.reject(new Error('yazmamalı'));
    const t = kur(yaz, true);
    await t.o.denetle();
    expect(t.o.hal().tur).toBe('cakisma');
    const ayni = kur(yaz);
    await ayni.o.denetle();
    expect(ayni.o.hal().tur).toBe('tamam');
    const bagsiz = kur(yaz, true);
    bagsiz.baglantiyiKes();
    await bagsiz.o.denetle();
    expect(bagsiz.o.hal().tur).toBe('tamam');
  });
});
