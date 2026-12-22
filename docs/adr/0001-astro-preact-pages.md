# ADR-0001: Astro, Preact ve GitHub Pages

- Durum: Kabul edildi · 2026-12-10
- İlgili değişmezler: CLAUDE.md §3 madde 9

## Bağlam
Ücretsiz yayın, hızlı açılış, yüzlerce tarif ve çok etkileşimli takip ekranları gerekiyor. Aynı yığın sahibinin ubigo projesinde çalışıyor.

## Karar
Tarifler Astro ile statik sayfa olur; takip ekranları tek bir Preact uygulamasıdır. Yayın GitHub Actions ile GitHub Pages'e yapılır. Tailwind kullanılmaz: onaylanan tasarım kendi CSS değişkenleriyle çizildi.

## Sonuçlar
Her tarifin paylaşılabilir adresi olur. Sunucu olmadığından kapalı uygulamaya bildirim gönderilemez.

## Reddedilen seçenekler
- Saf JavaScript: yüzlerce tarif sayfası ve tür denetimi elle kurulmalıydı.
- Sunuculu uygulama: barındırma, hesap ve kişisel veri sorumluluğu getirir.
