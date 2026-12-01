importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

// ===== Cache (Service Worker) =====
var C="jamati-v18";
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=="GET"||!(u.origin===location.origin||u.hostname==="www.gstatic.com"))return;
  e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(C).then(function(x){x.put(e.request,c)});return r}).catch(function(){return caches.match(e.request)}));
});

// ===== FCM Background Messages =====
firebase.initializeApp({
  apiKey: "AIzaSyDtjDLj0fYfnBot11EzuyNlj3wuxq_C-6I",
  authDomain: "engineer-app-c672e.firebaseapp.com",
  projectId: "engineer-app-c672e",
  storageBucket: "engineer-app-c672e.firebasestorage.app",
  messagingSenderId: "304111313948",
  appId: "1:304111313948:web:d5881577c6403c32122bd9"
});

var messaging = firebase.messaging();

messaging.onBackgroundMessage(function(payload) {
  var title = payload.notification ? payload.notification.title : "جامعتي";
  var body = payload.notification ? payload.notification.body : "لديك إشعار جديد";
  var options = {
    body: body,
    icon: "icon-192.png",
    badge: "icon-192.png",
    dir: "rtl",
    lang: "ar"
  };
  return self.registration.showNotification(title, options);
});
