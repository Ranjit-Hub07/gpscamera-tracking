"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "../context/AuthContext";
import StatusChip from "../components/StatusChip";
import { 
  HiUsers, 
  HiClipboardDocumentList, 
  HiUserPlus, 
  HiPencilSquare, 
  HiShieldCheck,
  HiGlobeAmericas,
  HiCheckBadge,
  HiXCircle,
  HiMagnifyingGlass,
  HiAdjustmentsHorizontal,
  HiChevronRight,
  HiMapPin,
  HiClock
} from "react-icons/hi2";

export default function AdminPanel() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [editingSite, setEditingSite] = useState(null);
  const [showAddSite, setShowAddSite] = useState(false);


  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/${activeTab}`);
      const data = await res.json();
      if (activeTab === "users") {
        setUsers(data);
        // Also fetch sites for the assignment dropdown
        const sRes = await fetch('/api/admin/sites');
        const sData = await sRes.json();
        setSites(sData);
      }
      else if (activeTab === "logs") setLogs(data);
      else if (activeTab === "sites") setSites(data);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/admin/login");
    } else if (user?.role === "admin") {
      const timer = setTimeout(() => fetchData(), 0);
      return () => clearTimeout(timer);
    }
  }, [user, authLoading, activeTab, fetchData, router]);


  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingUser),
      });
      if (res.ok) {
        setEditingUser(null);
        fetchData();
      }
    } catch (err) {
      console.error("Error updating user:", err);
    }
  };

  if (authLoading || (user && user.role !== "admin")) {
    return (
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-surface)" }}>
        <div className="loader" style={{ width: 40, height: 40, border: "3px solid var(--color-primary)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#05050f", display: "flex", fontFamily: "'Inter', sans-serif", color: "#fff", overflow: "hidden" }}>
      {/* Sidebar Navigation - Fixed Desktop Width */}
      <aside style={{ 
        width: 320, background: "rgba(10,10,25,0.9)", borderRight: "1px solid rgba(255,255,255,0.08)", 
        padding: "48px 32px", display: "flex", flexDirection: "column", gap: 48,
        backdropFilter: "blur(40px)", position: "relative", zIndex: 10, height: "100vh", flexShrink: 0
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "300px", background: "radial-gradient(circle at 0% 0%, rgba(99,102,241,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: 16, background: "var(--gradient-brand)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 24px rgba(99,102,241,0.4)" }}>
              <HiShieldCheck color="#fff" size={28} />
            </div>
            <div>
               <h1 style={{ fontSize: 24, fontWeight: 900, letterSpacing: "-0.04em", lineHeight: 1.1 }}>GeoTrack <span style={{ color: "var(--color-primary)" }}>Ops</span></h1>
               <p style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.15em", marginTop: 4 }}>Command Center v2.4</p>
            </div>
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 10, position: "relative" }}>
          {[
            { id: "users", label: "Personnel Assets", icon: HiUsers, sub: "Manage field units" },
            { id: "logs", label: "Operational Audit", icon: HiClipboardDocumentList, sub: "Review telemetry logs" },
            { id: "sites", label: "Infrastructure", icon: HiMapPin, sub: "Control geofence nodes" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                width: "100%", padding: "18px 20px", borderRadius: 20, border: "1.5px solid",
                borderColor: activeTab === tab.id ? "rgba(99,102,241,0.3)" : "transparent",
                background: activeTab === tab.id ? "rgba(99,102,241,0.1)" : "transparent",
                color: activeTab === tab.id ? "#fff" : "rgba(255,255,255,0.4)",
                fontSize: 15, fontWeight: 700, cursor: "pointer", transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                display: "flex", alignItems: "center", gap: 16,
                textAlign: "left",
                boxShadow: activeTab === tab.id ? "0 10px 30px rgba(0,0,0,0.2)" : "none"
              }}
              onMouseOver={e => { if(activeTab !== tab.id) e.currentTarget.style.background = "rgba(255,255,255,0.03)" }}
              onMouseOut={e => { if(activeTab !== tab.id) e.currentTarget.style.background = "transparent" }}
            >
              <div style={{ 
                width: 40, height: 40, borderRadius: 12, 
                background: activeTab === tab.id ? "var(--color-primary)" : "rgba(255,255,255,0.05)",
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "all 0.3s"
              }}>
                <tab.icon size={22} color={activeTab === tab.id ? "#fff" : "currentColor"} />
              </div>
              <div style={{ flex: 1 }}>
                 <p style={{ margin: 0 }}>{tab.label}</p>
                 <p style={{ margin: 0, fontSize: 11, fontWeight: 500, opacity: 0.5, marginTop: 2 }}>{tab.sub}</p>
              </div>
              {activeTab === tab.id && <HiChevronRight size={18} opacity={0.5} />}
            </button>
          ))}
        </nav>

        <div style={{ marginTop: "auto", position: "relative" }}>
          <button 
            onClick={() => router.push("/user/dashboard")}
            style={{ width: "100%", padding: "18px", borderRadius: 20, border: "1.5px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)", color: "#fff", fontSize: 15, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, transition: "all 0.3s" }}
            onMouseOver={e => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
            onMouseOut={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
          >
            Terminal Dashboard
          </button>
        </div>
      </aside>

      {/* Main Content Area - Scrollable */}
      <main style={{ flex: 1, height: "100vh", overflowY: "auto", padding: "0 60px 100px", position: "relative" }}>
        
        {/* Decorative Background Elements */}
        <div style={{ position: "fixed", top: -200, right: -200, width: 600, height: 600, background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
        <div style={{ position: "fixed", bottom: -100, left: 400, width: 400, height: 400, background: "radial-gradient(circle, rgba(6,182,212,0.05) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 1600, margin: "0 auto" }}>
          {/* Top Header Row */}
          <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", padding: "60px 0 48px" }}>
            <div>
              <h2 style={{ fontSize: 44, fontWeight: 900, letterSpacing: "-0.05em", marginBottom: 12, background: "linear-gradient(to bottom, #fff 0%, rgba(255,255,255,0.7) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {activeTab === "users" ? "Asset Management" : activeTab === "logs" ? "Telemetry Audit" : "Infrastructure Nodes"}
              </h2>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                 <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", background: "rgba(16,185,129,0.1)", borderRadius: 100, border: "1px solid rgba(16,185,129,0.2)" }}>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 10px #10b981" }} />
                    <span style={{ fontSize: 13, fontWeight: 800, color: "#10b981", letterSpacing: "0.02em" }}>SYSTEM ONLINE</span>
                 </div>
                 <p style={{ fontSize: 16, color: "rgba(255,255,255,0.4)", fontWeight: 500 }}>
                   Monitoring <span style={{ color: "#fff", fontWeight: 700 }}>{users.length} assets</span> across <span style={{ color: "#fff", fontWeight: 700 }}>{sites.length} global nodes</span>.
                 </p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ position: "relative", width: 380 }}>
                <HiMagnifyingGlass style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", color: "rgba(255,255,255,0.3)" }} size={22} />
                <input 
                  placeholder="Query global database..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ width: "100%", padding: "18px 18px 18px 52px", borderRadius: 24, border: "1.5px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#fff", outline: "none", fontSize: 15, transition: "all 0.3s" }}
                  onFocus={e => e.target.style.borderColor = "var(--color-primary)"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                />
              </div>
              {activeTab === "users" && (
                <button className="btn-primary" style={{ height: 60, padding: "0 32px", borderRadius: 24, fontSize: 15, fontWeight: 900, display: "flex", alignItems: "center", gap: 12, boxShadow: "0 20px 40px rgba(99, 102, 241, 0.25)" }}>
                  <HiUserPlus size={22} /> Provision Asset
                </button>
              )}
              {activeTab === "sites" && (
                <button 
                  onClick={() => { setEditingSite({ name: '', latitude: '', longitude: '', radius_meters: 100, address: '' }); setShowAddSite(true); }}
                  className="btn-primary" 
                  style={{ height: 60, padding: "0 32px", borderRadius: 24, fontSize: 15, fontWeight: 900, display: "flex", alignItems: "center", gap: 12, boxShadow: "0 20px 40px rgba(99, 102, 241, 0.25)" }}
                >
                  <HiMapPin size={22} /> Deploy Node
                </button>
              )}
            </div>
          </header>

          {/* Dynamic Stats Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 28, marginBottom: 48 }}>
            {[
              { label: "Active Field Assets", value: users.length, icon: HiUsers, color: "var(--color-primary)", bg: "rgba(99,102,241,0.1)" },
              { label: "Verified Check-ins", value: logs.length, icon: HiCheckBadge, color: "#10b981", bg: "rgba(16,185,129,0.1)" },
              { label: "Security Anomalies", value: "0", icon: HiShieldCheck, color: "#f43f5e", bg: "rgba(244,63,94,0.1)" },
              { label: "Global Sync Status", value: "100%", icon: HiClock, color: "#06b6d4", bg: "rgba(6,182,212,0.1)" },
            ].map((stat, i) => (
              <div key={i} className="animate-fade-in-up" style={{ padding: 32, background: "rgba(255,255,255,0.03)", borderRadius: 32, border: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", backdropFilter: "blur(10px)", animationDelay: `${i * 0.1}s` }}>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 800, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 8 }}>{stat.label}</p>
                  <p style={{ fontSize: 40, fontWeight: 900, letterSpacing: "-0.02em" }}>{stat.value}</p>
                </div>
                <div style={{ width: 64, height: 64, borderRadius: 20, background: stat.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <stat.icon size={30} color={stat.color} />
                </div>
              </div>
            ))}
          </div>

          {/* Data Explorer Card */}
          <div style={{ 
            background: "rgba(255,255,255,0.02)", borderRadius: 40, padding: 40, 
            border: "1px solid rgba(255,255,255,0.06)", minHeight: 600,
            boxShadow: "0 40px 100px rgba(0,0,0,0.4)",
            backdropFilter: "blur(20px)"
          }}>
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 500 }}>
                 <div className="loader" style={{ width: 56, height: 56, borderWidth: 4 }} />
                 <p style={{ marginTop: 24, fontSize: 18, fontWeight: 700, color: "rgba(255,255,255,0.3)" }}>Decrypting Asset Data...</p>
              </div>
            ) : activeTab === "users" ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 24 }}>
                {users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())).map((u) => (
                  <div key={u.id} className="card-hover" style={{ padding: 28, background: "rgba(255,255,255,0.03)", borderRadius: 28, border: "1.5px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 24, transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)" }}>
                    <div style={{ position: "relative" }}>
                       <Image 
                         src={u.image_url || "https://www.gravatar.com/avatar?d=mp"} 
                         alt={u.name}
                         width={72} 
                         height={72} 
                         style={{ borderRadius: 20, border: "2.5px solid rgba(255,255,255,0.1)", objectFit: "cover" }} 
                       />
                       <div style={{ position: "absolute", bottom: -2, right: -2, width: 20, height: 20, borderRadius: "50%", background: "#10b981", border: "4px solid #05050f" }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 19, fontWeight: 900, marginBottom: 2 }}>{u.name}</p>
                      <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", fontWeight: 500 }}>{u.email}</p>
                    </div>
                    <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 12 }}>
                      <StatusChip label={(u.role || 'USER').toUpperCase()} variant={u.role === "admin" ? "success" : "neutral"} />
                      <button 
                        onClick={() => setEditingUser(u)}
                        style={{ width: 44, height: 44, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "var(--color-primary)", cursor: "pointer", borderRadius: 14, transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center" }}
                        onMouseOver={e => e.currentTarget.style.background = "rgba(99,102,241,0.1)"}
                        onMouseOut={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                      >
                        <HiPencilSquare size={22} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeTab === "logs" ? (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 14px" }}>
                  <thead>
                    <tr style={{ textAlign: "left", fontSize: 12, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
                      <th style={{ padding: "0 32px" }}>Personnel Identity</th>
                      <th style={{ padding: "0 32px" }}>Location Node</th>
                      <th style={{ padding: "0 32px" }}>Verification Details</th>
                      <th style={{ padding: "0 32px", textAlign: "right" }}>System Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((l) => (
                      <tr key={l.id} className="row-hover" style={{ background: "rgba(255,255,255,0.03)", transition: "all 0.2s" }}>
                        <td style={{ padding: "24px 32px", borderTopLeftRadius: 24, borderBottomLeftRadius: 24 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                            <div style={{ width: 12, height: 12, borderRadius: "50%", background: l.type === "entry" ? "#10b981" : "#f59e0b", boxShadow: `0 0 12px ${l.type === "entry" ? "#10b981" : "#f59e0b"}` }} />
                            <span style={{ fontSize: 16, fontWeight: 900 }}>{l.user_name}</span>
                          </div>
                        </td>
                        <td style={{ padding: "24px 32px" }}>
                           <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <HiGlobeAmericas size={18} color="rgba(255,255,255,0.3)" />
                              <span style={{ fontWeight: 700, color: "rgba(255,255,255,0.8)" }}>{l.site || 'Remote Check-in'}</span>
                           </div>
                        </td>
                        <td style={{ padding: "24px 32px" }}>
                           <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", fontWeight: 500, maxWidth: 300, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{l.address || "Encrypted Coordinate String"}</p>
                        </td>
                        <td style={{ padding: "24px 32px", borderTopRightRadius: 24, borderBottomRightRadius: 24, textAlign: "right" }}>
                          <p style={{ fontSize: 17, fontWeight: 900, marginBottom: 4 }}>{new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
                          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", fontWeight: 700, letterSpacing: "0.05em" }}>{new Date(l.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 28 }}>
                {sites.map((s) => (
                  <div key={s.id} className="card-hover" style={{ padding: 36, background: "rgba(255,255,255,0.03)", borderRadius: 36, border: "1.5px solid rgba(255,255,255,0.06)", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, background: "radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />
                    
                    <div style={{ width: 64, height: 64, borderRadius: 20, background: "rgba(99,102,241,0.12)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28, border: "1px solid rgba(99,102,241,0.2)" }}>
                      <HiMapPin size={32} color="var(--color-primary)" />
                    </div>
                    <h3 style={{ fontSize: 24, fontWeight: 900, marginBottom: 12, letterSpacing: "-0.03em" }}>{s.name}</h3>
                    <p style={{ fontSize: 15, color: "rgba(255,255,255,0.4)", marginBottom: 32, lineHeight: 1.6, minHeight: 48 }}>{s.address || "Distributed Network Point"}</p>
                    
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingTop: 28, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                      <div>
                        <p style={{ fontSize: 11, fontWeight: 900, color: "rgba(255,255,255,0.2)", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 6 }}>Geofence Precision</p>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                           <p style={{ fontSize: 28, fontWeight: 900, color: "var(--color-primary)", lineHeight: 1 }}>{s.radius_meters}</p>
                           <span style={{ fontSize: 14, fontWeight: 800, color: "rgba(255,255,255,0.2)", marginTop: 6 }}>METERS</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => { setEditingSite(s); setShowAddSite(true); }}
                        style={{ height: 48, padding: "0 24px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", cursor: "pointer", borderRadius: 16, fontWeight: 800, fontSize: 14, transition: "all 0.2s" }}
                        onMouseOver={e => e.currentTarget.style.borderColor = "var(--color-primary)"}
                        onMouseOut={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"}
                      >
                        Adjust Node
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

        {/* Edit User Modal */}
        {editingUser && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,25,0.7)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 40 }}>
            <div className="glass elevation-3" style={{ background: "var(--color-surface)", borderRadius: 40, width: "100%", maxWidth: 900, padding: 50, border: "1px solid rgba(255,255,255,0.1)", position: "relative", boxShadow: "0 50px 100px rgba(0,0,0,0.5)" }}>
              
              {/* Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40 }}>
                <div>
                  <h2 style={{ fontSize: 32, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em" }}>Personnel Configuration</h2>
                  <p style={{ fontSize: 14, color: "var(--color-on-surface-subtle)", fontWeight: 500 }}>Modify clearance and operational parameters for <span style={{ color: "var(--color-primary)" }}>{editingUser.name}</span></p>
                </div>
                <button 
                  onClick={() => setEditingUser(null)} 
                  style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--color-surface-container-high)", border: "none", cursor: "pointer", color: "var(--color-on-surface-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  <HiXCircle size={32} />
                </button>
              </div>

              <form 
                onSubmit={handleUpdateUser}
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}
              >
                {/* Left Column - Identity */}
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ padding: "24px", background: "var(--color-surface-container-low)", borderRadius: 28, border: "1px solid var(--color-outline)" }}>
                    <h3 style={{ fontSize: 11, fontWeight: 800, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: 20 }}>Identity & Access</h3>
                    
                    <div style={{ marginBottom: 20 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>Access Role</label>
                      <div style={{ position: "relative" }}>
                        <HiShieldCheck size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--color-on-surface-muted)" }} />
                        <select 
                          value={editingUser.role} 
                          onChange={e => setEditingUser({...editingUser, role: e.target.value})}
                          onFocus={(e) => e.target.parentElement.style.borderColor = "var(--color-primary)"}
                          onBlur={(e) => e.target.parentElement.style.borderColor = "var(--color-outline)"}
                          style={{ width: "100%", padding: "14px 14px 14px 42px", borderRadius: 16, border: "1.5px solid var(--color-outline)", background: "var(--color-surface-container-low)", color: "var(--color-on-surface)", fontWeight: 700, appearance: "none", outline: "none", transition: "all 0.3s" }}
                        >
                          <option value="user">Field Personnel</option>
                          <option value="admin">System Administrator</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 16 }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>Dept</label>
                        <div style={{ position: "relative" }}>
                          <HiUsers size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--color-on-surface-muted)" }} />
                          <input 
                            value={editingUser.department || ""} 
                            onChange={e => setEditingUser({...editingUser, department: e.target.value})}
                            onFocus={(e) => e.target.style.borderColor = "var(--color-primary)"}
                            onBlur={(e) => e.target.style.borderColor = "var(--color-outline)"}
                            placeholder="IT"
                            style={{ width: "100%", padding: "14px 14px 14px 42px", borderRadius: 16, border: "1.5px solid var(--color-outline)", background: "var(--color-surface-container-low)", color: "var(--color-on-surface)", fontWeight: 600, outline: "none", transition: "all 0.3s" }}
                          />
                        </div>
                      </div>
                      <div style={{ flex: 1.5 }}>
                        <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>Phone</label>
                        <div style={{ position: "relative" }}>
                          <HiAdjustmentsHorizontal size={18} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--color-on-surface-muted)" }} />
                          <input 
                            value={editingUser.phone || ""} 
                            onChange={e => setEditingUser({...editingUser, phone: e.target.value})}
                            onFocus={(e) => e.target.style.borderColor = "var(--color-primary)"}
                            onBlur={(e) => e.target.style.borderColor = "var(--color-outline)"}
                            placeholder="7538057669"
                            style={{ width: "100%", padding: "14px 14px 14px 42px", borderRadius: 16, border: "1.5px solid var(--color-outline)", background: "var(--color-surface-container-low)", color: "var(--color-on-surface)", fontWeight: 600, outline: "none", transition: "all 0.3s" }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column - Worksite Assignment */}
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ padding: "24px", background: "rgba(99, 102, 241, 0.05)", borderRadius: 28, border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                    <h3 style={{ fontSize: 11, fontWeight: 800, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: 20 }}>Worksite Assignment</h3>
                    
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <select 
                        value={editingUser.site_id || ""} 
                        onChange={e => {
                          const selectedSite = sites.find(s => s.id === e.target.value);
                          setEditingUser({
                            ...editingUser, 
                            site_id: e.target.value,
                            work_site_lat: selectedSite?.latitude || editingUser.work_site_lat,
                            work_site_lng: selectedSite?.longitude || editingUser.work_site_lng
                          });
                        }}
                        style={{ width: "100%", padding: 14, borderRadius: 14, border: "1.5px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.02)", color: "#fff", fontWeight: 700, marginBottom: 14, outline: "none" }}
                      >
                        <option value="">Custom Manual Coordinates</option>
                        {sites.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>

                      <div style={{ display: "flex", gap: 12 }}>
                        <div style={{ flex: 1, position: "relative" }}>
                          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 10, fontWeight: 900, color: "rgba(255,255,255,0.3)" }}>LAT</span>
                          <input 
                            type="number" step="any"
                            value={editingUser.work_site_lat || ""} 
                            onChange={e => setEditingUser({...editingUser, work_site_lat: e.target.value})}
                            style={{ width: "100%", padding: "12px 12px 12px 40px", borderRadius: 12, border: "1.5px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.02)", color: "#fff", fontWeight: 700, fontSize: 13 }}
                          />
                        </div>
                        <div style={{ flex: 1, position: "relative" }}>
                          <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 10, fontWeight: 900, color: "rgba(255,255,255,0.3)" }}>LNG</span>
                          <input 
                            type="number" step="any"
                            value={editingUser.work_site_lng || ""} 
                            onChange={e => setEditingUser({...editingUser, work_site_lng: e.target.value})}
                            style={{ width: "100%", padding: "12px 12px 12px 40px", borderRadius: 12, border: "1.5px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.02)", color: "#fff", fontWeight: 700, fontSize: 13 }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Full Width Footer Row */}
                <div style={{ gridColumn: "span 2", display: "flex", gap: 16, marginTop: 16 }}>
                  <button 
                    type="button" 
                    onClick={() => setEditingUser(null)}
                    style={{ flex: 1, padding: "20px", borderRadius: 20, border: "1px solid var(--color-outline)", background: "none", color: "var(--color-on-surface)", fontWeight: 700, cursor: "pointer" }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary" 
                    style={{ flex: 2, padding: "20px", borderRadius: 20, fontSize: 16, fontWeight: 800, boxShadow: "0 12px 24px rgba(99, 102, 241, 0.3)" }}
                  >
                    Sync Operational Units
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}


        {showAddSite && editingSite && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,25,0.7)", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 40 }}>
            <div className="glass elevation-3" style={{ background: "var(--color-surface)", borderRadius: 40, width: "100%", maxWidth: 1000, padding: 50, border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 50px 100px rgba(0,0,0,0.5)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40 }}>
                <div>
                  <h2 style={{ fontSize: 32, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em" }}>{editingSite.id ? 'Infrastructure Node Config' : 'Deploy New Node'}</h2>
                  <p style={{ fontSize: 14, color: "var(--color-on-surface-subtle)", fontWeight: 500 }}>Define geographic coordinates and operational geofence radius.</p>
                </div>
                <button 
                  onClick={() => setShowAddSite(false)} 
                  style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--color-surface-container-high)", border: "none", cursor: "pointer", color: "var(--color-on-surface-subtle)", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  <HiXCircle size={32} />
                </button>
              </div>
              <form 
                onSubmit={async (e) => {
                  e.preventDefault();
                  const method = editingSite.id ? 'PATCH' : 'POST';
                  await fetch('/api/admin/sites', {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(editingSite)
                  });
                  setShowAddSite(false);
                  fetchData();
                }}
                style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 40 }}
              >
                {/* Left Column - Geography */}
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ padding: "28px", background: "var(--color-surface-container-low)", borderRadius: 28, border: "1px solid var(--color-outline)" }}>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: "0.15em", display: "block", marginBottom: 20 }}>Geographic Identity</label>
                    
                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>Node Designation</label>
                      <div style={{ position: "relative" }}>
                        <HiGlobeAmericas size={20} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--color-on-surface-muted)" }} />
                        <input 
                          value={editingSite.name} 
                          onChange={e => setEditingSite({...editingSite, name: e.target.value})}
                          onFocus={(e) => e.target.parentElement.style.borderColor = "var(--color-primary)"}
                          onBlur={(e) => e.target.parentElement.style.borderColor = "var(--color-outline)"}
                          placeholder="e.g. South Branch"
                          required
                          style={{ width: "100%", padding: "16px 16px 16px 48px", borderRadius: 18, border: "1.5px solid var(--color-outline)", background: "var(--color-surface-container-low)", color: "var(--color-on-surface)", fontWeight: 700, outline: "none", transition: "all 0.3s" }}
                        />
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 16 }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>Latitude</label>
                        <input 
                          type="number" step="any"
                          value={editingSite.latitude} 
                          onChange={e => setEditingSite({...editingSite, latitude: e.target.value})}
                          onFocus={(e) => e.target.style.borderColor = "var(--color-primary)"}
                          onBlur={(e) => e.target.style.borderColor = "var(--color-outline)"}
                          required
                          style={{ width: "100%", padding: 16, borderRadius: 18, border: "1.5px solid var(--color-outline)", background: "var(--color-surface-container-low)", color: "var(--color-on-surface)", fontWeight: 700, outline: "none", transition: "all 0.3s" }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>Longitude</label>
                        <input 
                          type="number" step="any"
                          value={editingSite.longitude} 
                          onChange={e => setEditingSite({...editingSite, longitude: e.target.value})}
                          onFocus={(e) => e.target.style.borderColor = "var(--color-primary)"}
                          onBlur={(e) => e.target.style.borderColor = "var(--color-outline)"}
                          required
                          style={{ width: "100%", padding: 16, borderRadius: 18, border: "1.5px solid var(--color-outline)", background: "var(--color-surface-container-low)", color: "var(--color-on-surface)", fontWeight: 700, outline: "none", transition: "all 0.3s" }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column - Constraints */}
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div style={{ padding: "28px", background: "rgba(99, 102, 241, 0.05)", borderRadius: 28, border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-primary)", textTransform: "uppercase", letterSpacing: "0.15em", display: "block", marginBottom: 20 }}>Operational Constraints</label>
                    
                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>Geofence Radius (meters)</label>
                      <div style={{ position: "relative" }}>
                        <HiMapPin size={20} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--color-on-surface-muted)" }} />
                        <input 
                          type="number"
                          value={editingSite.radius_meters} 
                          onChange={e => setEditingSite({...editingSite, radius_meters: e.target.value})}
                          onFocus={(e) => e.target.parentElement.style.borderColor = "var(--color-primary)"}
                          onBlur={(e) => e.target.parentElement.style.borderColor = "var(--color-outline)"}
                          required
                          style={{ width: "100%", padding: "16px 16px 16px 48px", borderRadius: 18, border: "1.5px solid var(--color-outline)", background: "var(--color-surface-container-low)", color: "var(--color-on-surface)", fontWeight: 700, outline: "none", transition: "all 0.3s" }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>Physical Address</label>
                      <textarea 
                        value={editingSite.address || ""} 
                        onChange={e => setEditingSite({...editingSite, address: e.target.value})}
                        onFocus={(e) => e.target.style.borderColor = "var(--color-primary)"}
                        onBlur={(e) => e.target.style.borderColor = "var(--color-outline)"}
                        placeholder="Full physical address..."
                        style={{ width: "100%", padding: 16, borderRadius: 18, border: "1.5px solid var(--color-outline)", background: "var(--color-surface-container-low)", color: "var(--color-on-surface)", fontWeight: 600, minHeight: 120, resize: "none", outline: "none", transition: "all 0.3s" }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div style={{ gridColumn: "span 2", display: "flex", gap: 20, marginTop: 20 }}>
                  {editingSite.id && (
                    <button 
                      type="button"
                      onClick={async () => {
                        if (confirm("Delete this site?")) {
                          await fetch(`/api/admin/sites?id=${editingSite.id}`, { method: 'DELETE' });
                          setShowAddSite(false);
                          fetchData();
                        }
                      }}
                      style={{ flex: 1, padding: 20, borderRadius: 20, border: "1.5px solid var(--color-error)", background: "none", color: "var(--color-error)", fontWeight: 800, cursor: "pointer", transition: "all 0.2s" }}
                    >
                      Decommission Node
                    </button>
                  )}
                  <button type="submit" className="btn-primary" style={{ flex: 2, padding: 20, borderRadius: 20, fontSize: 16, fontWeight: 800, boxShadow: "0 12px 24px rgba(99, 102, 241, 0.3)" }}>
                    {editingSite.id ? 'Sync Node Parameters' : 'Authorize Deployment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}


    </div>
  );
}

