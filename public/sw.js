// Aynı alan adındaki diğer sitelerin önbelleğine dokunulmaz.
const ONBELLEK = 'mivida-spor-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((l) =>
        Promise.all(
          l
            .filter((a) => a.startsWith('mivida-spor-') && a !== ONBELLEK)
            .map((a) => caches.delete(a)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);

// İlk ziyarette işçi devreye girmeden yüklenen dosyaları da saklar.
self.addEventListener('message', (e) => {
  const kendi = (u) => typeof u === 'string' && u.startsWith(self.registration.scope);
  if (!Array.isArray(e.data)) return;
  e.waitUntil(
    caches
      .open(ONBELLEK)
      .then((c) => Promise.allSettled(e.data.filter(kendi).map((u) => c.add(u)))),
  );
});

// Sayaç bildirimine dokununca açık uygulamaya dönülür, kapalıysa açılır.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((l) => l.find((c) => c.url.startsWith(self.registration.scope)))
      .then((c) => c?.focus() ?? self.clients.openWindow(self.registration.scope)),
  );
});

async function agdan(istek, tazele = false) {
  // Sayfalar tarayıcının HTTP önbelleğinden değil, sunucuya sorularak gelir; yeni sürüm hemen görünür.
  // Gezinme isteği ayarla kopyalanamaz; aynı adres yeni istekle sorulur.
  const yanit = await fetch(tazele ? new Request(istek.url, { cache: 'no-cache' }) : istek);
  if (yanit.ok) {
    const kopya = yanit.clone();
    await (await caches.open(ONBELLEK)).put(istek, kopya);
  }
  return yanit;
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  // ignoreVary: betik istekleri Origin başlığı taşır, önbelleğe alınırken taşımaz.
  const saklanan = () => caches.open(ONBELLEK).then((c) => c.match(request, { ignoreVary: true }));
  // Adı içerikle değişen dosyalar önce önbellekten, sayfalar önce ağdan gelir.
  e.respondWith(
    request.url.includes('/_astro/')
      ? saklanan().then((y) => y ?? agdan(request))
      : agdan(request, true).catch(async () => (await saklanan()) ?? Response.error()),
  );
});
