/* Relative-path PWA cache for Bonjour La France — school boards */
var CACHE='blf-board-v6';
var PRECACHE=[
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/base.css',
  './assets/css/board.css',
  './assets/js/compat.js',
  './assets/js/slides.js',
  './assets/js/audiomap.js',
  './assets/js/app.js',
  './assets/js/vimg.js',
  './assets/js/arcade.js',
  './assets/js/bookview.js',
  './assets/js/board.js',
  './assets/fonts/LVAr.woff',
  './assets/fonts/LVFr.woff',
  './assets/img/logo.webp',
  './assets/img/cover.webp',
  './assets/img/cover.thumb.webp'
];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(PRECACHE).catch(function(){}); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req=e.request;
  if(req.method!=='GET') return;
  var url=new URL(req.url);
  if(url.origin!==location.origin) return;
  var path=url.pathname;
  var isAsset=/\/assets\/(book|audio|img|flex-img|sim)\//.test(path);
  if(isAsset){
    e.respondWith(caches.open(CACHE).then(function(c){
      return c.match(req).then(function(hit){
        if(hit) return hit;
        return fetch(req).then(function(res){
          if(res && res.ok) c.put(req, res.clone());
          return res;
        });
      });
    }));
    return;
  }
  e.respondWith(fetch(req).then(function(res){
    if(res && res.ok){
      var copy=res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); });
    }
    return res;
  }).catch(function(){ return caches.match(req).then(function(hit){ return hit||caches.match('./index.html'); }); }));
});
