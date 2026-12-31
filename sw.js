/* V-OPS Beta · service worker: deixa o Beta funcionar sem internet.
   Tenta a internet primeiro; offline, usa só a cópia guardada pelo próprio Beta, nunca a do V-Ops de produção.
   Para forçar atualização em todos os aparelhos, troque o número SÓ em versao.js. */
importScripts('versao.js');
const VERSAO = 'v-ops-' + self.VOPS_VERSAO;
const CACHE = 'vops-beta-' + VERSAO;
const ARQUIVOS = ['./', './index.html', './beta-isolamento.js', './versao.js', './preposto.js', './vops-diagnostics.js', './v-drops.js', './desembarque-imagem.js', './planilha-operacional.js', './vops-cloud.js', './firebase-config.js', './manifest.webmanifest', './splash-poster.jpg', './splash-bg.jpg', './apple-touch-icon-v2.png', './favicon-64-v2.png', './icon-192-v2.png', './icon-512-v2.png', './icon-maskable-192-v2.png', './icon-maskable-512-v2.png', './pdf.min.mjs', './pdf.worker.min.mjs'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('vops-beta-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (/\.mp4$/i.test(u.pathname)) return; // vídeo de abertura: o navegador cuida (pedidos Range)
  e.respondWith(
    fetch(r)
      .then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; })
      .catch(() => caches.open(CACHE).then(x => x.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? x.match('./index.html') : Response.error()))))
  );
});
