"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { 
  HiChevronLeft, 
  HiBell, 
  HiCheckCircle, 
  HiExclamationTriangle, 
  HiInformationCircle,
  HiTrash,
  HiClock
} from "react-icons/hi2";

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/user/notifications");
      const data = await res.json();
      if (Array.isArray(data)) setNotifications(data);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => fetchNotifications(), 0);
    return () => clearTimeout(timer);
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      await fetch("/api/user/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch("/api/user/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true })
      });
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Error marking all as read:", err);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "success": return <HiCheckCircle size={22} color="var(--color-emerald)" />;
      case "alert":   return <HiExclamationTriangle size={22} color="var(--color-rose)" />;
      case "info":    return <HiInformationCircle size={22} color="var(--color-primary)" />;
      default:        return <HiBell size={22} color="var(--color-on-surface-muted)" />;
    }
  };

  return (
    <div id="notifications-page" style={{ padding: "16px", paddingBottom: "100px", maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: "var(--color-surface)" }}>
      {/* Header */}
      <div style={{ padding: "12px 0 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button 
            onClick={() => router.back()}
            style={{ 
              width: 44, height: 44, borderRadius: 14, 
              border: "1.5px solid var(--color-outline)", 
              background: "var(--color-surface-container-low)", 
              display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer"
            }}
          >
            <HiChevronLeft size={22} color="var(--color-on-surface-muted)" />
          </button>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em" }}>Notifications</h1>
            <p style={{ fontSize: 11, fontWeight: 700, color: "var(--color-on-surface-subtle)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Inbox</p>
          </div>
        </div>
        
        {notifications.some(n => !n.is_read) && (
          <button 
            onClick={markAllRead}
            style={{ fontSize: 12, fontWeight: 800, color: "var(--color-primary)", background: "none", border: "none", cursor: "pointer", padding: "8px 12px" }}
          >
            Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60 }}>
          <div className="loader" style={{ width: 40, height: 40, marginBottom: 16 }} />
          <p style={{ color: "var(--color-on-surface-subtle)", fontWeight: 700 }}>Checking alerts...</p>
        </div>
      ) : notifications.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {notifications.map((n) => (
            <div 
              key={n.id} 
              onClick={() => !n.is_read && markAsRead(n.id)}
              className="card animate-fade-in-up" 
              style={{ 
                padding: "20px", 
                background: n.is_read ? "var(--color-surface-container-low)" : "var(--color-surface-container-high)",
                border: n.is_read ? "1.5px solid var(--color-outline)" : "1.5px solid var(--color-primary)", 
                cursor: "pointer",
                transition: "all 0.3s",
                position: "relative",
                boxShadow: n.is_read ? "none" : "0 8px 24px rgba(99, 102, 241, 0.1)"
              }}
            >
              {!n.is_read && (
                <div style={{ position: "absolute", top: 12, right: 12, width: 8, height: 8, borderRadius: "50%", background: "var(--color-primary)" }} />
              )}
              
              <div style={{ display: "flex", gap: 16 }}>
                <div style={{ 
                  width: 44, height: 44, borderRadius: 12, 
                  background: n.is_read ? "var(--color-surface-container)" : "var(--color-primary-container)", 
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
                }}>
                  {getIcon(n.type)}
                </div>

                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 16, fontWeight: 900, color: "var(--color-on-surface)", marginBottom: 4 }}>{n.title}</p>
                  <p style={{ fontSize: 13, color: "var(--color-on-surface-subtle)", fontWeight: 500, lineHeight: 1.5, marginBottom: 12 }}>{n.message}</p>
                  
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <HiClock size={14} color="var(--color-on-surface-muted)" />
                    <span style={{ fontSize: 11, color: "var(--color-on-surface-muted)", fontWeight: 700, textTransform: "uppercase" }}>
                      {new Date(n.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "80px 20px" }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--color-surface-container-low)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", border: "2px dashed var(--color-outline)" }}>
            <HiBell size={32} color="var(--color-on-surface-muted)" />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: "var(--color-on-surface)", marginBottom: 8 }}>All caught up!</h2>
          <p style={{ fontSize: 14, color: "var(--color-on-surface-subtle)", fontWeight: 500 }}>No new notifications at the moment.</p>
        </div>
      )}
    </div>
  );
}
