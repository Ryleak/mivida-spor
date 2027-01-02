# ADR-0008: Kas modelli hareket stüdyosu çerçevede açılır

- **Durum:** Kabul edildi
- **Tarih:** 2026-12-15
- **İlgili:** ADR-0001, ADR-0007

## Bağlam

Ayrı repodaki form-studyo, 24 hareketi ayrı ayrı boyanan kaslarla ve tempo fazlarıyla gösteriyor. Kullanıcı buna uygulamadan çıkmadan erişmek istiyor. Stüdyo aynı alan adında yayımlanıyor (`/form-studyo/`).

## Karar

- `#studyo/<hareket-id>` ekranı `/form-studyo/?gomulu=acik|koyu#<hareket-id>` adresini çerçevede açar. Adres site köküne göredir; içerik güvenlik politikası (`default-src 'self'`) gevşetilmez.
- Stüdyo açtığı hareketin kimliğini `postMessage` ile bildirir. İleti yalnız aynı kaynaktan, o çerçeveden ve bilinen kimliklerden biriyse kabul edilir.
- Kullanıcı verisi stüdyoya gönderilmez.
- Stüdyo 15 saniyede açılmazsa ya da internet yoksa ADR-0007'deki gösterim açılır; o çevrimdışı çalışır.
- `hip_abduction/ice` aynı sahnenin içe sıkıştırma yönüdür; adında yalnız adduction geçen hareket bununla açılır. Bildirilen kimlik iki yönde de `hip_abduction`'dır.
- Isınma ve soğuma satırı, günün alt ya da üst oluşuna göre stüdyonun hazır sırasını açar (form-studyo ADR-0008). İdman sonu satırları (kalça açma, kalça ve gövde, pelvik taban, yürüyüş) kendi sahnesini açar (form-studyo ADR-0009). “Hızlı ısınma” satırı günün türüne bakmadan `sira_hizli_isinma` sırasını açar (form-studyo ADR-0010). Bu sahnelerin çevrimdışı karşılığı yoktur; internet yoksa bunu söyler.

## Sonuçlar

- Model ve animasyon tek yerde durur; CC BY-SA atfı stüdyonun içinde görünür.
- Stüdyo aynı alan adında olduğu için bu uygulamanın depolamasına teknik olarak erişebilir. Bu çerçeveden önce de geçerliydi; iki repo da aynı kişinindir.
- Adres ve ileti biçimi iki repo arasında sözleşmedir (form-studyo ADR-0006).

## Reddedilen seçenekler

- Dışarıya bağlantı: telefonda uygulamadan çıkarıyor.
- Modeli bu repoya kopyalamak: iki kopya ayrışır, açılış paketi büyür.
