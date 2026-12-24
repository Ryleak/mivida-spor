import { expect, it } from 'vitest';

const dosyalar = import.meta.glob<string>('./*.css', {
  eager: true,
  query: '?raw',
  import: 'default',
});

it.each(Object.entries(dosyalar))('%s yazı boyunu yalnız ölçekten alır', (_, css) => {
  const boylar = [...css.matchAll(/font-size:\s*([^;]+);/g)].map((m) => m[1] ?? '');
  // Dosya boş okunursa sınama geçmiş sayılmasın.
  expect(boylar.length).toBeGreaterThan(0);
  const izinli = /^var\(--y-(xs|s|m|govde|l|xl|xxl|sayac)\)$/;
  expect(boylar.filter((b) => !izinli.test(b))).toEqual([]);
});
