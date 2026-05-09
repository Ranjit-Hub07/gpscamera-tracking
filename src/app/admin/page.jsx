"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { HiXCircle, HiGlobeAmericas, HiShieldCheck, HiMapPin } from "react-icons/hi2";

// Import new components
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminStatCards from "../components/admin/AdminStatCards";
import AdminDashboard from "../components/admin/AdminDashboard";
import AdminUserList from "../components/admin/AdminUserList";
import AdminLogAudit from "../components/admin/AdminLogAudit";
import AdminSiteManager from "../components/admin/AdminSiteManager";
import LocationPicker from "../components/admin/LocationPicker";

export default function AdminPanel() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [editingSite, setEditingSite] = useState(null);
  const [showAddSite, setShowAddSite] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch all data regardless of tab to populate dashboard stats
      const [uRes, lRes, sRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/logs'),
        fetch('/api/admin/sites')
      ]);
      
      const [uData, lData, sData] = await Promise.all([uRes.json(), lRes.json(), sRes.json()]);
      
      setUsers(uData);
      setLogs(lData);
      setSites(sData);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/admin/login");
    } else if (user?.role === "admin") {
      fetchData();
    }
  }, [user, authLoading, fetchData, router]);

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
      <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#050510" }}>
        <div className="loader" style={{ width: 40, height: 40, border: "3px solid var(--color-primary)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a19", display: "flex", fontFamily: "'Inter', sans-serif", color: "#fff" }}>
      
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main style={{ flex: 1, padding: "60px 80px", overflowY: "auto", height: "100vh" }}>
        
        {/* Header */}
        <header style={{ marginBottom: 48 }}>
           <h2 style={{ fontSize: 36, fontWeight: 900, letterSpacing: "-0.04em", marginBottom: 8, background: "linear-gradient(to right, #fff, rgba(255,255,255,0.4))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
             {activeTab === "dashboard" ? "Operational Command" : 
              activeTab === "users" ? "Personnel Asset Registry" : 
              activeTab === "logs" ? "Telemetery Verification Audit" : "Infrastructure Nodes"}
           </h2>
           <p style={{ fontSize: 14, color: "rgba(255,255,255,0.3)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.15em" }}>
             {loading ? "Synchronizing satellite uplink..." : "System Status: Online & Secured"}
           </p>
        </header>

        {/* Stats Cards (Always show on dashboard, maybe others too?) */}
        <AdminStatCards usersCount={users.length} logsCount={logs.length} sitesCount={sites.length} />

        {/* Dynamic Content */}
        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "40vh" }}>
             <div className="loader" style={{ width: 48, height: 48 }} />
             <p style={{ marginTop: 24, fontSize: 14, color: "rgba(255,255,255,0.2)", fontWeight: 700 }}>Decrypting Mission Data...</p>
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && <AdminDashboard users={users} logs={logs} sites={sites} />}
            {activeTab === "users" && (
              <AdminUserList 
                users={users} 
                onEdit={setEditingUser} 
                onAdd={() => setEditingUser({ name: '', email: '', role: 'user', department: '', phone: '', site_id: '' })} 
              />
            )}
            {activeTab === "logs" && <AdminLogAudit logs={logs} />}
            {activeTab === "sites" && <AdminSiteManager sites={sites} onEdit={setEditingSite} onAdd={() => { setEditingSite({ name: '', latitude: 20.5937, longitude: 78.9629, radius_meters: 100, address: '' }); setShowAddSite(true); }} />}
          </>
        )}

        {/* Modals */}
        {editingUser && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,25,0.8)", backdropFilter: "blur(20px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 40 }}>
            <div style={{ background: "#111122", borderRadius: 32, width: "100%", maxWidth: 900, padding: 48, border: "1px solid rgba(255,255,255,0.1)", position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
                <h3 style={{ fontSize: 24, fontWeight: 900 }}>{editingUser.id ? 'Personnel Configuration' : 'Provision New Asset'}</h3>
                <button onClick={() => setEditingUser(null)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer" }}><HiXCircle size={32} /></button>
              </div>
              
              <form 
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const method = editingUser.id ? "PATCH" : "POST";
                    const res = await fetch("/api/admin/users", {
                      method,
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(editingUser),
                    });
                    if (res.ok) {
                      setEditingUser(null);
                      fetchData();
                    } else {
                      const data = await res.json();
                      alert(data.error || "Error processing request");
                    }
                  } catch (err) {
                    console.error("Error updating/creating user:", err);
                  }
                }} 
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  {!editingUser.id && (
                    <>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Full Name</label>
                        <input 
                          value={editingUser.name || ""} 
                          onChange={e => setEditingUser({...editingUser, name: e.target.value})}
                          required
                          placeholder="e.g. John Doe"
                          style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", outline: "none" }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Email Address</label>
                        <input 
                          type="email"
                          value={editingUser.email || ""} 
                          onChange={e => setEditingUser({...editingUser, email: e.target.value})}
                          required
                          placeholder="john@example.com"
                          style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", outline: "none" }}
                        />
                      </div>
                    </>
                  )}
                  {editingUser.id && (
                    <div style={{ padding: 20, background: "rgba(255,255,255,0.02)", borderRadius: 20, border: "1px solid rgba(255,255,255,0.05)" }}>
                       <p style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", marginBottom: 4 }}>Modifying Asset</p>
                       <p style={{ fontSize: 18, fontWeight: 900, color: "#fff" }}>{editingUser.name}</p>
                       <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>{editingUser.email}</p>
                    </div>
                  )}
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Access Role</label>
                    <select 
                      value={editingUser.role} 
                      onChange={e => setEditingUser({...editingUser, role: e.target.value})}
                      style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontWeight: 700, outline: "none" }}
                    >
                      <option value="user">Field Personnel</option>
                      <option value="admin">System Administrator</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Worksite Assignment</label>
                    <select 
                      value={editingUser.site_id || ""} 
                      onChange={e => setEditingUser({...editingUser, site_id: e.target.value})}
                      style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", fontWeight: 700, outline: "none" }}
                    >
                      <option value="">No specific site</option>
                      {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Department</label>
                    <input 
                      value={editingUser.department || ""} 
                      onChange={e => setEditingUser({...editingUser, department: e.target.value})}
                      placeholder="e.g. Engineering"
                      style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", outline: "none" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Phone Contact</label>
                    <input 
                      value={editingUser.phone || ""} 
                      onChange={e => setEditingUser({...editingUser, phone: e.target.value})}
                      placeholder="+1 234 567 890"
                      style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", outline: "none" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Override Work Coordinates (Optional)</label>
                    <LocationPicker 
                      lat={editingUser.work_site_lat} 
                      lng={editingUser.work_site_lng} 
                      onLocationSelect={(lat, lng) => setEditingUser({...editingUser, work_site_lat: lat, work_site_lng: lng})} 
                    />
                  </div>
                </div>
                <div style={{ gridColumn: "span 2", display: "flex", gap: 16, marginTop: 16 }}>
                   {editingUser.id && (
                     <button 
                       type="button" 
                       onClick={async () => { 
                         if(confirm(`Revoke all access for ${editingUser.name}?`)) { 
                           await fetch(`/api/admin/users?id=${editingUser.id}`, { method: 'DELETE' }); 
                           setEditingUser(null); 
                           fetchData(); 
                         } 
                       }} 
                       style={{ flex: 1, padding: 18, borderRadius: 16, background: "none", border: "1px solid #ef4444", color: "#ef4444", fontWeight: 800, cursor: "pointer" }}
                     >
                       Revoke Asset Access
                     </button>
                   )}
                   <button type="submit" className="btn-primary" style={{ flex: 2, padding: 18, borderRadius: 16, fontSize: 16, fontWeight: 900 }}>
                     {editingUser.id ? 'Synchronize Operational Parameters' : 'Authorize Asset Provisioning'}
                   </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {(editingSite || showAddSite) && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(10,10,25,0.8)", backdropFilter: "blur(20px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 40 }}>
            <div style={{ background: "#111122", borderRadius: 32, width: "100%", maxWidth: 900, padding: 48, border: "1px solid rgba(255,255,255,0.1)", position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
                <h3 style={{ fontSize: 24, fontWeight: 900 }}>{editingSite.id ? 'Node Configuration' : 'Deploy New Node'}</h3>
                <button onClick={() => { setEditingSite(null); setShowAddSite(false); }} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer" }}><HiXCircle size={32} /></button>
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
                  setEditingSite(null);
                  setShowAddSite(false);
                  fetchData();
                }}
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Node Name</label>
                    <input 
                      value={editingSite.name} 
                      onChange={e => setEditingSite({...editingSite, name: e.target.value})}
                      required
                      style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", outline: "none" }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Select Node Location on Map</label>
                    <LocationPicker 
                      lat={editingSite.latitude} 
                      lng={editingSite.longitude} 
                      onLocationSelect={(lat, lng) => setEditingSite({...editingSite, latitude: lat, longitude: lng})} 
                    />
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Geofence Radius (m)</label>
                    <input type="number" value={editingSite.radius_meters} onChange={e => setEditingSite({...editingSite, radius_meters: e.target.value})} required style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff" }} />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", display: "block", marginBottom: 8 }}>Physical Address</label>
                    <textarea value={editingSite.address || ""} onChange={e => setEditingSite({...editingSite, address: e.target.value})} style={{ width: "100%", padding: 14, borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#fff", minHeight: 80, resize: "none" }} />
                  </div>
                </div>
                <div style={{ gridColumn: "span 2", display: "flex", gap: 16, marginTop: 16 }}>
                   {editingSite.id && (
                     <button type="button" onClick={async () => { if(confirm("Delete node?")) { await fetch(`/api/admin/sites?id=${editingSite.id}`, { method: 'DELETE' }); setEditingSite(null); fetchData(); } }} style={{ flex: 1, padding: 18, borderRadius: 16, background: "none", border: "1px solid #ef4444", color: "#ef4444", fontWeight: 800 }}>Decommission Node</button>
                   )}
                   <button type="submit" className="btn-primary" style={{ flex: 2, padding: 18, borderRadius: 16, fontSize: 16, fontWeight: 900 }}>{editingSite.id ? 'Synchronize Parameters' : 'Authorize Deployment'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
