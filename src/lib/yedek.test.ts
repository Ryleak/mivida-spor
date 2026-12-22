import { describe, expect, it } from 'vitest';
import { UYGULAMA } from './kimlik';
import { bulutaYaz, buluttanOku, BulutYeniHatasi, surumuUnut } from './gist';

/** Bellekte duran sahte Gist sunucusu. */
function sahteGithub() {
  let gist: { id: string; updated_at: string; files: Record<string, unknown> } | null = null;
  let n = 0;
  const getir = ((adres: string, s: RequestInit = {}) => {
    if (s.method) {
      const govde = JSON.parse(s.body as string) as { files: Record<string, unknown> };
      gist = { id: 'g1', updated_at: `t${++n}`, files: govde.files };
      return Promise.resolve(Response.json(gist));
    }
    if (adres.includes('?')) return Promise.resolve(Response.json(gist ? [gist] : []));
    return Promise.resolve(gist ? Response.json(gist) : new Response('', { status: 404 }));
  }) as typeof fetch;
  return getir;
}

describe('bulut yedeği', () => {
  it('yazar, başka cihazdan bulur, habersiz ezmez', async () => {
    const getir = sahteGithub();
    await expect(buluttanOku({ anahtar: 'a' }, getir)).rejects.toThrow('bulunamadı');
    const bir = await bulutaYaz({ anahtar: 'a' }, 'x1', false, getir);
    expect(bir).toEqual({ anahtar: 'a', id: 'g1', surum: 't1' });

    await expect(bulutaYaz({ anahtar: 'a' }, 'x2', false, getir)).rejects.toThrow(BulutYeniHatasi);
    const iki = await buluttanOku({ anahtar: 'a' }, getir);
    expect(iki.icerik).toBe('x1');
    await bulutaYaz(iki.ayar, 'x2', false, getir);
    await expect(bulutaYaz(bir, 'x3', false, getir)).rejects.toThrow(BulutYeniHatasi);
    await bulutaYaz(bir, 'x3', true, getir);
    expect((await buluttanOku(bir, getir)).icerik).toBe('x3');
  });

  it('yerel kayıt bozulunca sürüm unutulur, dolu yedek habersiz ezilmez', async () => {
    const getir = sahteGithub();
    const ayar = await bulutaYaz({ anahtar: 'a' }, 'dolu', false, getir);
    const unutan = surumuUnut(ayar);
    expect(unutan).toEqual({ anahtar: 'a', id: 'g1' });
    await expect(bulutaYaz(unutan, 'boş', false, getir)).rejects.toThrow(BulutYeniHatasi);
    expect((await buluttanOku(unutan, getir)).icerik).toBe('dolu');
  });

  it('kayıt sırasında kapanıp sürümü öğrenemeyen cihaz kendi yazdığını çakışma saymaz', async () => {
    const getir = sahteGithub();
    const eski = await bulutaYaz({ anahtar: 'a' }, '{"surum":1}', false, getir);
    await bulutaYaz(eski, '{"surum":1,"su":{"bardak":330,"hedef":2000}}', false, getir);
    const ayni = '{"su":{"hedef":2000,"bardak":330},"surum":1}';
    expect((await bulutaYaz(eski, ayni, false, getir)).surum).toBe('t2');
    await expect(bulutaYaz(eski, '{"surum":1}', false, getir)).rejects.toThrow(BulutYeniHatasi);
  });

  it('büyük yedeğin tamamını anahtar göndermeden ham adresinden okur', async () => {
    const ham = `https://gist.githubusercontent.com/x/raw/${UYGULAMA.id}.json`;
    const istekler: { adres: string; secenek: RequestInit }[] = [];
    const kur = (raw_url: string) =>
      ((adres: string, secenek: RequestInit = {}) => {
        istekler.push({ adres, secenek });
        if (adres === ham) return Promise.resolve(new Response('tamamı'));
        const files = { [`${UYGULAMA.id}.json`]: { content: 'tam', truncated: true, raw_url } };
        return Promise.resolve(Response.json({ id: 'g1', updated_at: 't1', files }));
      }) as typeof fetch;
    const ayar = { anahtar: 'a', id: 'g1' };
    expect((await buluttanOku(ayar, kur(ham))).icerik).toBe('tamamı');
    expect(istekler.at(-1)?.secenek.headers).toBeUndefined();
    await expect(buluttanOku(ayar, kur('https://baska.example/x'))).rejects.toThrow('tamamı');
  });

  it('geri okunamayacak kadar büyük yedeği yazmaz', async () => {
    const buyuk = 'ğ'.repeat(5 * 1024 * 1024 + 1);
    await expect(bulutaYaz({ anahtar: 'a' }, buyuk, false, sahteGithub())).rejects.toThrow('10 MB');
  });

  it('geçersiz anahtarı söyler', async () => {
    const getir = (() =>
      Promise.resolve(new Response('', { status: 401 }))) as unknown as typeof fetch;
    await expect(buluttanOku({ anahtar: 'a' }, getir)).rejects.toThrow('anahtarı geçersiz');
  });
});
