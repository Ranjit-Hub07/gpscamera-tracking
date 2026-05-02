"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  HiMapPin, 
  HiCog8Tooth, 
  HiUserCircle, 
  HiEnvelope, 
  HiPhone, 
  HiBriefcase, 
  HiIdentification, 
  HiCalendarDays, 
  HiChevronRight,
  HiMoon,
  HiBell,
  HiFingerPrint,
  HiArrowRightOnRectangle
} from "react-icons/hi2";
import Image from "next/image";
import { useAuth } from "../../context/AuthContext";


export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const menuItems = [
    { icon: HiBriefcase, label: "Department", value: user?.department || "Field Operations" },
    { icon: HiIdentification, label: "Employee ID", value: user?.id ? `GEO-${user.id.toString().padStart(4, '0')}` : "Pending..." },
    { icon: HiCalendarDays, label: "Shift Schedule", value: "8:00 AM - 5:00 PM" },
    { icon: HiMapPin, label: "Assigned Zone", value: "District Alpha" },
  ];

  return (
    <div id="profile-page" style={{ padding: "16px", paddingBottom: "100px" }}>
      {/* Header */}
      <div style={{ padding: "12px 0 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12, background: "var(--gradient-brand)",
            display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 16px rgba(99, 102, 241, 0.25)"
          }}>
            <HiMapPin color="#fff" size={22} />
          </div>
          <div>
             <span style={{ fontSize: 24, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em" }}>GeoTrack</span>
             <p style={{ fontSize: 11, fontWeight: 700, color: "var(--color-on-surface-subtle)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Personnel Profile</p>
          </div>
        </div>
        <button 
          id="profile-settings"
          onClick={() => router.push("/user/settings")}
          style={{ 
            width: 44, height: 44, borderRadius: 14, 
            border: "1.5px solid var(--color-outline)", 
            background: "var(--color-surface-container-low)", 
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", 
            transition: "all 0.2s"
          }}
        >
          <HiCog8Tooth size={22} color="var(--color-on-surface-muted)" />
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        
        {/* Identity Card */}
        <div className="animate-fade-in-up" style={{ 
          padding: "32px 24px", 
          borderRadius: 32, 
          background: "var(--gradient-brand)", 
          textAlign: "center", 
          position: "relative", 
          overflow: "hidden",
          boxShadow: "0 20px 40px rgba(99, 102, 241, 0.15)",
        }}>
          <div style={{ position: "absolute", top: -30, right: -15, width: 150, height: 150, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)" }} />
          
          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ 
              width: 100, 
              height: 100, 
              borderRadius: "50%", 
              background: "rgba(255,255,255,0.15)", 
              backdropFilter: "blur(20px)",
              border: "3px solid rgba(255,255,255,0.3)", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center", 
              margin: "0 auto 20px",
              boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
              overflow: "hidden"
            }}>
              {user?.image_url ? (
                <Image src={user.image_url} alt="Profile" width={100} height={100} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <HiUserCircle size={80} color="#fff" style={{ opacity: 0.95 }} />
              )}
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: "#fff", marginBottom: 4, letterSpacing: "-0.04em" }}>{user?.name || "Field Agent"}</h1>
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.8)", fontWeight: 600 }}>{user?.role || "Operational Personnel"}</p>
            
            <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 32 }}>
              <div>
                <p style={{ fontSize: 24, fontWeight: 900, color: "#fff", lineHeight: 1 }}>142</p>
                <p style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.6)", marginTop: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Shifts</p>
              </div>
              <div style={{ width: 1, background: "rgba(255,255,255,0.2)", margin: "4px 0" }} />
              <div>
                <p style={{ fontSize: 24, fontWeight: 900, color: "#fff", lineHeight: 1 }}>98.2%</p>
                <p style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.6)", marginTop: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Compliance</p>
              </div>
            </div>
          </div>
        </div>

        {/* Operational Status */}
        <div className="card animate-fade-in-up" style={{ padding: "24px", background: "var(--color-surface-container-low)" }}>
          <h2 style={{ fontSize: 16, fontWeight: 900, color: "var(--color-on-surface)", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
            <HiBriefcase size={20} color="var(--color-primary)" />
            Operational Status
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {menuItems.map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px", background: "var(--color-surface-container)", borderRadius: 18, border: "1px solid var(--color-outline)" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--color-surface)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--color-outline)" }}>
                   <item.icon size={18} color="var(--color-on-surface-subtle)" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 10, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{item.label}</p>
                  <p style={{ fontSize: 14, fontWeight: 700, color: "var(--color-on-surface)" }}>{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>


        {/* Actions */}
        <button 
          onClick={logout}
          style={{ 
            padding: "18px", 
            borderRadius: 24, 
            border: "2px solid var(--color-error)", 
            background: "var(--color-error-bg)", 
            color: "var(--color-error)", 
            fontSize: 16, 
            fontWeight: 900, 
            cursor: "pointer", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            gap: 12,
          }}
        >
          <HiArrowRightOnRectangle size={24} />
          Terminate Session
        </button>
        
        <p style={{ textAlign: "center", fontSize: 11, color: "var(--color-on-surface-subtle)", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", paddingBottom: 20 }}>
          Secure Build: 2.4.0 (Rev 842)
        </p>
      </div>
    </div>
  );
}
