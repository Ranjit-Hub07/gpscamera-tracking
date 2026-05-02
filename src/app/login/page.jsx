"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  HiEnvelope, 
  HiLockClosed, 
  HiEye, 
  HiEyeSlash, 
  HiMapPin,
  HiChevronRight,
  HiGlobeAmericas,
  HiShieldCheck,
  HiSparkles
} from "react-icons/hi2";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";

import { useAuth } from "../context/AuthContext";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginWithGoogle, login, isLoading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState("");
  const [animateIn, setAnimateIn] = useState(false);
  const [error, setError] = useState("");

  const urlError = searchParams.get("error");

  useEffect(() => {
    const timer = setTimeout(() => setAnimateIn(true), 100);
    if (urlError) {
      if (urlError === "CredentialsSignin") {
        setError("Invalid email or access key. Please check your credentials.");
      } else if (urlError === "OAuthSignin" || urlError === "OAuthCallback") {
        setError("Identity synchronization failed. Please try again.");
      } else {
        setError("An authentication protocol error occurred.");
      }
    }
    return () => clearTimeout(timer);
  }, [urlError]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    const result = await login(email, password);
    if (result?.error) {
      setError("Invalid email or access key");
    } else {
      router.push("/user/dashboard");
      router.refresh();
    }
  };

  return (
    <div
      id="login-page"
      style={{
        minHeight: "100vh",
        maxWidth: 480,
        margin: "0 auto",
        background: "var(--color-surface)",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', sans-serif"
      }}
    >
      {/* Animated Background Elements */}
      <div 
        className="animate-blob"
        style={{ 
          position: "absolute", top: "-5%", left: "-10%", width: 300, height: 300, 
          background: "rgba(99, 102, 241, 0.15)", borderRadius: "50%", filter: "blur(60px)",
          zIndex: 0
        }} 
      />
      <div 
        className="animate-blob"
        style={{ 
          position: "absolute", bottom: "10%", right: "-15%", width: 350, height: 350, 
          background: "rgba(6, 182, 212, 0.12)", borderRadius: "50%", filter: "blur(70px)",
          animationDelay: "2s", zIndex: 0
        }} 
      />

      {/* Main Content Scrollable */}
      <div style={{ position: "relative", zIndex: 1, flex: 1, overflowY: "auto", display: "flex", flexDirection: "column" }}>
        
        {/* Top Branding Section */}
        <div style={{ padding: "60px 24px 40px", textAlign: "center" }}>
          <div style={{ position: "relative", width: 90, height: 90, margin: "0 auto 28px" }}>
            {/* Spinning Glow Ring */}
            <div style={{
              position: "absolute", inset: -8, borderRadius: 28,
              background: "conic-gradient(from 0deg, transparent, var(--color-primary), var(--color-cyan), transparent)",
              animation: "spin 4s linear infinite",
              opacity: 0.6
            }} />
            <div style={{
              position: "absolute", inset: 2, borderRadius: 24,
              background: "var(--gradient-brand)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 12px 32px rgba(99, 102, 241, 0.4)",
              border: "1.5px solid rgba(255,255,255,0.2)"
            }}>
              <HiMapPin size={44} color="#fff" />
            </div>
            {/* Float sparkles */}
            <HiSparkles size={20} color="var(--color-amber)" style={{ position: "absolute", top: -10, right: -10, animation: "floatY 3s infinite" }} />
          </div>

          <h1 style={{ fontSize: 36, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em", marginBottom: 12 }}>
            GeoTrack <span style={{ color: "var(--color-primary)" }}>Ops</span>
          </h1>
          <p style={{ fontSize: 16, color: "var(--color-on-surface-subtle)", fontWeight: 500, maxWidth: "260px", margin: "0 auto" }}>
            The next generation of secure GPS workforce management.
          </p>
        </div>

        {/* Form Card */}
        <div
          className="glass elevation-1"
          style={{
            margin: "0 24px 24px",
            padding: "32px 28px",
            borderRadius: 32,
            border: "1.5px solid var(--glass-border)",
            opacity: animateIn ? 1 : 0,
            transform: animateIn ? "translateY(0)" : "translateY(32px)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
          }}
        >
          {error && (
            <div style={{ 
              padding: "12px", 
              background: "var(--color-error-bg)", 
              color: "var(--color-error)", 
              borderRadius: "12px", 
              fontSize: "14px", 
              fontWeight: "600", 
              textAlign: "center", 
              marginBottom: "20px",
              border: "1px solid var(--color-error)"
            }}>
              {error}
            </div>
          )}
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Email field */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase", letterSpacing: "0.08em", marginLeft: 4 }}>Email ID</label>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", color: isFocused === "email" ? "var(--color-primary)" : "var(--color-on-surface-muted)", transition: "all 0.3s" }}>
                  <HiEnvelope size={22} />
                </div>
                <input
                  type="email"
                  placeholder="name@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setIsFocused("email")}
                  onBlur={() => setIsFocused("")}
                  style={{
                    width: "100%", padding: "18px 20px 18px 52px", borderRadius: 18,
                    border: isFocused === "email" ? "2.5px solid var(--color-primary)" : "1.5px solid var(--color-outline)",
                    background: "var(--color-surface-container-low)", fontSize: 16, fontWeight: 600, color: "var(--color-on-surface)",
                    outline: "none", transition: "all 0.25s ease",
                    boxShadow: isFocused === "email" ? "0 8px 24px rgba(99, 102, 241, 0.12)" : "none"
                  }}
                />
              </div>
            </div>

            {/* Password field */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontSize: 12, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase", letterSpacing: "0.08em", marginLeft: 4 }}>Access Key</label>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", color: isFocused === "password" ? "var(--color-primary)" : "var(--color-on-surface-muted)", transition: "all 0.3s" }}>
                  <HiLockClosed size={22} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setIsFocused("password")}
                  onBlur={() => setIsFocused("")}
                  style={{
                    width: "100%", padding: "18px 52px 18px 52px", borderRadius: 18,
                    border: isFocused === "password" ? "2.5px solid var(--color-primary)" : "1.5px solid var(--color-outline)",
                    background: "var(--color-surface-container-low)", fontSize: 16, fontWeight: 600, color: "var(--color-on-surface)",
                    outline: "none", transition: "all 0.25s ease",
                    boxShadow: isFocused === "password" ? "0 8px 24px rgba(99, 102, 241, 0.12)" : "none"
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: 18, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--color-on-surface-muted)" }}
                >
                  {showPassword ? <HiEyeSlash size={22} /> : <HiEye size={22} />}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: -4 }}>
              <button type="button" style={{ background: "none", border: "none", fontSize: 14, fontWeight: 700, color: "var(--color-primary)", cursor: "pointer", opacity: 0.8 }}>
                Forgot access key?
              </button>
            </div>

            <button
              id="login-submit"
              type="submit"
              className="btn-primary"
              disabled={authLoading}
              style={{
                width: "100%", padding: "20px", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 10,
                boxShadow: "0 12px 32px rgba(99, 102, 241, 0.35)",
                opacity: authLoading ? 0.8 : 1,
                cursor: authLoading ? "default" : "pointer"
              }}
            >
              {authLoading ? (
                <div style={{ width: 24, height: 24, border: "3px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              ) : (
                <>
                  Authorize Access
                  <HiChevronRight size={22} />
                </>
              )}
            </button>
          </form>

          {/* Verification labels */}
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <HiGlobeAmericas size={16} color="var(--color-primary)" />
              <span style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase" }}>Real-time GPS</span>
            </div>
            <div style={{ width: 1, height: 12, background: "var(--color-outline)", marginTop: 2 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <HiShieldCheck size={16} color="var(--color-emerald)" />
              <span style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase" }}>AES-256 Secure</span>
            </div>
          </div>
        </div>

        {/* Bottom Social Section */}
        <div 
          style={{ 
            padding: "0 24px 40px", textAlign: "center",
            opacity: animateIn ? 1 : 0,
            transition: "opacity 1s ease 0.3s"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "0 0 24px" }}>
            <div style={{ flex: 1, height: 1, background: "var(--color-outline)", opacity: 0.4 }} />
            <span style={{ fontSize: 12, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Enterprise Login</span>
            <div style={{ flex: 1, height: 1, background: "var(--color-outline)", opacity: 0.4 }} />
          </div>

          <div style={{ display: "flex", gap: 14 }}>
            <button
              onClick={loginWithGoogle}
              disabled={authLoading}
              style={{
                flex: 1, padding: "16px", borderRadius: 20, border: "1.5px solid var(--color-outline)",
                background: "var(--color-surface-container-low)", display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
                cursor: authLoading ? "default" : "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", transition: "all 0.2s",
                color: "var(--color-on-surface)",
                opacity: authLoading ? 0.7 : 1
              }}
              onMouseOver={(e) => !authLoading && (e.currentTarget.style.borderColor = "var(--color-primary)")}
              onMouseOut={(e) => !authLoading && (e.currentTarget.style.borderColor = "var(--color-outline)")}
            >
              {authLoading ? (
                <div style={{ width: 24, height: 24, border: "2px solid var(--color-primary)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              ) : (
                <>
                  <FcGoogle size={24} />
                  <span style={{ fontSize: 15, fontWeight: 700 }}>Google</span>
                </>
              )}
            </button>
            <button
              style={{
                flex: 1, padding: "16px", borderRadius: 20, border: "1.5px solid var(--color-outline)",
                background: "var(--color-surface-container-low)", display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
                cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", transition: "all 0.2s",
                color: "var(--color-on-surface)"
              }}
              onMouseOver={(e) => e.currentTarget.style.borderColor = "var(--color-primary)"}
              onMouseOut={(e) => e.currentTarget.style.borderColor = "var(--color-outline)"}
            >
              <FaApple size={24} color="var(--color-on-surface)" />
              <span style={{ fontSize: 15, fontWeight: 700 }}>Apple</span>
            </button>
          </div>

          <p style={{ marginTop: 32, fontSize: 15, color: "var(--color-on-surface-subtle)", fontWeight: 600 }}>
            New to GeoTrack?{" "}
            <button 
              onClick={() => router.push("/register")}
              style={{ background: "none", border: "none", fontSize: 15, fontWeight: 800, color: "var(--color-primary)", cursor: "pointer" }}
            >
              Register Portal
            </button>
          </p>
        </div>
      </div>

      <div style={{ padding: "16px", textAlign: "center", opacity: 0.4 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: "var(--color-on-surface-subtle)", letterSpacing: "0.02em" }}>
          © 2024 GeoTrack Technologies • Secure Enterprise Node • 
          <button 
            onClick={() => router.push("/admin/login")}
            style={{ background: "none", border: "none", fontSize: 11, fontWeight: 800, color: "var(--color-primary)", cursor: "pointer", marginLeft: 4 }}
          >
            Admin Portal
          </button>
        </p>
      </div>

    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-surface)" }}>
        <div style={{ width: 40, height: 40, border: "4px solid var(--color-primary)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
