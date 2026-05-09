"use client";
import { useState, useEffect } from "react";
import { 
  HiMapPin, 
  HiArrowRightOnRectangle, 
  HiArrowLeftOnRectangle, 
  HiCalendarDays, 
  HiClock, 
  HiCpuChip,
  HiChevronRight,
  HiChevronDown
} from "react-icons/hi2";

export default function HistoryPage() {
  const [filter, setFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch("/api/user/logs");
        const data = await res.json();
        if (Array.isArray(data)) setHistoryData(data);
      } catch (err) {
        console.error("Error fetching logs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const filtered = filter === "all" ? historyData : historyData.filter((h) => h.type === filter);

  return (
    <div id="history-page" style={{ padding: "16px", paddingBottom: "100px" }}>
      {/* Header */}
      <div style={{ padding: "12px 0 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12, background: "var(--gradient-brand)",
            display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 16px rgba(99, 102, 241, 0.25)"
          }}>
            <HiMapPin color="#fff" size={22} />
          </div>
          <div>
             <span style={{ fontSize: 24, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em" }}>GeoTrack</span>
             <p style={{ fontSize: 11, fontWeight: 700, color: "var(--color-on-surface-subtle)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Archive Explorer</p>
          </div>
        </div>
      </div>

      {/* Title & Filter */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 32, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em", marginBottom: 6 }}>Telemetry History</h1>
        <p style={{ fontSize: 15, color: "var(--color-on-surface-subtle)", fontWeight: 500 }}>Audit your verified operational movements.</p>
      </div>

      {/* Filter tabs - Scrollable for mobile */}
      <div style={{ display: "flex", gap: 8, background: "var(--color-surface-container)", borderRadius: 24, padding: 6, width: "100%", overflowX: "auto", marginBottom: 24, scrollbarWidth: "none" }}>
        {[{ key: "all", label: "All" }, { key: "entry", label: "Clock In" }, { key: "exit", label: "Clock Out" }].map((tab) => (
          <button 
            key={tab.key} 
            onClick={() => setFilter(tab.key)} 
            style={{ 
              flex: 1,
              padding: "10px 16px", 
              borderRadius: 18, 
              border: "none", 
              background: filter === tab.key ? "var(--color-surface-container-low)" : "transparent", 
              color: filter === tab.key ? "var(--color-primary)" : "var(--color-on-surface-subtle)", 
              fontSize: 13, 
              fontWeight: 800, 
              cursor: "pointer", 
              whiteSpace: "nowrap",
              transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* History list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div className="loader" style={{ width: 40, height: 40, marginBottom: 16 }} />
            <p style={{ color: "var(--color-on-surface-subtle)", fontWeight: 700 }}>Decrypting Records...</p>
          </div>
        ) : filtered.length > 0 ? filtered.map((item) => {
          const isExp = expandedId === item.id;
          const isEntry = item.type === "entry";
          const date = new Date(item.timestamp);
          return (
            <div 
              key={item.id} 
              className="card animate-fade-in-up" 
              onClick={() => setExpandedId(isExp ? null : item.id)} 
              style={{ 
                padding: "20px", 
                background: "var(--color-surface-container-low)",
                border: isExp ? "1.5px solid var(--color-primary)" : "1.5px solid var(--color-outline)", 
                cursor: "pointer",
                transition: "all 0.3s"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ 
                  width: 48, height: 48, borderRadius: 14, 
                  background: isEntry ? "var(--color-emerald-container)" : "var(--color-surface-container)", 
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 
                }}>
                  {isEntry ? <HiArrowRightOnRectangle size={24} color="var(--color-emerald-dark)" /> : <HiArrowLeftOnRectangle size={24} color="var(--color-on-surface-subtle)" />}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <p style={{ fontSize: 16, fontWeight: 900, color: "var(--color-on-surface)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.site || "Base HQ"}</p>
                    <HiChevronDown size={20} color="var(--color-on-surface-muted)" style={{ transform: isExp ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.4s" }} />
                  </div>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <HiClock size={14} color="var(--color-primary)" />
                      <span style={{ fontSize: 13, color: "var(--color-on-surface)", fontWeight: 700 }}>{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <span style={{ fontSize: 13, color: "var(--color-on-surface-subtle)", fontWeight: 600 }}>{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
              </div>

              {isExp && (
                <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1.5px dashed var(--color-outline)", display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(99,102,241,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <HiMapPin size={20} color="var(--color-primary)" />
                    </div>
                    <div>
                      <p style={{ fontSize: 10, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Operational Location</p>
                      <p style={{ fontSize: 13, fontWeight: 700, color: "var(--color-on-surface)", lineHeight: 1.4 }}>{item.address || `${item.latitude}, ${item.longitude}`}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(6,182,212,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <HiCpuChip size={20} color="var(--color-cyan)" />
                    </div>
                    <div>
                      <p style={{ fontSize: 10, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Verified Device</p>
                      <p style={{ fontSize: 13, fontWeight: 700, color: "var(--color-on-surface)" }}>{item.device_info || "Field Unit"}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        }) : (
          <div style={{ textAlign: "center", padding: 48, background: "var(--color-surface-container-low)", borderRadius: 32, border: "2px dashed var(--color-outline)" }}>
             <HiClock size={32} color="var(--color-on-surface-subtle)" style={{ margin: "0 auto 16px" }} />
             <p style={{ color: "var(--color-on-surface)", fontSize: 16, fontWeight: 900, marginBottom: 4 }}>No Records</p>
             <p style={{ color: "var(--color-on-surface-subtle)", fontSize: 13, fontWeight: 500 }}>Start your mission to see logs.</p>
          </div>
        )}
      </div>

      {/* Stats Card - Mobile Footer Style */}
      <div style={{ 
        marginTop: 32,
        background: "var(--gradient-brand)", 
        borderRadius: 28, 
        padding: "24px", 
        boxShadow: "0 20px 40px rgba(99, 102, 241, 0.15)"
      }}>
        <p style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.7)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>7-Day Efficiency</p>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          {[
            { value: "05", icon: HiArrowRightOnRectangle }, 
            { value: "98%", icon: HiCpuChip }, 
            { value: "4/5", icon: HiClock }
          ].map((s, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.1)", borderRadius: 20, padding: "12px", border: "1px solid rgba(255,255,255,0.1)" }}>
               <s.icon size={18} color="#fff" />
               <p style={{ fontSize: 16, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{s.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
