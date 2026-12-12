

const CACHE_NAME = "misextras-v2";

const ARCHIVOS = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png"
];


// Instalar el Service Worker
self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ARCHIVOS))
            .then(() => self.skipWaiting())
    );

});

// Eliminar versiones antiguas
self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(nombres => {

            return Promise.all(
                nombres
                    .filter(nombre =>
                        nombre.startsWith("misextras-") &&
                        nombre !== CACHE_NAME
                    )
                    .map(nombre => caches.delete(nombre))
            );

        }).then(() => self.clients.claim())
    );

});

// Permitir el funcionamiento sin Internet
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") return;

    if (new URL(event.request.url).origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        fetch(event.request).catch(async () => {

            const cache = await caches.open(CACHE_NAME);
            const respuesta = await cache.match(event.request);

            if (respuesta) return respuesta;

            if (event.request.mode === "navigate") {
                return cache.match("./index.html");
            }

            return Response.error();

        })
    );

});
