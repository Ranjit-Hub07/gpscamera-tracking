"use client";
import { useState } from "react";
import Image from "next/image";
import { HiMagnifyingGlass, HiPencilSquare, HiUserPlus, HiEnvelope, HiPhone } from "react-icons/hi2";
import StatusChip from "../StatusChip";

export default function AdminUserList({ users, onEdit, onAdd }) {
  const [search, setSearch] = useState("");

  const filtered = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div style={{ position: "relative", width: 340 }}>
          <HiMagnifyingGlass style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)" }} size={20} />
          <input 
            placeholder="Search personnel assets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ 
              width: "100%", padding: "14px 16px 14px 48px", borderRadius: 16, 
              border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", 
              color: "#fff", outline: "none", fontSize: 14 
            }}
          />
        </div>
        <button 
          onClick={onAdd}
          className="btn-primary" 
          style={{ padding: "12px 24px", borderRadius: 16, fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}
        >
          <HiUserPlus size={18} /> Provision Asset
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 20 }}>
        {filtered.map((u) => (
          <div key={u.id} style={{ 
            padding: 24, background: "rgba(255,255,255,0.03)", borderRadius: 28, 
            border: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 20,
            position: "relative", transition: "transform 0.2s"
          }}>
            <div style={{ position: "relative", flexShrink: 0 }}>
              <Image 
                src={u.image_url || "https://www.gravatar.com/avatar?d=mp"} 
                alt={u.name}
                width={64} height={64} 
                style={{ borderRadius: 18, border: "2px solid rgba(255,255,255,0.1)", objectFit: "cover" }} 
              />
              <div style={{ position: "absolute", bottom: -2, right: -2, width: 18, height: 18, borderRadius: "50%", background: "#10b981", border: "3px solid #0a0a19" }} />
            </div>
            
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <div>
                  <p style={{ fontSize: 17, fontWeight: 900, color: "#fff", marginBottom: 2 }}>{u.name}</p>
                  <StatusChip label={(u.role || 'USER').toUpperCase()} variant={u.role === "admin" ? "success" : "neutral"} />
                </div>
                <button 
                  onClick={() => onEdit(u)}
                  style={{ width: 36, height: 36, background: "rgba(255,255,255,0.05)", border: "none", color: "var(--color-primary)", cursor: "pointer", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  <HiPencilSquare size={18} />
                </button>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
                  <HiEnvelope size={14} /> <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{u.email}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
                  <HiPhone size={14} /> <span>{u.phone || "No contact"}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
