# mivida-spor çalışma kuralları

Bu dosya bağlayıcıdır. Değişmezler (§3) yalnız ADR ile değişir.
Yol haritası: [docs/PLAN.md](docs/PLAN.md) · Kararlar: [docs/adr/](docs/adr/README.md) · Tehdit modeli: [docs/tehdit-modeli.md](docs/tehdit-modeli.md)

## 1. Amaç

Antrenman, takviye ve ölçü takibi. Önce sahibi kullanır, sonra herkese açılır.

Akış: program → bugünün antrenmanı → seti bitir, dinlen → geçmiş ve gelişim. İdmanda kilo ve tekrar sorulmaz. → ADR-0011

Kardeş uygulamalar: Mivida Spor, Mivida Yemek, Mivida Rutin (ADR-0010). Ortak dosyada düzeltilen hata ötekilere de taşınır.

## 2. Yığın (sürüm değişikliği = ADR)

Astro 7 (statik), Preact 11, three.js, TypeScript 6, zod 4, Vitest 5, pnpm 12. Yayın: GitHub Actions ile GitHub Pages. → ADR-0001

## 3. Değişmezler

**Veri (ADR-0002)**
1. Kullanıcının verisi kendi cihazında durur. Repoya kişisel program, ölçü ya da takviye girmez; yalnız genel hareket bilgisi ve hazır programlar girer.
2. Cihazdan dışarı çıkan yedek ya dosya olarak indirilir ya da kullanıcının kendi GitHub hesabındaki gizli Gist’e gider; başka yere gitmez. → ADR-0006
3. Okunamayan kayıt silinmez; kurtarma anahtarına taşınır.
4. Bütün depolama ve önbellek adları `mivida-spor` önekini taşır (`src/lib/kimlik.ts`); alan adı diğer projelerle ortaktır.

**İçerik (ADR-0007, ADR-0008)**
5. Hazır programlar ve hareket bilgisi geneldir; kişinin ağırlığı ya da ölçüsü yazılmaz.
6. Hareket bilgisi makaleden kopyalanmaz, kendi cümlemizle özetlenir ve kaynağı yazılır.

**Güvenlik**
7. Ham HTML basılmaz, dış betik yüklenmez; içerik güvenlik politikası her sayfada vardır. → ADR-0001

## 4. Kod kuralları

- Kod adları ve yorumlar Türkçe (ASCII); arayüz metni sade Türkçe.
- İş mantığı `src/lib/` altında saf fonksiyon ve testli; ekranlar `src/uygulama/`; genel bilgi de `src/lib/` altındadır.
- Her iç bağlantı `yol()` ile yazılır (site alt klasörde yayımlanır).
- Renkler yalnız `src/stil/tema.css` değişkenlerinden gelir; açık ve koyu tema birlikte sınanır.
- Hiçbir öğe başka bir öğenin ya da içeriğin üstüne binmez: yüzen düğme, yüzen bildirim ve taşan alan yasaktır. Sabit kalması gereken şey alt çubuğun (`.alt`) ya da pencerenin opak başlık ve alt çubuğunun (`.alt-cubuk`) içine, akışta yer kaplayarak konur. Her ekran 320 ve 375 px genişlikte sınanır; iPhone Safari’nin yerel form alanları dahil.
- **Ekran standardı (bütün ekranlar, yeni yazılanlar dahil):** sıkı ve telefona göre.
  - Başlıklar, büyük rakamlar ve ana düğmeler `Barlow Condensed`, gövde `Inter Variable` (ikisi de yerel paketli). Boy yalnız `tema.css` ölçeğinden gelir (`--y-xs` … `--y-xxl`, idman halkasında `--y-sayac`); CSS'e piksel boy yazılmaz, `stil.test.ts` durdurur. Form alanı en az 16 px (iPhone yakınlaştırmasın).
  - Kenar boşluğu `--kenar`, kutu içi `--ic`, kutular arası `--ara`, köşe `--kose`. İlk ekranda asıl iş ve ana düğme, kaydırmadan görünür.
  - Gün seçimi her yerde `GunSec` hafta şerididir: kartta gün adı ve o gün ne olduğu yazar.
  - Liste öğesi karttır (`Kart`, `.kartlar`, `.is`): dokununca kendi sayfası açılır, yerinde aşağı doğru açılmaz. Geri bağlantısı ve telefonun geri hareketi listeye döner; adres `adresYap` ile kurulur. Sayfada asıl düğme en üsttedir.
  - Sayısal özet `.makrolar` kutucukları; zaman içindeki değişim `Gelişim` ekranındadır.
- Dokunma alanı en az 44 px, kontrast WCAG AA. Sık yapılan iş en çok iki dokunuş.
- Commit: `faz-N: kısa açıklama`.
- Faz bitti: `pnpm check` yeşil, tarayıcıda iki temada gezildi, PLAN kutuları işaretli, onay alındı.

## 5. Komutlar

`pnpm dev` · `pnpm check` (hepsi) · `pnpm test` · `pnpm lint` · `pnpm typecheck` · `pnpm build` · `pnpm preview`

## 6. Çalışma kuralları

- Kişisel program metinleri `kisisel/` klasöründedir; yalnız yerelde durur.
- İş bir dalda yapılır; ana dala birleştirme canlıya yayın demektir ve onay ister.
- `onizleme/`, `kisisel/`, `uygulama-benzet/`, `mak-idman/`, `mak-olcum/` ve `makale/` yereldir, repoya girmez.

## 7. İlerideki fikirler (henüz karar verilmedi)

- **Mobil uygulama:** En son aşamada (kullanıcı istediğinde) web/PWA yerine veya yanında yerel/hibrit mobil uygulama yapmanın mantıklı olup olmadığı, insanların işine ne kadar yarayacağı ve nasıl bir mimariyle yapılacağı birlikte tartışılacak; kullanıcı işaret vermeden bu işe girilmez.
