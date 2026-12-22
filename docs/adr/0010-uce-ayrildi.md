# ADR-0010: Mivida üçe ayrıldı

- Durum: Kabul edildi · 2026-12-22
- Yerine geçtiği: ADR-0009'un adres ve depolama öneki maddesi
- İlgili değişmezler: CLAUDE.md §3 madde 1-4

## Bağlam
Tek uygulamada yemek, spor ve ev işleri birikti. Hiçbirine yoğunlaşılamıyordu; her değişiklik ötekileri de etkiliyordu.

## Karar
Üç ayrı uygulama, üç ayrı repo ve adres:

| Uygulama | Kimlik | Kapsam |
|---|---|---|
| Mivida Spor | `mivida-spor` | antrenman, geçmiş, hareket stüdyosu, nefes, takviye, ölçü ve gelişim |
| Mivida Yemek | `mivida-yemek` | öğün planı, mutfak, alışveriş, tarifler, diyet, besin rehberi, su, kilo ve bel |
| Mivida Rutin | `mivida-rutin` | rutinler, takvim, tahliller ve doktor soruları |

- Kimlik `src/lib/kimlik.ts` içindedir; depolama öneki, yedek adı ve Gist dosyası oradan gelir.
- Ortak dosyalar pakete çıkarılmadı, üç repoda kopyadır: `depo.ts`, `gist.ts`, `otoBulut.ts`, `yedekHatirlat.ts`, `useDurum.ts`, `useAdres.ts`, `Kabuk.tsx`, `Ayarlar.tsx`, `Bulut.tsx`, `KurtarmaUyarisi.tsx`. Birinde düzeltilen hata ötekilere de taşınır.
- Uygulama ilk açılışta kendi kaydı yoksa aynı cihazdaki `life-app:durum` kaydını okur, yalnız kendi alanlarını kopyalar. Eski kayıt değiştirilmez ve silinmez. Eski yedek dosyası da yüklenebilir.
- Yedek dosyasında uygulamanın kimliği yazar; başka uygulamanın yedeği reddedilir.

## Sonuçlar
- Tek "Bugün" listesi ve ortak takvim yoktur. Azalan takviye ya da rutin malzemesi alışveriş listesine kendiliğinden düşmez.
- Kilo hem Spor'da hem Yemek'te ayrı tutulur.
- iPhone'da ana ekrana eklenen uygulamaların deposu ayrıdır; veri orada eski uygulamadan alınan yedek dosyasıyla taşınır.
- Bulut yedeği her uygulamada yeniden bağlanır; anahtar kopyalanmaz.

## Reddedilen seçenekler
- Tek repoda üç uygulama: istenen, her işin kendi klasörü ve reposu olmasıydı.
- Ortak kod paketi: üç küçük uygulama için sürüm ve yayın yükü getirir.
- Tek uygulamada bölüm kapatmak: denenmişti, karmaşıklığı azaltmadı.
