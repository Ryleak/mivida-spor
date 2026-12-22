// Sayfa çizilmeden çalışır; yanlış temayla açılıp titremesin.
(() => {
  const koyuMu = matchMedia('(prefers-color-scheme: dark)');
  const uygula = () => {
    let tema = null;
    try {
      tema = localStorage.getItem('mivida-spor:tema');
    } catch {
      // Depolama kapalıysa cihazın teması kullanılır.
    }
    if (tema !== 'acik' && tema !== 'koyu') tema = koyuMu.matches ? 'koyu' : 'acik';
    document.documentElement.dataset.tema = tema;
    // Telefonun üst çubuğu sayfa zeminiyle aynı renkte olsun (tema.css --bg).
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tema === 'koyu' ? '#0e0e10' : '#fafafa');
  };
  uygula();
  // Seçim "Cihaz" ise telefon akşam koyuya geçince uygulama da geçer.
  koyuMu.addEventListener('change', uygula);
  // Ayarlar'da tema değişince (src/uygulama/tema.ts).
  addEventListener('mivida-tema', uygula);
})();
