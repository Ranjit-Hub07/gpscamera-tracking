"use client";
import { HiUsers, HiCheckBadge, HiShieldCheck, HiClock } from "react-icons/hi2";

export default function AdminStatCards({ usersCount, logsCount, sitesCount }) {
  const stats = [
    { label: "Active Assets", value: usersCount, icon: HiUsers, color: "var(--color-primary)", bg: "rgba(99,102,241,0.1)", trend: "+12% this week" },
    { label: "Verified Logs", value: logsCount, icon: HiCheckBadge, color: "#10b981", bg: "rgba(16,185,129,0.1)", trend: "System secure" },
    { label: "Infrastructure Nodes", value: sitesCount, icon: HiShieldCheck, color: "#06b6d4", bg: "rgba(6,182,212,0.1)", trend: "All nodes active" },
    { label: "Operational Time", value: "24/7", icon: HiClock, color: "#f59e0b", bg: "rgba(245,158,11,0.1)", trend: "100% Uptime" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24, marginBottom: 40 }}>
      {stats.map((stat, i) => (
        <div key={i} style={{ 
          padding: 24, background: "rgba(255,255,255,0.03)", borderRadius: 24, 
          border: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", 
          justifyContent: "space-between", backdropFilter: "blur(10px)"
        }}>
          <div>
            <p style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>{stat.label}</p>
            <p style={{ fontSize: 32, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{stat.value}</p>
            <p style={{ fontSize: 10, fontWeight: 700, color: stat.color, marginTop: 8, opacity: 0.8 }}>{stat.trend}</p>
          </div>
          <div style={{ 
            width: 56, height: 56, borderRadius: 16, background: stat.bg, 
            display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${stat.color}22`
          }}>
            <stat.icon size={28} color={stat.color} />
          </div>
        </div>
      ))}
    </div>
  );
}
