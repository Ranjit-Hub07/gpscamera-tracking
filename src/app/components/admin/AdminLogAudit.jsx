"use client";
import { useState } from "react";
import { HiMagnifyingGlass, HiMapPin, HiClock, HiArrowRightOnRectangle, HiArrowLeftOnRectangle, HiEye, HiXMark } from "react-icons/hi2";
import Image from "next/image";

export default function AdminLogAudit({ logs }) {
  const [search, setSearch] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const filtered = logs.filter(l => 
    l.user_name?.toLowerCase().includes(search.toLowerCase()) || 
    l.site?.toLowerCase().includes(search.toLowerCase()) ||
    l.address?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      {/* Lightbox */}
      {selectedPhoto && (
        <div 
          onClick={() => setSelectedPhoto(null)}
          style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.9)", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(10px)", padding: 40 }}
        >
          <button style={{ position: "absolute", top: 30, right: 30, width: 50, height: 50, borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <HiXMark size={28} />
          </button>
          <div style={{ position: "relative", width: "100%", maxWidth: 1000, height: "80vh" }}>
            <Image 
              src={selectedPhoto} 
              alt="Verification Proof" 
              fill 
              style={{ objectFit: "contain", borderRadius: 24 }} 
            />
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <div style={{ position: "relative", width: 400 }}>
          <HiMagnifyingGlass style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)" }} size={20} />
          <input 
            placeholder="Audit operational telemetry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ 
              width: "100%", padding: "14px 16px 14px 48px", borderRadius: 16, 
              border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", 
              color: "#fff", outline: "none", fontSize: 14 
            }}
          />
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 10px" }}>
          <thead>
            <tr style={{ textAlign: "left", fontSize: 11, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
              <th style={{ padding: "10px 24px" }}>Asset Identity</th>
              <th style={{ padding: "10px 24px" }}>Site Node</th>
              <th style={{ padding: "10px 24px" }}>Telemetery Verification</th>
              <th style={{ padding: "10px 24px" }}>Timestamp</th>
              <th style={{ padding: "10px 24px", textAlign: "right" }}>Proof</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} style={{ background: "rgba(255,255,255,0.02)", transition: "all 0.2s" }}>
                <td style={{ padding: "20px 24px", borderTopLeftRadius: 20, borderBottomLeftRadius: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ 
                      width: 10, height: 10, borderRadius: "50%", 
                      background: l.type === "entry" ? "#10b981" : "#f59e0b",
                      boxShadow: `0 0 10px ${l.type === "entry" ? "#10b981" : "#f59e0b"}`
                    }} />
                    <span style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>{l.user_name}</span>
                  </div>
                </td>
                <td style={{ padding: "20px 24px" }}>
                   <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <HiMapPin size={16} color="rgba(255,255,255,0.2)" />
                      <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.7)" }}>{l.site || 'Mobile Node'}</span>
                   </div>
                </td>
                <td style={{ padding: "20px 24px" }}>
                   <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 500, maxWidth: 280, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                     {l.address || `${Number(l.latitude).toFixed(4)}, ${Number(l.longitude).toFixed(4)}`}
                   </p>
                </td>
                <td style={{ padding: "20px 24px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fff", fontSize: 13, fontWeight: 700 }}>
                    <HiClock size={14} opacity={0.3} />
                    {new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <p style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", fontWeight: 600, marginTop: 2 }}>
                    {new Date(l.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </td>
                <td style={{ padding: "20px 24px", borderTopRightRadius: 20, borderBottomRightRadius: 20, textAlign: "right" }}>
                  {l.verification_image_url ? (
                    <div 
                      onClick={() => setSelectedPhoto(l.verification_image_url)}
                      style={{ 
                        width: 44, height: 44, borderRadius: 10, overflow: "hidden", 
                        cursor: "pointer", position: "relative", marginLeft: "auto",
                        border: "1px solid rgba(255,255,255,0.1)"
                      }}
                    >
                      <Image 
                        src={l.verification_image_url} 
                        alt="Audit Proof" 
                        fill style={{ objectFit: "cover" }} 
                      />
                      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0, transition: "opacity 0.2s" }} className="hover-show">
                         <HiEye size={16} color="#fff" />
                      </div>
                    </div>
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.1)" }}>NO DATA</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <style jsx>{`
        tr:hover { background: rgba(255,255,255,0.05) !important; }
        .hover-show:hover { opacity: 1 !important; }
      `}</style>
    </div>
  );
}
