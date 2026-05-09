"use client";
import { HiUsers, HiClipboardDocumentList, HiMapPin, HiShieldCheck, HiChevronRight, HiArrowRightOnRectangle } from "react-icons/hi2";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

export default function AdminSidebar({ activeTab, setActiveTab }) {
  const router = useRouter();

  const menuItems = [
    { id: "dashboard", label: "Operations Hub", icon: HiShieldCheck, sub: "System overview" },
    { id: "users", label: "Personnel Assets", icon: HiUsers, sub: "Field unit management" },
    { id: "logs", label: "Operational Audit", icon: HiClipboardDocumentList, sub: "Telemetry review" },
    { id: "sites", label: "Infrastructure", icon: HiMapPin, sub: "Geofence nodes" },
  ];

  return (
    <aside style={{ 
      width: 300, background: "rgba(10,10,25,0.95)", borderRight: "1px solid rgba(255,255,255,0.08)", 
      padding: "40px 24px", display: "flex", flexDirection: "column", gap: 40,
      backdropFilter: "blur(40px)", position: "sticky", top: 0, height: "100vh", flexShrink: 0,
      zIndex: 100
    }}>
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ 
          width: 44, height: 44, borderRadius: 14, background: "var(--gradient-brand)", 
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 10px 20px rgba(99, 102, 241, 0.3)"
        }}>
          <HiShieldCheck color="#fff" size={26} />
        </div>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 900, letterSpacing: "-0.03em", color: "#fff", lineHeight: 1.1 }}>GeoTrack <span style={{ color: "var(--color-primary)" }}>Ops</span></h1>
          <p style={{ fontSize: 10, fontWeight: 800, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 2 }}>Secure Admin Node</p>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              width: "100%", padding: "14px 16px", borderRadius: 16, border: "1px solid",
              borderColor: activeTab === item.id ? "rgba(99,102,241,0.2)" : "transparent",
              background: activeTab === item.id ? "rgba(99,102,241,0.08)" : "transparent",
              color: activeTab === item.id ? "#fff" : "rgba(255,255,255,0.4)",
              fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
              display: "flex", alignItems: "center", gap: 14, textAlign: "left"
            }}
          >
            <div style={{ 
              width: 36, height: 36, borderRadius: 10, 
              background: activeTab === item.id ? "var(--color-primary)" : "rgba(255,255,255,0.05)",
              display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s"
            }}>
              <item.icon size={20} color={activeTab === item.id ? "#fff" : "currentColor"} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0 }}>{item.label}</p>
              <p style={{ margin: 0, fontSize: 10, fontWeight: 500, opacity: 0.5 }}>{item.sub}</p>
            </div>
            {activeTab === item.id && <HiChevronRight size={14} opacity={0.5} />}
          </button>
        ))}
      </nav>

      {/* Footer Actions */}
      <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
        <button 
          onClick={() => router.push("/user/dashboard")}
          style={{ 
            width: "100%", padding: "14px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", 
            background: "rgba(255,255,255,0.03)", color: "#fff", fontSize: 13, fontWeight: 700, 
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10
          }}
        >
          User Dashboard
        </button>
        <button 
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          style={{ 
            width: "100%", padding: "14px", borderRadius: 14, border: "none", 
            background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", fontSize: 13, fontWeight: 700, 
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10
          }}
        >
          <HiArrowRightOnRectangle size={18} /> Sign Out
        </button>
      </div>
    </aside>
  );
}
