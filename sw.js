// Service worker: salva il gioco sul dispositivo, così l'app funziona anche senza internet.
// Con la rete prova sempre a scaricare la versione più recente; senza rete usa la copia salvata.
// Se aggiungi un file al gioco, aggiungilo anche a FILE e cambia il numero di VERSIONE.

const VERSIONE = "esercitiamoci-v1";
const FILE = [
  "./",
  "index.html",
  "file.css",
  "manifest.webmanifest",
  "icone/favicon.svg",
  "icone/icona-192.png",
  "icone/icona-512.png",
  "icone/icona-mascherabile-512.png",
  "icone/apple-touch-icon.png"
];

// Installazione: salva tutti i file del gioco
self.addEventListener("install", evento => {
  evento.waitUntil(caches.open(VERSIONE).then(cache => cache.addAll(FILE)));
  self.skipWaiting();
});

// Attivazione: cancella le copie delle versioni precedenti
self.addEventListener("activate", evento => {
  evento.waitUntil(
    caches.keys()
      .then(nomi => Promise.all(nomi.filter(nome => nome !== VERSIONE).map(nome => caches.delete(nome))))
      .then(() => self.clients.claim())
  );
});

// Richieste: prima la rete (e aggiorna la copia), poi la copia salvata
self.addEventListener("fetch", evento => {
  const richiesta = evento.request;
  // I link esterni, per esempio alle fonti, passano senza essere salvati
  if (richiesta.method !== "GET" || new URL(richiesta.url).origin !== self.location.origin) return;

  evento.respondWith(
    fetch(richiesta)
      .then(risposta => {
        if (risposta.ok) {
          const copia = risposta.clone();
          caches.open(VERSIONE).then(cache => cache.put(richiesta, copia));
        }
        return risposta;
      })
      .catch(() => caches.match(richiesta, { ignoreSearch: true })
        .then(salvata => salvata || caches.match("index.html")))
  );
});
