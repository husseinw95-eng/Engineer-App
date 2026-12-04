var C="jamati-v22";
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e)
{e.waitUntil(caches.keys().then(function(k){return
Promise.all(k.filter(function(x){return x!==C}).map(function(x){return
caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request).then(function(res){if(res&&res.status===200&&res.type==="basic"){var c=res.clone();caches.open(C).then(function(cache){cache.put(e.request,c)})}return res})}))});
