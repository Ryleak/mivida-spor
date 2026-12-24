# ADR-0012: Öteki cihazın kaydı sormadan alınır

- Durum: Kabul edildi · 2026-12-24
- Yerine geçtiği: ADR-0006'nın “bulutta görülmemiş kayıt varsa sorulur” maddesi, yalnız aşağıdaki durumda
- İlgili değişmezler: CLAUDE.md §3 madde 2, 3

## Bağlam
Telefon ve bilgisayar birlikte kullanılınca her geçişte “Hangisi kalsın?” soruluyordu. Bu cihazda gönderilmemiş değişiklik yokken sorunun tek doğru cevabı buluttakidir.

## Karar
Uygulama açılınca ya da ona dönülünce bulutta yeni kayıt varsa ve bu cihazda gönderilmemiş değişiklik yoksa buluttaki kayıt kendiliğinden alınır, kısa bir bildirim çıkar. Şu durumlarda eskisi gibi sorulur: bu cihazda bekleyen değişiklik varsa, cihaz son bulut sürümünü bilmiyorsa (yeni bağlanan ya da yerel kaydı bozulan cihaz), buluttaki kayıt okunamıyorsa ya da boş olup cihazdaki dolu ise. Yalnız ayar ya da örnek veri taşıyan kayıt boş sayılır.

## Sonuçlar
- Aynı karar Mivida Rutin’de ADR-0014’tür; ortak dosyalar üç uygulamada aynı kalır.
- Aynı anda iki cihazda değişiklik yapılırsa yine sorulur; kayıtlar birleştirilmez.
- Alınan kaydın “Geri al” düğmesi yoktur; eski sürümler Gist geçmişinde durur.

## Reddedilen seçenekler
- İki kaydı gün gün birleştirmek: silinen kayıtlar geri gelirdi, silinenlerin de saklanması gerekirdi.
