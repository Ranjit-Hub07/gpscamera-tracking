"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function SplashPage() {
  const router = useRouter();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 150);
    const t2 = setTimeout(() => setPhase(2), 750);
    const t3 = setTimeout(() => setPhase(3), 1300);
    const t4 = setTimeout(() => router.push("/login"), 3000);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, [router]);

  return (
    <div
      id="splash-screen"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(160deg, #0f0f23 0%, #1a1033 45%, #0d1b4b 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Animated blob backgrounds */}
      <div style={{
        position: "absolute", top: -100, right: -80, width: 380, height: 380, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%)",
        transition: "opacity 1.2s ease", opacity: phase >= 1 ? 1 : 0,
        animation: "blob 8s ease-in-out infinite",
      }} />
      <div style={{
        position: "absolute", bottom: -120, left: -80, width: 340, height: 340, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(139,92,246,0.20) 0%, transparent 70%)",
        transition: "opacity 1.4s ease", opacity: phase >= 1 ? 1 : 0,
        animation: "blob 10s ease-in-out 1s infinite",
      }} />
      <div style={{
        position: "absolute", top: "45%", left: "55%", width: 200, height: 200, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)",
        transition: "opacity 1.6s ease", opacity: phase >= 2 ? 1 : 0,
      }} />

      {/* Grid lines decoration */}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.04 }}>
        {[...Array(16)].map((_, i) => (
          <line key={`h${i}`} x1="0" y1={`${(i + 1) * 6.25}%`} x2="100%" y2={`${(i + 1) * 6.25}%`} stroke="#a5b4fc" strokeWidth="0.5" />
        ))}
        {[...Array(16)].map((_, i) => (
          <line key={`v${i}`} x1={`${(i + 1) * 6.25}%`} y1="0" x2={`${(i + 1) * 6.25}%`} y2="100%" stroke="#a5b4fc" strokeWidth="0.5" />
        ))}
      </svg>

      {/* Logo group */}
      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center", gap: 20,
        transition: "opacity 0.8s ease, transform 0.8s cubic-bezier(.16,1,.3,1)",
        opacity: phase >= 1 ? 1 : 0,
        transform: phase >= 1 ? "translateY(0)" : "translateY(36px)",
      }}>
        {/* Icon ring */}
        <div style={{ position: "relative" }}>
          {/* Outer glow ring */}
          <div style={{
            position: "absolute", inset: -12,
            borderRadius: "50%",
            background: "conic-gradient(from 0deg, #6366f1, #8b5cf6, #06b6d4, #6366f1)",
            opacity: phase >= 2 ? 0.5 : 0,
            transition: "opacity 0.8s ease 0.3s",
            filter: "blur(8px)",
            animation: phase >= 2 ? "spin-slow 6s linear infinite" : "none",
          }} />
          {/* Icon container */}
          <div style={{
            width: 96, height: 96, borderRadius: 28,
            background: "linear-gradient(135deg, rgba(99,102,241,0.30) 0%, rgba(139,92,246,0.25) 100%)",
            backdropFilter: "blur(20px)",
            border: "1.5px solid rgba(165,180,252,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center",
            position: "relative", zIndex: 1,
            boxShadow: "0 0 40px rgba(99,102,241,0.30), inset 0 1px 0 rgba(255,255,255,0.15)",
          }}>
            <span className="material-symbols-rounded filled" style={{ fontSize: 48, color: "#a5b4fc" }}>
              location_on
            </span>
          </div>
        </div>

        {/* Text */}
        <div style={{ textAlign: "center" }}>
          <h1 style={{
            fontSize: 40, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1,
            background: "linear-gradient(135deg, #e0e7ff 0%, #a5b4fc 40%, #67e8f9 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}>
            GeoTrack
          </h1>

          <p style={{
            marginTop: 10, fontSize: 14, fontWeight: 400, color: "rgba(165,180,252,0.70)",
            letterSpacing: "0.02em",
            transition: "opacity 0.6s ease 0.25s",
            opacity: phase >= 2 ? 1 : 0,
          }}>
            Precision Attendance Management
          </p>
        </div>
      </div>

      {/* Feature pills */}
      <div style={{
        position: "absolute", bottom: 110,
        display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", padding: "0 24px",
        transition: "opacity 0.7s ease", opacity: phase >= 3 ? 1 : 0,
      }}>
        {["GPS Verified", "Biometric Auth", "Real-time Sync"].map((feat) => (
          <div key={feat} style={{
            padding: "7px 16px", borderRadius: 99,
            background: "rgba(99,102,241,0.12)",
            border: "1px solid rgba(165,180,252,0.20)",
            fontSize: 12, fontWeight: 500, color: "rgba(165,180,252,0.75)",
            letterSpacing: "0.02em",
          }}>
            {feat}
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div style={{ position: "absolute", bottom: 48, width: 160, height: 3, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 99,
          background: "linear-gradient(90deg, #6366f1, #06b6d4)",
          transition: "width 2.8s cubic-bezier(.4,0,.2,1)",
          width: phase >= 1 ? "100%" : "0%",
        }} />
      </div>
    </div>
  );
}
