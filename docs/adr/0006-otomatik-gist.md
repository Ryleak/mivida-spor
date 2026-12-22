# ADR-0006: Bulut yedeği otomatik ve parolasız

- Durum: Kabul edildi · 2026-12-11
- Yerine geçtiği: ADR-0005
- İlgili değişmezler: CLAUDE.md §3 madde 2

## Bağlam
Parolayla şifreli, elle başlatılan yedek kullanılmadı: parola her açılışta yeniden isteniyor, kayıt unutuluyordu. Uygulamanın sahibi parola istemedi ve her değişikliğin kendiliğinden kaydedilmesini istedi.

## Karar
Yedek, kullanıcının kendi GitHub hesabında gizli Gist olarak şifresiz durur (`mivida-spor.json`). Bağlantı yalnız GitHub anahtarıyla kurulur. Her değişiklikten 4 saniye sonra, uygulamadan çıkarken de hemen kaydedilir. Bulutta cihazın görmediği bir kayıt varsa otomatik kayıt durur ve kullanıcıya hangisinin kalacağı sorulur; sessizce ezilmez.

## Sonuçlar
- Gist bağlantısını bilen biri içeriği okuyabilir; arayüz bunu söyler ve bağlantıyı paylaşmamasını ister.
- GitHub anahtarı ele geçerse veri de okunur. Anahtar yalnız `gist` yetkisiyle istenir.
- İnternet yoksa kayıt; internet gelince, uygulamaya dönünce, yeniden açılınca, bir sonraki değişiklikte ya da "Şimdi kaydet" ile yeniden denenir (2026-12-16).
- Yerel kayıt eksik ya da bozuk okunursa cihaz bulut sürümünü unutur; buluttaki kayıt ancak kullanıcı seçerse değişir (2026-12-16).
- 1 MB'ı geçen yedek GitHub'ın ham adresinden okunur; bunun için içerik güvenlik politikası `https://gist.githubusercontent.com` adresine de izin verir. Bu isteğe anahtar eklenmez. 10 MB üstü yazılmaz (2026-12-16).

## Reddedilen seçenekler
- Parolanın cihazda bir kez girilip saklanması: veri şifreli kalırdı; sahibi parola istemedi.
