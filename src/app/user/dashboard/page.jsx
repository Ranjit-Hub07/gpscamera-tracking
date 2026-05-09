"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import StatusChip from "../../components/StatusChip";
import {
  HiMapPin,
  HiBell,
  HiCamera,
  HiClock,
  HiCheckBadge,
  HiChevronRight,
  HiArrowRightOnRectangle,
  HiArrowLeftOnRectangle,
  HiCog8Tooth
} from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../hooks/useNotifications";

export default function DashboardPage() {
  const { user } = useAuth();
  const { requestPermission } = useNotifications();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [animateIn, setAnimateIn] = useState(false);
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState("Locating...");
  const [distance, setDistance] = useState(0);

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  useEffect(() => {
    // Request notification permission on load
    requestPermission();

    const timer = setTimeout(() => setAnimateIn(true), 100);
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    
    const handleLocation = async (pos) => {
      const { latitude, longitude } = pos.coords;
      setLocation({ lat: latitude, lng: longitude });
      
      const wsLat = parseFloat(user?.work_site_lat) || 22.5726;
      const wsLng = parseFloat(user?.work_site_lng) || 88.3639;
      setDistance(calculateDistance(latitude, longitude, wsLat, wsLng));

      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`);
        const data = await res.json();
        setAddress(data.display_name || data.address.road || data.address.suburb || data.address.city || "Unknown Area");
      } catch {
        setAddress("Operational Area");
      }
    };

    const handleError = (err) => {
      console.warn("Geolocation Error:", err.message, err.code);
      if (err.code === 1) setAddress("Location access denied");
      else setAddress("GPS Signal weak/unavailable");
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(handleLocation, handleError, { enableHighAccuracy: true });
      const watchId = navigator.geolocation.watchPosition(handleLocation, handleError, { enableHighAccuracy: true });
      return () => {
        clearTimeout(timer);
        clearInterval(interval);
        navigator.geolocation.clearWatch(watchId);
      };
    }

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [user, requestPermission]);

  const dayNames = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
  const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const dayName = dayNames[currentTime.getDay()];
  const monthName = monthNames[currentTime.getMonth()];
  const dayNum = currentTime.getDate();
  const timeStr = currentTime.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

  const [userLogs, setUserLogs] = useState([]);
  const [currentStatus, setCurrentStatus] = useState("out"); // 'in' or 'out'
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch("/api/user/logs");
        const data = await res.json();
        if (Array.isArray(data)) {
          setUserLogs(data);
          if (data.length > 0) {
            setCurrentStatus(data[0].type === "entry" ? "in" : "out");
          }
        }
      } catch (err) {
        console.error("Error fetching logs:", err);
      }
    };

    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/user/notifications");
        const data = await res.json();
        if (Array.isArray(data)) {
          setUnreadCount(data.filter(n => !n.is_read).length);
        }
      } catch (err) {
        console.error("Error fetching notifications:", err);
      }
    };

    fetchLogs();
    fetchNotifications();
  }, []);

  return (
    <div id="dashboard-page" style={{ padding: "0 20px", paddingBottom: "100px" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "24px 0 20px",
          opacity: animateIn ? 1 : 0,
          transform: animateIn ? "translateY(0)" : "translateY(-10px)",
          transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: "var(--gradient-brand)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 8px 16px rgba(99, 102, 241, 0.25)",
          }}>
            <HiMapPin color="#fff" size={20} />
          </div>
          <div>
            <span style={{ fontSize: 20, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.03em" }}>
              GeoTrack
            </span>
            <p style={{ fontSize: 10, fontWeight: 700, color: "var(--color-on-surface-subtle)", letterSpacing: "0.05em", textTransform: "uppercase" }}>
              {dayName}, {monthName} {dayNum}
            </p>
          </div>
        </div>
        
        <div style={{ display: "flex", gap: 10 }}>
          <Link
            href="/user/notifications"
            id="notifications-btn"
            style={{
              width: 44, height: 44, borderRadius: 14, border: "1px solid var(--color-outline)",
              background: "var(--color-surface-container-low)", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
              textDecoration: "none"
            }}
          >
            <HiBell size={22} color="var(--color-on-surface-muted)" />
            {unreadCount > 0 && (
              <div style={{ position: "absolute", top: 12, right: 12, width: 8, height: 8, borderRadius: "50%", background: "var(--color-rose)", border: "2px solid var(--color-surface-container-low)" }} />
            )}
          </Link>
          
          <Link
            href="/user/settings"
            style={{
              width: 44, height: 44, borderRadius: 14, border: "1px solid var(--color-outline)",
              background: "var(--color-surface-container-low)", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
          >
            <HiCog8Tooth size={22} color="var(--color-on-surface-muted)" />
          </Link>
        </div>
      </div>

      {/* Greeting */}
      <div style={{ marginBottom: 24, opacity: animateIn ? 1 : 0, transition: "all 0.6s 0.2s", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.03em" }}>
            Hi, {user?.name?.split(' ')[0] || "Agent"} <span className="inline-block animate-bounce">👋</span>
          </h1>
          <p style={{ fontSize: 14, color: "var(--color-on-surface-subtle)", fontWeight: 500, marginTop: 4 }}>
            Current sector: <span style={{ color: "var(--color-primary)", fontWeight: 700 }}>
              {(distance <= (user?.geofence_radius || 100) && user?.site_address) ? user.site_address : address}
            </span>
          </p>
        </div>
        <div style={{ 
          padding: "8px 14px", 
          borderRadius: 14, 
          background: currentStatus === "in" ? "var(--color-emerald-container)" : "var(--color-surface-container-high)",
          border: `1.5px solid ${currentStatus === "in" ? "var(--color-emerald)" : "var(--color-outline)"}`,
          display: "flex",
          alignItems: "center",
          gap: 6,
          boxShadow: currentStatus === "in" ? "0 4px 12px rgba(16, 185, 129, 0.15)" : "none"
        }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: currentStatus === "in" ? "var(--color-emerald)" : "var(--color-on-surface-muted)", animation: currentStatus === "in" ? "pulse 2s infinite" : "none" }} />
          <span style={{ fontSize: 11, fontWeight: 800, color: currentStatus === "in" ? "var(--color-emerald-dark)" : "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            {currentStatus === "in" ? "Clocked In" : "Clocked Out"}
          </span>
        </div>
      </div>

      {/* Map Card */}
      <div
        className="card elevation-2"
        style={{
          background: "var(--color-surface-container-low)", borderRadius: 28,
          marginBottom: 20, overflow: "hidden", position: "relative",
          opacity: animateIn ? 1 : 0, transition: "all 0.6s 0.3s"
        }}
      >
        <div style={{ width: "100%", height: 200, position: "relative" }}>
          {location ? (
            <iframe 
              width="100%" height="100%" frameBorder="0" style={{ border: 0 }}
              src={`https://maps.google.com/maps?q=${location.lat},${location.lng}&z=16&output=embed`}
              allowFullScreen
            ></iframe>
          ) : (
            <div style={{ width: "100%", height: "100%", background: "var(--color-surface-container)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <div className="loader" style={{ width: 32, height: 32 }} />
              <p style={{ fontSize: 12, color: "var(--color-on-surface-subtle)", fontWeight: 700 }}>Awaiting GPS link...</p>
            </div>
          )}
        </div>
        <div style={{ padding: "16px 20px 20px" }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            <div style={{ flex: 1, padding: "12px", background: "var(--color-surface-container)", borderRadius: 16 }}>
              <p style={{ fontSize: 9, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Time</p>
              <p style={{ fontSize: 16, fontWeight: 900, color: "var(--color-on-surface)" }}>{timeStr}</p>
            </div>
            <div style={{ flex: 1, padding: "12px", background: "var(--color-surface-container)", borderRadius: 16 }}>
              <p style={{ fontSize: 9, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Distance</p>
              <p style={{ fontSize: 16, fontWeight: 900, color: "var(--color-on-surface)" }}>{distance < 1000 ? `${distance}m` : `${(distance/1000).toFixed(1)}km`}</p>
            </div>
          </div>
          <Link
            href={`/user/camera?type=${currentStatus === "in" ? "exit" : "entry"}`}
            style={{
              width: "100%", padding: "16px", borderRadius: 18, 
              background: currentStatus === "in" ? "var(--color-rose)" : "var(--gradient-brand)",
              color: "#fff", textDecoration: "none", fontSize: 15, fontWeight: 800,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              boxShadow: currentStatus === "in" 
                ? "0 10px 20px rgba(244, 63, 94, 0.3)" 
                : "0 10px 20px rgba(99, 102, 241, 0.3)"
            }}
          >
            <HiCamera size={22} /> {currentStatus === "in" ? "CLOCK OUT NOW" : "START CLOCK IN"}
          </Link>
        </div>
      </div>

      {/* Quick Access */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24, opacity: animateIn ? 1 : 0, transition: "all 0.6s 0.4s" }}>
         <Link href="/user/history" style={{ flex: 1, padding: "16px", background: "var(--color-surface-container-low)", borderRadius: 20, border: "1px solid var(--color-outline)", textDecoration: "none", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(99,102,241,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
               <HiClock size={18} color="var(--color-primary)" />
            </div>
            <span style={{ fontSize: 13, fontWeight: 800, color: "var(--color-on-surface)" }}>History</span>
         </Link>
         <Link href="/user/profile" style={{ flex: 1, padding: "16px", background: "var(--color-surface-container-low)", borderRadius: 20, border: "1px solid var(--color-outline)", textDecoration: "none", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(6,182,212,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
               <HiCheckBadge size={18} color="var(--color-cyan)" />
            </div>
            <span style={{ fontSize: 13, fontWeight: 800, color: "var(--color-on-surface)" }}>Profile</span>
         </Link>
      </div>

      {/* Recent Activity */}
      <div style={{ opacity: animateIn ? 1 : 0, transition: "all 0.6s 0.5s" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontSize: 18, fontWeight: 900, color: "var(--color-on-surface)" }}>Recent Logs</h3>
          <Link href="/user/history" style={{ fontSize: 12, fontWeight: 700, color: "var(--color-primary)", textDecoration: "none" }}>View All</Link>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {userLogs.slice(0, 3).map((log, i) => (
            <div key={log.id || i} className="card elevation-1" style={{ padding: "14px", display: "flex", alignItems: "center", gap: 12, background: "var(--color-surface-container-low)", borderRadius: 18 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: log.type === "entry" ? "var(--color-emerald-container)" : "var(--color-surface-container)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {log.type === "entry" ? <HiArrowRightOnRectangle size={20} color="var(--color-emerald-dark)" /> : <HiArrowLeftOnRectangle size={20} color="var(--color-on-surface-subtle)" />}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 800, color: "var(--color-on-surface)" }}>{log.type === "entry" ? "Entry" : "Exit"}</p>
                <p style={{ fontSize: 11, color: "var(--color-on-surface-muted)", fontWeight: 600 }}>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {log.site || "HQ"}</p>
              </div>
              <StatusChip label={log.type === "entry" ? "OK" : "BYE"} variant={log.type === "entry" ? "success" : "neutral"} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
