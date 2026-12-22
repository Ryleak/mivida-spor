# Mivida Spor

Antrenman programını, setleri ve ağırlıkları, takviyeleri ve vücut ölçülerini takip eden site. Hareketleri üç boyutlu gösterir. Telefona uygulama gibi kurulur, internetsiz açılır.

Yayın adresi: https://ryleak.github.io/mivida-spor/

- Hesap ve sunucu yoktur; veriler kullanıcının kendi cihazında durur.
- Eski Mivida'nın üçe ayrılmasıyla oluştu ([karar](docs/adr/0010-uce-ayrildi.md)). Aynı tarayıcıda eski kayıt varsa ilk açılışta kendi bölümünü kopyalar.
- Astro, Preact ve TypeScript ile yazılır, GitHub Pages'te yayımlanır.

## Geliştirme

Node 22.23.4+ ve pnpm 12 gerekir.

```
pnpm install
pnpm dev      # http://localhost:4321
pnpm check    # lint, biçim, tür, test, derleme
```

Yol haritası: [docs/PLAN.md](docs/PLAN.md) · Kararlar: [docs/adr/](docs/adr/README.md)
