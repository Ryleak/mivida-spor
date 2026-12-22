import { describe, expect, it } from 'vitest';
import { surumBul, yeniSurumVar } from './surum';

describe('sürüm', () => {
  it('uygulama dosyasının adını bulur', () => {
    const html =
      '<body><astro-island uid="x" component-url="/uygulama/_astro/Uygulama.AB12.js" client="only"></astro-island>';
    expect(surumBul(html)).toBe('/uygulama/_astro/Uygulama.AB12.js');
    expect(surumBul('<html>bakım</html>')).toBeNull();
  });

  it('yalnız iki ad da biliniyor ve farklıysa yeniler', () => {
    expect(yeniSurumVar('/a.js', '/b.js')).toBe(true);
    expect(yeniSurumVar('/a.js', '/a.js')).toBe(false);
    expect(yeniSurumVar('/a.js', null)).toBe(false);
    expect(yeniSurumVar(null, '/b.js')).toBe(false);
  });
});
