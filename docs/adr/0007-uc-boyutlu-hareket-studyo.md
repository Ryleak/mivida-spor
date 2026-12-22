# ADR-0007: Üç Boyutlu Hareket Formu ve Nefes Stüdyosu (Three.js)

- **Durum:** Kabul edildi
- **Tarih:** 2026-12-14

## Bağlam

Spor modülünde hareketlerin doğru başlangıç-bitiş pozisyonlarını, tempo sürelerini (eksantrik, izometrik duraklama, konsantrik, tekrar arası es) ve nefes eşzamanlamasını göstermek için etkileşimli bir üç boyutlu görüntüleyici gerekiyor.

## Karar

- `three` (ve geliştirme türü `@types/three`) yerel npm paketi olarak eklenir; dış CDN kullanılmaz.
- Üç boyutlu sahne bileşeni dinamik `import('three')` ile tembel yüklenir; böylece Bugün, Mutfak, Öğün ve Tarifler ekranlarının başlangıç paket boyutu etkilenmez.
- İskelet modeli (`public/modeller/Xbot.glb`) gömülü doku içermez ve uygulama kök yolundan (`yol('modeller/Xbot.glb')`) yüklenir; mevcut katı İçerik Güvenliği Politikası (CSP) gevşetilmez.
- Hareket kataloğu ve hazır 4 günlük bilimsel hipertrofi şablonları tamamen genel içeriktir; kişisel ölçü, tahlil ya da kullanıcı adı repoya girmez (ADR-0002).

## Sonuçlar

- 24 temel hareketin 360° döndürülebilir, adım adım durdurulabilir ve aktif kas vurgulayan üç boyutlu animasyonu çevrimdışı (PWA) olarak çalışır.
- `pnpm check` ve `pnpm audit --audit-level=high` kapıları korunur.
