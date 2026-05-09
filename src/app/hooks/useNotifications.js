"use client";
import { useCallback } from "react";

export function useNotifications() {
  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) {
      console.warn("This browser does not support desktop notifications");
      return false;
    }

    if (Notification.permission === "granted") {
      return true;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }

    return false;
  }, []);

  const sendNotification = useCallback(async (title, options = {}) => {
    const hasPermission = await requestPermission();
    
    if (hasPermission) {
      const notification = new Notification(title, {
        icon: "/logo.png", // Ensure you have a logo at this path or update it
        badge: "/logo.png",
        ...options
      });

      notification.onclick = () => {
        window.focus();
        if (options.url) {
          window.location.href = options.url;
        }
        notification.close();
      };

      return notification;
    }
    return null;
  }, [requestPermission]);

  return { requestPermission, sendNotification, permission: typeof window !== 'undefined' ? Notification.permission : 'default' };
}
