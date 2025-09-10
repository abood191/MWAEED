import React, { createContext, useState, useEffect, useCallback } from "react";
import {
  messaging,
  getToken,
  onMessage,
} from "../notification/firebase-config";

const VAPID_KEY =
  "BFnAzrts8Rm3hhXWRLwZihW--fcJxvee8DmWPpZ5wFy5DDRUgFyEs-HPq_Z5GWIKwcmkvROjB2N7leR28fsEaR0";

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => {
      const updated = [notif, ...prev];

      // حفظ الإشعارات في localStorage
      localStorage.setItem("all_notifications", JSON.stringify(updated));

      console.log("📥 تم إضافة إشعار جديد:", updated);
      return updated;
    });
  }, []);

  useEffect(() => {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) return;

    // طلب صلاحية الإشعارات وتسجيل الـ Service Worker
    Notification.requestPermission().then((permission) => {
      if (permission === "granted") {
        navigator.serviceWorker
          .register("/firebase-messaging-sw.js")
          .then((registration) => {
            console.log("✅ Service Worker registered:", registration);

            getToken(messaging, {
              vapidKey: VAPID_KEY,
              serviceWorkerRegistration: registration,
            })
              .then((currentToken) => {
                if (currentToken) {
                  console.log("✅ Token:", currentToken);
                  localStorage.setItem("user_fcm_token", currentToken);
                } else {
                  console.warn("⚠️ لا يوجد توكن");
                }
              })
              .catch((err) => {
                console.error("❌ فشل الحصول على التوكن:", err);
              });
          });
      }
    });

    // 🟢 استقبال الإشعارات داخل التطبيق (Foreground)
    onMessage(messaging, (payload) => {
      console.log("📩 إشعار داخل التطبيق:", payload);
      addNotification({
        title: payload?.notification?.title || "بدون عنوان",
        body: payload?.notification?.body || "بدون محتوى",
        date: new Date().toISOString(),
      });
    });

    // 🟡 استقبال الرسائل من service worker (إشعارات background)
    const handleBackgroundMessage = (event) => {
      if (event.data?.type === "background-notification") {
        const notif = {
          ...event.data.payload,
          date: new Date().toISOString(),
        };
        console.log("📡 إشعار من الخلفية:", notif);
        addNotification(notif);
      }
    };

    navigator.serviceWorker.addEventListener(
      "message",
      handleBackgroundMessage
    );

    // 🟣 تحميل الإشعارات المحفوظة مسبقًا من localStorage
    const savedNotifications =
      JSON.parse(localStorage.getItem("all_notifications")) || [];

    if (savedNotifications.length > 0) {
      setNotifications(savedNotifications);
    }

    // 🧹 تنظيف المستمع عند تفكيك الكمبوننت
    return () => {
      navigator.serviceWorker.removeEventListener(
        "message",
        handleBackgroundMessage
      );
    };
  }, [addNotification]);

  return (
    <NotificationContext.Provider
      value={{ notifications, setNotifications, addNotification }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
