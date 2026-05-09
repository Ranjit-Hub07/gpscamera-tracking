"use client";
import { HiMapPin, HiPlus, HiGlobeAmericas, HiAdjustmentsHorizontal } from "react-icons/hi2";

export default function AdminSiteManager({ sites, onEdit, onAdd }) {
  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div>
          <h3 style={{ fontSize: 24, fontWeight: 900, color: "#fff", letterSpacing: "-0.03em" }}>Infrastructure Nodes</h3>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 500 }}>Control geographic operational boundaries.</p>
        </div>
        <button 
          onClick={onAdd}
          className="btn-primary" 
          style={{ padding: "12px 24px", borderRadius: 16, fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}
        >
          <HiPlus size={18} /> Deploy Node
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 24 }}>
        {sites.map((s) => (
          <div key={s.id} style={{ 
            padding: 32, background: "rgba(255,255,255,0.02)", borderRadius: 32, 
            border: "1px solid rgba(255,255,255,0.06)", position: "relative", overflow: "hidden"
          }}>
            <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)", pointerEvents: "none" }} />
            
            <div style={{ 
              width: 52, height: 52, borderRadius: 14, background: "rgba(99,102,241,0.1)", 
              display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24,
              border: "1px solid rgba(99,102,241,0.2)"
            }}>
              <HiMapPin size={26} color="var(--color-primary)" />
            </div>
            
            <h4 style={{ fontSize: 20, fontWeight: 900, color: "#fff", marginBottom: 8, letterSpacing: "-0.02em" }}>{s.name}</h4>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 28, lineHeight: 1.5, minHeight: 40 }}>
              {s.address || "Standard Operational Node"}
            </p>
            
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              <div>
                <p style={{ fontSize: 9, fontWeight: 800, color: "rgba(255,255,255,0.2)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Geofence Precision</p>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                   <p style={{ fontSize: 24, fontWeight: 900, color: "var(--color-primary)", lineHeight: 1 }}>{s.radius_meters}</p>
                   <span style={{ fontSize: 12, fontWeight: 800, color: "rgba(255,255,255,0.2)", marginTop: 4 }}>METERS</span>
                </div>
              </div>
              <button 
                onClick={() => onEdit(s)}
                style={{ height: 40, padding: "0 18px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", cursor: "pointer", borderRadius: 12, fontWeight: 700, fontSize: 12, transition: "all 0.2s" }}
              >
                Configure Node
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
