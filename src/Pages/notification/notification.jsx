import React, { createContext, useState, useEffect, useCallback } from "react";
import {
  messaging,
  getToken,
  onMessage,
} from "../notification/firebase-config";
import axios from "axios";

const VAPID_KEY =
  "BFnAzrts8Rm3hhXWRLwZihW--fcJxvee8DmWPpZ5wFy5DDRUgFyEs-HPq_Z5GWIKwcmkvROjB2N7leR28fsEaR0";

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const markAsRead = useCallback(async (notificationId) => {
  try {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) return;

    await axios.patch(
      `http://localhost:3000/api/test-notification/${notificationId}/read`,
      {},
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
 setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notificationId ? { ...notif, isRead: true } : notif
      )
    ); console.log(`✅ تم تعليم الإشعار ${notificationId} كمقروء`);
  } catch (err) {
    console.error("❌ فشل تعليم الإشعار كمقروء:", err);
  }
}, []);

  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => {
      const updated = [notif, ...prev];
      console.log("📥 تم إضافة إشعار جديد:", updated);
      return updated;
    });
  }, []);

  // 🟢 جلب الإشعارات من API بدل localStorage
  const fetchNotifications = useCallback(async () => {
    try {
      const accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        console.warn("⚠️ AccessToken غير موجود");
        return;
      }

      const response = await axios.get(
        "http://localhost:3000/api/test-notification",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (response.data && Array.isArray(response.data)) {
        setNotifications(response.data);
        console.log("✅ إشعارات من API:", response.data);
      }
    } catch (err) {
      console.error("❌ فشل جلب الإشعارات:", err);
    }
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

    // 🟡 استقبال الرسائل من service worker (Background)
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

    // 🟣 جلب الإشعارات من API عند التحميل
    fetchNotifications();

    // 🧹 تنظيف المستمع
    return () => {
      navigator.serviceWorker.removeEventListener(
        "message",
        handleBackgroundMessage
      );
    };
  }, [addNotification, fetchNotifications]);

  return (
    <NotificationContext.Provider
      value={{ notifications, setNotifications, addNotification, fetchNotifications , markAsRead}}
    >
      {children}
    </NotificationContext.Provider>
  );
};
