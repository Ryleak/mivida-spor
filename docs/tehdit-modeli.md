# Tehdit modeli

Varlık: cihazdaki sağlıkla ilgili kişisel veri. Sunucu yoktur. Güven sınırı tarayıcıdır.

| Tehdit | Önlem | Durum |
|---|---|---|
| Kişisel verinin repoya girmesi | `kisisel/` ve `onizleme/` yok sayılır; repoda yalnız genel içerik | Var |
| Zararlı betik | İçerik güvenlik politikası (`blob:` yalnız ses için), ham HTML yasağı, dış betik yok | Var |
| Bozuk ya da yabancı yedek dosyası | Şema denetimi, üzerine yazmadan onay | Var |
| Aynı alan adındaki başka projenin veriyi okuması | Yalnız ad öneki; gerçek ayrım için ayrı alan adı gerekir | Açık risk |
| Tarayıcı verisinin silinmesi | Yedek indirme | Var |
| Gist anahtarının ele geçmesi | Yalnız `gist` yetkili anahtar | Açık risk: veri şifresiz, anahtar ortak alan adında durur (ADR-0006) |
| Gist bağlantısının başkasına geçmesi | Gizli Gist, arayüzde uyarı | Açık risk: bağlantıyı bilen okur (ADR-0006) |
