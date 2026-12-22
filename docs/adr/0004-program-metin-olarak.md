# ADR-0004: Program metin olarak saklanır

- Durum: Kabul edildi · 2026-12-10
- İlgili değişmezler: CLAUDE.md §3 madde 1

## Bağlam

Öğün, antrenman ve takviye programı sık değişir; değiştirmek, günü kopyalamak ve başka yerden yapıştırmak telefonda hızlı olmalıdır. Programlar kişiden kişiye çok farklıdır.

## Karar

Her günün öğün ve antrenman programı ile takviye programı, kullanıcının yazdığı düz metin olarak saklanır. Ekranlar metni her seferinde `src/lib/program.ts` ile okur. O gün yapılanlar (yenen öğün, set, ağırlık, alınan takviye) programdan ayrı, tarihe göre tutulur.

## Sonuçlar

- Ekleme, silme, sıralama, kopyalama ve yapıştırma tek metin alanıyla yapılır.
- Okuma kuralı değişince eski programlar yeni kuralla okunur; kural testle korunur.
- O gün yapılanlar öğün ve hareket adıyla eşleşir; gün içinde ad değişirse o günün işareti boşa düşer.

## Reddedilen seçenekler

- Alan alan form: her hareket için beş altı dokunuş ister, yapıştırılamaz.
