# ADR-0002: Kullanıcı verisi cihazda durur

- Durum: Kabul edildi · 2026-12-10
- İlgili değişmezler: CLAUDE.md §3 madde 1-4

## Bağlam
Repo herkese açık; beslenme, takviye ve ölçü verisi sağlıkla ilgilidir. Verinin JSON olarak repoda tutulması düşünüldü.

## Karar
Veri tarayıcıda JSON olarak durur. Yedek dosya olarak indirilir; cihazlar arası eşitleme Faz 5'te şifreli gizli Gist ile gelir.

## Sonuçlar
Tarayıcı verisi silinirse yedeksiz veri kaybolur. Alan adı diğer projelerle ortak olduğundan adlar öneklidir.

## Reddedilen seçenekler
- Repoda JSON: herkes görür, git geçmişinde kalır.
- Şifresiz gizli Gist: bağlantıyı bilen okur.
