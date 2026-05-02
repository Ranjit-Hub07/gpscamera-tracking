"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { 
  HiShieldCheck, 
  HiLockClosed, 
  HiEnvelope, 
  HiEye, 
  HiEyeSlash,
  HiAdjustmentsHorizontal,
  HiArrowRight,
  HiCpuChip
} from "react-icons/hi2";
import { useAuth } from "../../context/AuthContext";

function AdminLoginForm() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in as admin, skip to panel
  useEffect(() => {
    if (!authLoading && isAuthenticated && user?.role === "admin") {
      router.push("/admin");
    }
  }, [isAuthenticated, user, authLoading, router]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        if (result.error === "CredentialsSignin") {
          setError("Access Denied: Invalid admin credentials.");
        } else {
          setError(result.error || "Authentication failed.");
        }
        setLoading(false);
      } else {
        // Check if role is admin after a short delay to allow session to update
        setTimeout(() => {
          if (user?.role !== "admin") {
            setError("Access Denied: Your account does not have admin clearance.");
            setLoading(false);
          }
        }, 2000);
        router.refresh();
      }
    } catch (err) {
      console.error("Admin login error:", err);
      setError("System connection failure. Please verify database connectivity.");
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#050510",
      padding: "20px",
      fontFamily: "'Inter', sans-serif",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Tech Grid Background */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "linear-gradient(rgba(99, 102, 241, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.05) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        zIndex: 0
      }} />

      {/* Cyber Blobs */}
      <div style={{ 
        position: "absolute", top: "10%", right: "10%", width: "40vw", height: "40vw", 
        background: "radial-gradient(circle, rgba(79, 70, 229, 0.15) 0%, transparent 70%)",
        filter: "blur(60px)", zIndex: 1
      }} />
      <div style={{ 
        position: "absolute", bottom: "10%", left: "10%", width: "30vw", height: "30vw", 
        background: "radial-gradient(circle, rgba(6, 182, 212, 0.1) 0%, transparent 70%)",
        filter: "blur(50px)", zIndex: 1
      }} />

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 420 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 80, height: 80, borderRadius: 24, background: "var(--gradient-brand)",
            margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 20px 40px rgba(79, 70, 229, 0.4)",
            border: "2px solid rgba(255,255,255,0.1)",
            position: "relative"
          }}>
            <HiShieldCheck size={40} color="#fff" />
            <div style={{
              position: "absolute", inset: -4, borderRadius: 28,
              border: "2px dashed rgba(255,255,255,0.2)",
              animation: "spin 10s linear infinite"
            }} />
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: "#fff", letterSpacing: "-0.04em", marginBottom: 8 }}>
            Command <span style={{ color: "var(--color-primary)" }}>Center</span>
          </h1>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.2em" }}>
            Restricted Admin Portal
          </p>
          {(isAuthenticated || user) && (
            <button 
              onClick={() => {
                const { signOut } = require("next-auth/react");
                signOut({ redirect: false });
                window.location.reload();
              }}
              style={{ 
                marginTop: 16, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                padding: "8px 16px", borderRadius: 12, color: "var(--color-primary)", fontSize: 12, fontWeight: 700, cursor: "pointer"
              }}
            >
              Clear Current Session
            </button>
          )}
        </div>

        {/* Login Form */}
        <div style={{
          background: "rgba(15, 15, 35, 0.8)",
          backdropFilter: "blur(20px)",
          borderRadius: 32,
          padding: 32,
          border: "1px solid rgba(255,255,255,0.1)",
          boxShadow: "0 40px 80px rgba(0,0,0,0.5)"
        }}>
          {error && (
            <div style={{ 
              padding: "14px", background: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", 
              borderRadius: 16, color: "#ef4444", fontSize: 13, fontWeight: 700, marginBottom: 24, textAlign: "center"
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleAdminLogin} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>
                Admin Email
              </label>
              <div style={{ position: "relative" }}>
                <HiEnvelope size={20} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: isFocused === "email" ? "var(--color-primary)" : "rgba(255,255,255,0.3)" }} />
                <input 
                  type="email" required placeholder="admin@geotrack.ops"
                  value={email} onChange={e => setEmail(e.target.value)}
                  onFocus={() => setIsFocused("email")} onBlur={() => setIsFocused("")}
                  style={{
                    width: "100%", padding: "16px 16px 16px 48px", borderRadius: 16,
                    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)",
                    color: "#fff", fontSize: 15, fontWeight: 600, outline: "none", transition: "all 0.3s",
                    borderColor: isFocused === "email" ? "var(--color-primary)" : "rgba(255,255,255,0.1)"
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.1em", display: "block", marginBottom: 10, marginLeft: 4 }}>
                Security Token
              </label>
              <div style={{ position: "relative" }}>
                <HiLockClosed size={20} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: isFocused === "pass" ? "var(--color-primary)" : "rgba(255,255,255,0.3)" }} />
                <input 
                  type={showPassword ? "text" : "password"} required placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)}
                  onFocus={() => setIsFocused("pass")} onBlur={() => setIsFocused("")}
                  style={{
                    width: "100%", padding: "16px 48px 16px 48px", borderRadius: 16,
                    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)",
                    color: "#fff", fontSize: 15, fontWeight: 600, outline: "none", transition: "all 0.3s",
                    borderColor: isFocused === "pass" ? "var(--color-primary)" : "rgba(255,255,255,0.1)"
                  }}
                />
                <button 
                  type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "rgba(255,255,255,0.3)", cursor: "pointer" }}
                >
                  {showPassword ? <HiEyeSlash size={20} /> : <HiEye size={20} />}
                </button>
              </div>
            </div>

            <button 
              type="submit" disabled={loading}
              className="btn-primary"
              style={{
                width: "100%", padding: 18, marginTop: 10, fontSize: 16, fontWeight: 800,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
                boxShadow: "0 10px 25px rgba(79, 70, 229, 0.4)",
                opacity: loading ? 0.7 : 1,
                cursor: loading ? "default" : "pointer"
              }}
            >
              {loading ? <div style={{ width: 24, height: 24, border: "3px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} /> : (
                <>Initialize Session <HiArrowRight size={20} /></>
              )}
            </button>
          </form>

          {/* Footer inside card */}
          <div style={{ marginTop: 32, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <HiCpuChip size={18} color="rgba(255,255,255,0.2)" />
              <span style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.2)", textTransform: "uppercase" }}>Node: Admin-01</span>
            </div>
            <button onClick={() => router.push("/login")} style={{ background: "none", border: "none", fontSize: 12, color: "rgba(255,255,255,0.4)", fontWeight: 700, cursor: "pointer" }}>
              Standard Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#050510" }}>
        <div style={{ width: 40, height: 40, border: "4px solid var(--color-primary)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      </div>
    }>
      <AdminLoginForm />
    </Suspense>
  );
}
