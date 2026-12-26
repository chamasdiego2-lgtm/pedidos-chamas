var V="pedidos-v32",F=["./","index.html","config.js","shim.js","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(r,{cache:"no-cache"}).then(function(x){var c=x.clone();caches.open(V).then(function(ca){ca.put(r,c)});return x}).catch(function(){return caches.match(r).then(function(m){return m||caches.match("index.html")})}))});
