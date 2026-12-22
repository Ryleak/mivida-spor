# ADR-0005: Cihazlar arası yedek şifreli Gist ile

- Durum: Yerini ADR-0006 aldı · 2026-12-11
- İlgili değişmezler: CLAUDE.md §3 madde 1, 2, 9

## Bağlam
Telefon ve bilgisayar arasında veri taşımak için dosya indirmek zahmetlidir. Sunucu kurulmayacak; veri sağlıkla ilgilidir.

## Karar
Yedek, kullanıcının parolasıyla tarayıcıda şifrelenir (PBKDF2-SHA-256 600.000 tur, AES-256-GCM) ve kullanıcının kendi GitHub hesabında gizli Gist olarak durur. Eşitleme elle başlatılır. Bulutta cihazın görmediği bir sürüm varsa üzerine yazmadan sorulur. İçerik güvenlik politikası bağlantı için yalnız `https://api.github.com` adresine açılır.

## Sonuçlar
- Parola hiçbir yerde saklanmaz; unutulursa yedek açılamaz.
- GitHub anahtarı tarayıcıda durur. Aynı alan adındaki diğer siteler onu okuyabilir; bu yüzden yalnız Gist yetkisi verilmesi istenir.
- Gist geçmişinde eski şifreli sürümler kalır.

## Reddedilen seçenekler
- Kendiliğinden eşitleme: iki cihazın verisini sessizce ezebilir.
- Parolayı saklamak: anahtarla aynı yerde durursa şifrelemenin anlamı kalmaz.
