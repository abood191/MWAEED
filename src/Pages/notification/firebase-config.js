// firebase-config.js
import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

// ✅ إعدادات Firebase الخاصة بك
const firebaseConfig = {
  apiKey: "AIzaSyDhRkbw_DA1SDKLhyvhJ8dRni7imY-QO1s",
  authDomain: "moaeid.firebaseapp.com",
  projectId: "moaeid",
  storageBucket: "moaeid.firebasestorage.app",
  messagingSenderId: "1072872920740",
  appId: "1:1072872920740:web:9136aeb5b032e3f37f3831",
  measurementId: "G-N64QV0GBKT",
};

// ✅ تهيئة Firebase
const app = initializeApp(firebaseConfig);

// ✅ إنشاء مثيل messaging
const messaging = getMessaging(app);

// ✅ تأكد من أنك تصدّر هذه
export { messaging, getToken, onMessage };
