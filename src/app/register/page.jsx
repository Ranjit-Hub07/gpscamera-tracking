"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  HiEnvelope, 
  HiLockClosed, 
  HiEye, 
  HiEyeSlash, 
  HiMapPin,
  HiChevronRight,
  HiGlobeAmericas,
  HiShieldCheck,
  HiSparkles,
  HiUser,
  HiArrowLeft
} from "react-icons/hi2";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { loginWithGoogle, isLoading: authLoading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isFocused, setIsFocused] = useState("");
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimateIn(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Registration successful! Please login.");
        router.push("/login");
      } else {
        alert(data.error || "Registration failed");
      }
    } catch (err) {
      console.error("Registration error:", err);
      alert("An error occurred during registration");
    }
  };

  return (
    <div
      id="register-page"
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
        
        {/* Top Header Section */}
        <div style={{ padding: "40px 24px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button 
            onClick={() => router.push("/login")}
            style={{ 
              background: "rgba(99, 102, 241, 0.1)", border: "none", width: 44, height: 44, 
              borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: "var(--color-primary)"
            }}
          >
            <HiArrowLeft size={22} />
          </button>
          <div style={{ fontSize: 13, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            Join GeoTrack
          </div>
          <div style={{ width: 44 }} /> {/* Spacer */}
        </div>

        <div style={{ padding: "20px 24px 32px", textAlign: "center" }}>
          <div style={{ position: "relative", width: 80, height: 80, margin: "0 auto 24px" }}>
            <div style={{
              position: "absolute", inset: -6, borderRadius: 24,
              background: "conic-gradient(from 0deg, transparent, var(--color-primary), var(--color-cyan), transparent)",
              animation: "spin 4s linear infinite",
              opacity: 0.6
            }} />
            <div style={{
              position: "absolute", inset: 2, borderRadius: 20,
              background: "var(--gradient-brand)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 10px 28px rgba(99, 102, 241, 0.4)",
              border: "1.5px solid rgba(255,255,255,0.2)"
            }}>
              <HiMapPin size={38} color="#fff" />
            </div>
            <HiSparkles size={18} color="var(--color-amber)" style={{ position: "absolute", top: -8, right: -8, animation: "floatY 3s infinite" }} />
          </div>

          <h1 style={{ fontSize: 32, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.04em", marginBottom: 8 }}>
            Create <span style={{ color: "var(--color-primary)" }}>Portal</span>
          </h1>
          <p style={{ fontSize: 15, color: "var(--color-on-surface-subtle)", fontWeight: 500, maxWidth: "240px", margin: "0 auto" }}>
            Register your secure node on the GeoTrack network.
          </p>
        </div>

        {/* Form Card */}
        <div
          className="glass elevation-1"
          style={{
            margin: "0 24px 24px",
            padding: "32px 24px",
            borderRadius: 32,
            border: "1.5px solid var(--glass-border)",
            opacity: animateIn ? 1 : 0,
            transform: animateIn ? "translateY(0)" : "translateY(32px)",
            transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.1s",
          }}
        >
          <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Name field */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase", letterSpacing: "0.08em", marginLeft: 4 }}>Full Name</label>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: isFocused === "name" ? "var(--color-primary)" : "var(--color-on-surface-muted)", transition: "all 0.3s" }}>
                  <HiUser size={20} />
                </div>
                <input
                  type="text"
                  placeholder="John Doe"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => setIsFocused("name")}
                  onBlur={() => setIsFocused("")}
                  style={{
                    width: "100%", padding: "16px 16px 16px 48px", borderRadius: 16,
                    border: isFocused === "name" ? "2px solid var(--color-primary)" : "1.5px solid var(--color-outline)",
                    background: "var(--color-surface-container-low)", fontSize: 15, fontWeight: 600, color: "var(--color-on-surface)",
                    outline: "none", transition: "all 0.25s ease",
                  }}
                />
              </div>
            </div>

            {/* Email field */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase", letterSpacing: "0.08em", marginLeft: 4 }}>Work Email</label>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: isFocused === "email" ? "var(--color-primary)" : "var(--color-on-surface-muted)", transition: "all 0.3s" }}>
                  <HiEnvelope size={20} />
                </div>
                <input
                  type="email"
                  placeholder="john@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setIsFocused("email")}
                  onBlur={() => setIsFocused("")}
                  style={{
                    width: "100%", padding: "16px 16px 16px 48px", borderRadius: 16,
                    border: isFocused === "email" ? "2px solid var(--color-primary)" : "1.5px solid var(--color-outline)",
                    background: "var(--color-surface-container-low)", fontSize: 15, fontWeight: 600, color: "var(--color-on-surface)",
                    outline: "none", transition: "all 0.25s ease",
                  }}
                />
              </div>
            </div>

            {/* Password field */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase", letterSpacing: "0.08em", marginLeft: 4 }}>Access Key</label>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: isFocused === "password" ? "var(--color-primary)" : "var(--color-on-surface-muted)", transition: "all 0.3s" }}>
                  <HiLockClosed size={20} />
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
                    width: "100%", padding: "16px 48px 16px 48px", borderRadius: 16,
                    border: isFocused === "password" ? "2px solid var(--color-primary)" : "1.5px solid var(--color-outline)",
                    background: "var(--color-surface-container-low)", fontSize: 15, fontWeight: 600, color: "var(--color-on-surface)",
                    outline: "none", transition: "all 0.25s ease",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--color-on-surface-muted)" }}
                >
                  {showPassword ? <HiEyeSlash size={20} /> : <HiEye size={20} />}
                </button>
              </div>
            </div>

            {/* Confirm Password field */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontSize: 11, fontWeight: 800, color: "var(--color-on-surface-subtle)", textTransform: "uppercase", letterSpacing: "0.08em", marginLeft: 4 }}>Verify Key</label>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: isFocused === "confirmPassword" ? "var(--color-primary)" : "var(--color-on-surface-muted)", transition: "all 0.3s" }}>
                  <HiShieldCheck size={20} />
                </div>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onFocus={() => setIsFocused("confirmPassword")}
                  onBlur={() => setIsFocused("")}
                  style={{
                    width: "100%", padding: "16px 48px 16px 48px", borderRadius: 16,
                    border: isFocused === "confirmPassword" ? "2px solid var(--color-primary)" : "1.5px solid var(--color-outline)",
                    background: "var(--color-surface-container-low)", fontSize: 15, fontWeight: 600, color: "var(--color-on-surface)",
                    outline: "none", transition: "all 0.25s ease",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--color-on-surface-muted)" }}
                >
                  {showConfirmPassword ? <HiEyeSlash size={20} /> : <HiEye size={20} />}
                </button>
              </div>
            </div>

            <button
              id="register-submit"
              type="submit"
              className="btn-primary"
              style={{
                width: "100%", padding: "18px", fontSize: 17, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 12,
                boxShadow: "0 12px 32px rgba(99, 102, 241, 0.35)"
              }}
            >
              Initialize Node
              <HiChevronRight size={22} />
            </button>
          </form>

          {/* Social Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "24px 0" }}>
            <div style={{ flex: 1, height: 1, background: "var(--color-outline)", opacity: 0.4 }} />
            <span style={{ fontSize: 10, fontWeight: 800, color: "var(--color-on-surface-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Quick Sync</span>
            <div style={{ flex: 1, height: 1, background: "var(--color-outline)", opacity: 0.4 }} />
          </div>

          {/* Social Buttons */}
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={loginWithGoogle}
              disabled={authLoading}
              style={{
                flex: 1, padding: "14px", borderRadius: 16, border: "1.5px solid var(--color-outline)",
                background: "var(--color-surface-container-low)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                cursor: authLoading ? "default" : "pointer", color: "var(--color-on-surface)",
                opacity: authLoading ? 0.7 : 1
              }}
            >
              {authLoading ? (
                <div style={{ width: 20, height: 20, border: "2px solid var(--color-primary)", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              ) : (
                <>
                  <FcGoogle size={20} />
                  <span style={{ fontSize: 14, fontWeight: 700 }}>Google</span>
                </>
              )}
            </button>
            <button
              style={{
                flex: 1, padding: "14px", borderRadius: 16, border: "1.5px solid var(--color-outline)",
                background: "var(--color-surface-container-low)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                cursor: "pointer", color: "var(--color-on-surface)"
              }}
            >
              <FaApple size={20} color="var(--color-on-surface)" />
              <span style={{ fontSize: 14, fontWeight: 700 }}>Apple</span>
            </button>
          </div>
        </div>

        {/* Bottom Navigation Section */}
        <div 
          style={{ 
            padding: "0 24px 40px", textAlign: "center",
            opacity: animateIn ? 1 : 0,
            transition: "opacity 1s ease 0.3s"
          }}
        >
          <p style={{ fontSize: 15, color: "var(--color-on-surface-subtle)", fontWeight: 600 }}>
            Already have an account?{" "}
            <button 
              onClick={() => router.push("/login")}
              style={{ background: "none", border: "none", fontSize: 15, fontWeight: 800, color: "var(--color-primary)", cursor: "pointer" }}
            >
              Authorize Login
            </button>
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding: "16px", textAlign: "center", opacity: 0.4 }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: "var(--color-on-surface-subtle)", letterSpacing: "0.02em" }}>
          GeoTrack Network Protocol v4.2.0 • Secure Mesh
        </p>
      </div>
    </div>
  );
}
