/* eslint-disable no-undef */
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyDhRkbw_DA1SDKLhyvhJ8dRni7imY-QO1s",
  authDomain: "moaeid.firebaseapp.com",
  projectId: "moaeid",
  storageBucket: "moaeid.firebasestorage.app",
  messagingSenderId: "1072872920740",
  appId: "1:1072872920740:web:9136aeb5b032e3f37f3831",
  measurementId: "G-N64QV0GBKT",
});

const messaging = firebase.messaging();
messaging.onBackgroundMessage(function (payload) {
  console.log("📩 إشعار بالخلفية:", payload);

  const data = {
    title: payload.notification.title,
    body: payload.notification.body,
    date: new Date().toLocaleTimeString(),
  };

  // إرسال للتبويبات المفتوحة
  self.clients
    .matchAll({ includeUncontrolled: true, type: "window" })
    .then((clients) => {
      clients.forEach((client) => {
        client.postMessage({
          type: "background-notification",
          payload: data,
        });
      });
    });

  // عرض إشعار النظام
  self.registration.showNotification(data.title, {
    body: data.body,
    icon: payload.notification.icon || "/logo.png",
  });

  
});
