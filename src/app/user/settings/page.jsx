"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  HiMapPin, 
  HiCog8Tooth, 
  HiChevronLeft,
  HiMoon,
  HiBell,
  HiFingerPrint,
  HiMap,
  HiGlobeAmericas,
  HiInformationCircle
} from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";

const Toggle = ({ value, onToggle }) => (
  <button 
    onClick={onToggle}
    style={{ 
      width: 52, 
      height: 30, 
      borderRadius: 15, 
      border: "none", 
      background: value ? "var(--color-primary)" : "var(--color-outline-strong)", 
      cursor: "pointer", 
      position: "relative", 
      padding: 0, 
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      boxShadow: value ? "0 4px 12px rgba(99, 102, 241, 0.3)" : "none"
    }}
  >
    <div style={{ 
      width: 24, 
      height: 24, 
      borderRadius: "50%", 
      background: "#fff", 
      position: "absolute", 
      top: 3, 
      left: value ? 25 : 3, 
      boxShadow: "0 2px 4px rgba(0,0,0,0.15)", 
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)" 
    }} />
  </button>
);

export default function SettingsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [biometric, setBiometric] = useState(true);
  const [location, setLocation] = useState(null);
  const [updatingLocation, setUpdatingLocation] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const timer = setTimeout(() => {
        setDarkMode(document.documentElement.classList.contains('dark'));
      }, 0);
      
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        });
      }
      
      return () => clearTimeout(timer);
    }
  }, []);

  const handleToggleDarkMode = () => {
    const isDark = document.documentElement.classList.toggle('dark');
    setDarkMode(isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  };

  const updatePreferredLocation = async () => {
    if (!location) {
      alert("Still obtaining your current location. Please wait a moment.");
      return;
    }

    if (!confirm("Set current coordinates as your preferred work site?")) return;

    setUpdatingLocation(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat: location.lat, lng: location.lng })
      });

      if (res.ok) {
        alert("Preferred location updated successfully!");
        window.location.reload();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to update location");
      }
    } catch (err) {
      console.error("Update failed:", err);
      alert("An error occurred. Please try again.");
    } finally {
      setUpdatingLocation(false);
    }
  };

  return (
    <div id="settings-page" style={{ padding: "16px", paddingBottom: "100px", maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: "var(--color-surface)" }}>
      {/* Header */}
      <div style={{ padding: "12px 0 24px", display: "flex", alignItems: "center", gap: 16 }}>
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
          <h1 style={{ fontSize: 24, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em" }}>Settings</h1>
          <p style={{ fontSize: 11, fontWeight: 700, color: "var(--color-on-surface-subtle)", letterSpacing: "0.1em", textTransform: "uppercase" }}>System Configuration</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        
        {/* System Preferences */}
        <div className="card animate-fade-in-up" style={{ padding: "24px", background: "var(--color-surface-container-low)" }}>
          <h2 style={{ fontSize: 16, fontWeight: 900, color: "var(--color-on-surface)", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
            <HiCog8Tooth size={20} color="var(--color-primary)" />
            App Preferences
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { icon: HiMoon, label: "Midnight Interface", value: darkMode, toggle: handleToggleDarkMode },
              { icon: HiBell, label: "System Notifications", value: notifications, toggle: () => setNotifications(!notifications) },
              { icon: HiFingerPrint, label: "Biometric Verification", value: biometric, toggle: () => setBiometric(!biometric) },
            ].map((pref, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px", background: "var(--color-surface-container)", borderRadius: 20, border: "1px solid var(--color-outline)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                   <pref.icon size={20} color="var(--color-on-surface-muted)" />
                   <p style={{ fontSize: 14, fontWeight: 800, color: "var(--color-on-surface)" }}>{pref.label}</p>
                </div>
                <Toggle value={pref.value} onToggle={pref.toggle} />
              </div>
            ))}
          </div>
        </div>

        {/* Location Settings */}
        <div className="card animate-fade-in-up" style={{ padding: "24px", background: "var(--color-surface-container-low)" }}>
          <h2 style={{ fontSize: 16, fontWeight: 900, color: "var(--color-on-surface)", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
            <HiMap size={20} color="var(--color-cyan)" />
            Location & Geofence
          </h2>
          
          <div style={{ background: "var(--color-surface-container)", borderRadius: 20, padding: "20px", border: "1px solid var(--color-outline)", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(6,182,212,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <HiGlobeAmericas size={22} color="var(--color-cyan)" />
              </div>
              <div>
                <p style={{ fontSize: 10, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Current Preferred Site</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "var(--color-on-surface)" }}>
                  {user?.work_site_lat ? `${parseFloat(user.work_site_lat).toFixed(4)}, ${parseFloat(user.work_site_lng).toFixed(4)}` : "Not set"}
                </p>
              </div>
            </div>
            
            <div style={{ padding: "12px", background: "var(--color-surface-container-high)", borderRadius: 14, display: "flex", gap: 10, marginBottom: 20 }}>
              <HiInformationCircle size={18} color="var(--color-on-surface-muted)" style={{ flexShrink: 0 }} />
              <p style={{ fontSize: 11, color: "var(--color-on-surface-subtle)", fontWeight: 500, lineHeight: 1.4 }}>
                Updating your preferred location will set your current GPS coordinates as the center of your verification zone.
              </p>
            </div>

            <button 
              onClick={updatePreferredLocation}
              disabled={updatingLocation || !location}
              style={{ 
                width: "100%", 
                padding: "16px", 
                borderRadius: 16, 
                background: "var(--gradient-cyan)", 
                color: "#fff", 
                border: "none", 
                fontSize: 14, 
                fontWeight: 800, 
                cursor: (updatingLocation || !location) ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                boxShadow: "0 8px 20px rgba(6,182,212,0.2)",
                opacity: (updatingLocation || !location) ? 0.6 : 1
              }}
            >
              {updatingLocation ? "UPDATING..." : "SET CURRENT AS PREFERRED SITE"}
            </button>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 11, color: "var(--color-on-surface-subtle)", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", paddingBottom: 20 }}>
          Settings Build: 1.0.4 (Stable)
        </p>
      </div>
    </div>
  );
}
