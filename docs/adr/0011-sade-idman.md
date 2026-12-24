# ADR-0011: İdmanda yalnız set sayılır, sayaç kilit ekranında ses dosyasıyla sürer

- Durum: Kabul edildi · 2026-12-24
- İlgili değişmezler: CLAUDE.md §3 madde 1, 3, 7

## Bağlam
Her sette kilo ve tekrar sormak idman ekranını kalabalıklaştırıyordu; sahibi girmediğini, yalnız set işaretleyip sayaca bakmak istediğini söyledi. Sayacın telefon kilitliyken de haber vermesi istendi. iPhone'da web uygulaması ileri bir saate bildirim kuramaz; sunucudan gönderilen bildirim ise sunucusuz yapıya uymaz (ADR-0001). Ekran kilitlenince zamanlayıcı durur, çalan ses dosyası sürer (iOS 15.4 ve sonrası).

## Karar
- İdman ekranında tek hareket, tek halka ve tek büyük düğme vardır. Set yalnız sayı olarak yazılır; hareket bitince sıradakine geçilir, son set geri alınabilir.
- Kilo, isteyen için hareketin kalıcı notuna ya da program metnine yazılır.
- Ağırlık geçmişi, rekor ve tahmini güç ekranları kalktı. Eski kayıttaki `kg`, `setKg` ve `tekrar` alanları silinmez; o günün sayfasında okunur.
- İdman sürerken ekran varsayılan olarak açık kalır.
- "Kilitliyken de çal" açıksa dinlenme, cihazda üretilen ve sonunda çalan bir ses dosyasıdır. Bunun için politikaya `media-src 'self' blob:` eklendi. Çalan müziği durdurabildiğinden kapalı gelir.
- "Süre dolunca bildirim" izni yalnız ayardan, dokununca istenir; bildirim cihazdan dışarı çıkmaz.

## Sonuçlar
- Ağırlık artışı uygulamada izlenmez.
- iPhone'da kilitliyken haber, ancak ses dosyası çalarken gelir. Müziği kesmeden kesin bildirim yerel uygulama ister.

## Reddedilen seçenekler
- Kilo girişini ayarla açılır yapmak: iki ayrı idman ekranı bakımı ister, istenmedi.
- Sunucudan bildirim: hesap, sunucu ve kişisel veri sorumluluğu getirir.
