/* Daily Organic service worker: network-first page, cache fallback. */
var CACHE="daily-organic-v1";
var SHELL=["./","./index.html","./manifest.webmanifest"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}).catch(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.map(function(k){return k===CACHE?null:caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
 var req=e.request;if(req.method!=="GET")return;
 var url;try{url=new URL(req.url)}catch(err){return}
 if(url.origin!==self.location.origin)return;
 if(req.mode==="navigate"){
  e.respondWith(fetch(req).then(function(res){var copy=res.clone();caches.open(CACHE).then(function(c){c.put("./index.html",copy)});return res})
  .catch(function(){return caches.match("./index.html").then(function(h){return h||caches.match("./")})}));
  return;
 }
 e.respondWith(caches.match(req).then(function(hit){
  var net=fetch(req).then(function(res){if(res&&res.ok){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(req,copy)})}return res}).catch(function(){return hit});
  return hit||net;
 }));
});
