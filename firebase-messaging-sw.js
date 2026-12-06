/* Kickly phone notifications (Team Chat) */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
firebase.initializeApp({apiKey:"AIzaSyBtnSAdKi5FrMWT3mkcW1_LhH7oxUrMKyk",authDomain:"ama-hub-6f6fc.firebaseapp.com",projectId:"ama-hub-6f6fc",storageBucket:"ama-hub-6f6fc.firebasestorage.app",messagingSenderId:"262017412707",appId:"1:262017412707:web:cfb3fe0d180cbdf9819256"});
const messaging = firebase.messaging();
messaging.onBackgroundMessage((p) => {
  const d = p.data || {};
  return self.registration.showNotification(d.title || "Kickly", { body: d.body || "", icon: "logo-192.png", badge: "badge-96.png", tag: d.k || "ama", renotify: true, data: { k: d.k || "", u: d.u || "" } });
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const k = (e.notification.data && e.notification.data.k) || "", u = (e.notification.data && e.notification.data.u) || "";
  const url = self.registration.scope + (u ? u : k.startsWith("h:") ? "#" + k.slice(2) : k ? "#chat-" + k : "#chat");
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => { for (const w of ws) { if (w.url.startsWith(self.registration.scope)) { w.navigate(url); return w.focus(); } } return clients.openWindow(url); }));
});
