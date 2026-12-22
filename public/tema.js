// Sayfa çizilmeden çalışır; yanlış temayla açılıp titremesin.
(() => {
  let tema = null;
  try {
    tema = localStorage.getItem('mivida-spor:tema');
  } catch {
    // Depolama kapalıysa cihazın teması kullanılır.
  }
  if (tema !== 'acik' && tema !== 'koyu')
    tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik';
  document.documentElement.dataset.tema = tema;
  // Telefonun üst çubuğu sayfa zeminiyle aynı renkte olsun (tema.css --bg).
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', tema === 'koyu' ? '#0e0e10' : '#fafafa');
})();
