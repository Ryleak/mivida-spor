const HESAPLAR = [
  {
    ad: 'LinkedIn',
    href: 'https://www.linkedin.com/in/muhammed-ak',
    ikon: 'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM7.5 10.5V17M7.5 7v.01M11.5 17v-6.5M11.5 13.5a2.5 2.5 0 0 1 5 0V17',
  },
  {
    ad: 'Instagram',
    href: 'https://www.instagram.com/muhammmedak',
    ikon: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17 7v.01',
  },
] as const;

/** Siteyi yapanın adı ve hesapları; içeriğin sonunda, akışta durur. */
export default function AltBilgi() {
  return (
    <footer class="alt-bilgi">
      <span class="soluk">Muhammed AK</span>
      {HESAPLAR.map((h) => (
        <a key={h.ad} href={h.href} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={h.ikon} />
          </svg>
          {h.ad}
        </a>
      ))}
    </footer>
  );
}
