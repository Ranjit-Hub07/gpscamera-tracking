"use client";
import { HiShieldCheck, HiWifi, HiSignal, HiChartBar } from "react-icons/hi2";

export default function AdminDashboard({ users, logs, sites }) {
  const recentLogs = logs.slice(0, 5);

  return (
    <div className="animate-fade-in">
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 32 }}>
        {/* Left Column: System Status */}
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          <div style={{ 
            padding: 40, background: "var(--gradient-brand)", borderRadius: 32, 
            boxShadow: "0 20px 40px rgba(99, 102, 241, 0.2)", position: "relative", overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -50, right: -50, width: 200, height: 200, background: "rgba(255,255,255,0.1)", borderRadius: "50%", pointerEvents: "none" }} />
            <HiShieldCheck size={60} color="rgba(255,255,255,0.2)" style={{ position: "absolute", bottom: -10, left: -10 }} />
            
            <h3 style={{ fontSize: 28, fontWeight: 900, color: "#fff", marginBottom: 12, position: "relative" }}>Operational Integrity</h3>
            <p style={{ fontSize: 16, color: "rgba(255,255,255,0.8)", fontWeight: 500, maxWidth: 400, position: "relative" }}>
              All global nodes are synchronized. Field assets are reporting verified telemetry without anomalies.
            </p>   
            
            <div style={{ display: "flex", gap: 24, marginTop: 32, position: "relative" }}>
               <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff", animation: "pulse 2s infinite" }} />
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#fff", textTransform: "uppercase", letterSpacing: "0.05em" }}>Live Feed Active</span>
               </div>
               <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <HiWifi color="rgba(255,255,255,0.7)" size={18} />
                  <span style={{ fontSize: 13, fontWeight: 800, color: "rgba(255,255,255,0.7)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Node Encryption: AES-256</span>
               </div>
            </div>
          </div>

          <div style={{ padding: 32, background: "rgba(255,255,255,0.02)", borderRadius: 32, border: "1px solid rgba(255,255,255,0.06)" }}>
            <h4 style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 24, display: "flex", alignItems: "center", gap: 12 }}>
              <HiSignal size={20} color="var(--color-primary)" /> Live Infrastructure Nodes
            </h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
               {sites.slice(0, 4).map((s, i) => (
                 <div key={i} style={{ padding: 20, background: "rgba(255,255,255,0.03)", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                   <div>
                     <p style={{ fontSize: 14, fontWeight: 800, color: "#fff", marginBottom: 2 }}>{s.name}</p>
                     <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>{s.radius_meters}m boundary</p>
                   </div>
                   <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 10px #10b981" }} />
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity */}
        <div style={{ padding: 32, background: "rgba(255,255,255,0.02)", borderRadius: 32, border: "1px solid rgba(255,255,255,0.06)", display: "flex", flexDirection: "column" }}>
          <h4 style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 24, display: "flex", alignItems: "center", gap: 12 }}>
            <HiChartBar size={20} color="#10b981" /> Telemetry Stream
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {recentLogs.map((l, i) => (
              <div key={i} style={{ padding: 16, background: "rgba(255,255,255,0.03)", borderRadius: 18, display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: l.type === "entry" ? "#10b981" : "#f59e0b" }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 800, color: "#fff" }}>{l.user_name}</p>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 600 }}>{l.site || 'Field Check-in'} • {new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            ))}
            {recentLogs.length === 0 && (
              <div style={{ textAlign: "center", padding: "40px 0", color: "rgba(255,255,255,0.1)" }}>
                No telemetry data found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
