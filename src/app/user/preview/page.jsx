"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  HiArrowLeft, HiInformationCircle, HiArrowPath, HiCheckBadge,
  HiMapPin, HiClock, HiCpuChip, HiDevicePhoneMobile, HiGlobeAmericas,
  HiShare, HiHome, HiScissors, HiXMark, HiCheck, HiArrowsPointingOut, HiArrowsPointingIn
} from "react-icons/hi2";
import { useNotifications } from "../../hooks/useNotifications";

export default function PreviewPage() {
  const router = useRouter();
  const { sendNotification } = useNotifications();
  const [animateIn, setAnimateIn] = useState(false);
  const [saved, setSaved] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [cropMode, setCropMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [logType, setLogType] = useState("entry"); // 'entry' or 'exit'
  const [cropBox, setCropBox] = useState({ x: 10, y: 10, w: 80, h: 80 });
  const imgContainerRef = useRef(null);
  const dragRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimateIn(true);
      const p = sessionStorage.getItem("captured_photo");
      const m = sessionStorage.getItem("capture_metadata");
      if (p) setPhoto(p);
      if (m) {
        const parsed = JSON.parse(m);
        setMetadata(parsed);
        if (parsed.type) setLogType(parsed.type);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // ── Pointer drag logic ─────────────────────────────────────────────
  const onPointerMove = useCallback((e) => {
    if (!dragRef.current || !imgContainerRef.current) return;
    const rect = imgContainerRef.current.getBoundingClientRect();
    const dx = ((e.clientX - dragRef.current.startX) / rect.width) * 100;
    const dy = ((e.clientY - dragRef.current.startY) / rect.height) * 100;
    const sb = dragRef.current.startBox;
    const MIN = 10;
    setCropBox(() => {
      let { x, y, w, h } = sb;
      if (dragRef.current.type === "move") {
        x = Math.max(0, Math.min(100 - w, x + dx));
        y = Math.max(0, Math.min(100 - h, y + dy));
      } else {
        switch (dragRef.current.corner) {
          case "tl": x = Math.max(0, Math.min(x+dx, sb.x+sb.w-MIN)); y = Math.max(0, Math.min(y+dy, sb.y+sb.h-MIN)); w = sb.w-(x-sb.x); h = sb.h-(y-sb.y); break;
          case "tr": w = Math.max(MIN, Math.min(100-x, sb.w+dx)); y = Math.max(0, Math.min(y+dy, sb.y+sb.h-MIN)); h = sb.h-(y-sb.y); break;
          case "bl": x = Math.max(0, Math.min(x+dx, sb.x+sb.w-MIN)); w = sb.w-(x-sb.x); h = Math.max(MIN, Math.min(100-y, sb.h+dy)); break;
          case "br": w = Math.max(MIN, Math.min(100-x, sb.w+dx)); h = Math.max(MIN, Math.min(100-y, sb.h+dy)); break;
        }
      }
      return { x, y, w: Math.max(MIN,w), h: Math.max(MIN,h) };
    });
  }, []);

  const onPointerUp = useCallback(function handlePointerUp() {
    dragRef.current = null;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", handlePointerUp);
  }, [onPointerMove]);

  const startDrag = useCallback((e, type, corner) => {
    e.preventDefault(); e.stopPropagation();
    dragRef.current = { type, corner, startX: e.clientX, startY: e.clientY, startBox: { ...cropBox } };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }, [cropBox, onPointerMove, onPointerUp]);

  // ── Apply crop ─────────────────────────────────────────────────────
  const applyCrop = () => {
    if (!photo) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const cw = (cropBox.w / 100) * img.naturalWidth;
      const ch = (cropBox.h / 100) * img.naturalHeight;
      canvas.width = cw; canvas.height = ch;
      canvas.getContext("2d").drawImage(
        img,
        (cropBox.x/100)*img.naturalWidth, (cropBox.y/100)*img.naturalHeight,
        cw, ch, 0, 0, cw, ch
      );
      const cropped = canvas.toDataURL("image/jpeg", 0.92);
      setPhoto(cropped);
      sessionStorage.setItem("captured_photo", cropped);
      setCropMode(false);
      setCropBox({ x: 10, y: 10, w: 80, h: 80 });
    };
    img.src = photo;
  };

  const handleConfirm = async () => {
    try {
      const res = await fetch("/api/user/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          type: logType, 
          lat: metadata?.lat, 
          lng: metadata?.lng, 
          site: "Active Site", 
          device_info: "Verified Device", 
          photo,
          address: metadata?.address 
        })
      });
      if (res.ok) {
        setSaved(true);
        // Send real notification
        sendNotification(`Attendance Verified: ${logType === "entry" ? "Clock In" : "Clock Out"}`, {
          body: `Successfully recorded at ${metadata?.address || "your current location"}.`,
          tag: "attendance-verified"
        });
      } else {
        const data = await res.json();
        alert(data.error || "Failed to save attendance log.");
      }
    } catch (err) { 
      console.error("Save failed:", err); 
      alert("A network error occurred. Please try again."); 
    }
  };

  const handleShare = async () => {
    if (!photo) return;

    const timestamp = metadata?.timestamp ? new Date(metadata.timestamp).toLocaleString() : new Date().toLocaleString();
    const text = `GeoTrack Verified Attendance\n📍 Location: ${metadata?.lat?.toFixed(4)}°N, ${metadata?.lng?.toFixed(4)}°W\n⏰ Time: ${timestamp}\n🏠 Address: ${metadata?.address || "N/A"}\n#GeoTrack #VerifiedAttendance`;

    try {
      // Create a blob from the Data URL
      const response = await fetch(photo);
      const blob = await response.blob();
      const file = new File([blob], "attendance_proof.jpg", { type: "image/jpeg" });

      if (navigator.share) {
        // Check if browser supports sharing files
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "GeoTrack Verified Proof",
            text: text,
            files: [file]
          });
        } else {
          // Fallback to text sharing if files are not supported
          await navigator.share({
            title: "GeoTrack Verified Proof",
            text: text,
            url: window.location.href
          });
        }
      } else {
        // Fallback for browsers that don't support Web Share API
        const waText = encodeURIComponent(text);
        window.open(`https://wa.me/?text=${waText}`, "_blank");
      }
    } catch (err) {
      console.error("Share failed:", err);
      // Optional: show a small toast or non-intrusive error if share is cancelled or fails
    }
  };

  const gpsData = [
    { label: "Latitude",      value: `${metadata?.lat?.toFixed(4) || "0.0000"}°`, icon: HiMapPin,          color: "var(--color-primary)" },
    { label: "Longitude",     value: `${metadata?.lng?.toFixed(4) || "0.0000"}°`, icon: HiGlobeAmericas,   color: "var(--color-cyan)" },
    { label: "Address",       value: metadata?.address || "Detecting...",         icon: HiMapPin,          color: "var(--color-rose)" },
    { label: "Timestamp",     value: metadata?.timestamp ? new Date(metadata.timestamp).toLocaleString() : "Real-time", icon: HiClock, color: "var(--color-violet)" },
    { label: "Accuracy",      value: "High Precision",                             icon: HiCpuChip,         color: "var(--color-emerald)" },
    { label: "Boundary Dist", value: `${metadata?.distance || 0}m`,               icon: HiDevicePhoneMobile, color: "var(--color-on-surface-subtle)" },
  ];

  const cornerPos = { tl: { top: -7, left: -7 }, tr: { top: -7, right: -7 }, bl: { bottom: -7, left: -7 }, br: { bottom: -7, right: -7 } };
  const cornerCursor = { tl: "nwse-resize", tr: "nesw-resize", bl: "nesw-resize", br: "nwse-resize" };

  return (
    <>
      {/* ── Fullscreen overlay ── */}
      {fullscreen && (
        <div
          onClick={() => setFullscreen(false)}
          style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.95)", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <button
            onClick={() => setFullscreen(false)}
            style={{ position: "absolute", top: 20, right: 20, width: 44, height: 44, borderRadius: 14, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <HiArrowsPointingIn size={22} />
          </button>
          {photo && <Image src={photo} alt="Full view" width={1200} height={800} style={{ maxWidth: "95vw", maxHeight: "90vh", objectFit: "contain", borderRadius: 16, boxShadow: "0 40px 80px rgba(0,0,0,0.8)" }} />}
        </div>
      )}

      <div id="preview-page" style={{ minHeight: "100vh", maxWidth: 480, margin: "0 auto", background: "var(--color-surface)", paddingBottom: 40 }}>

        {/* Header */}
        {!saved && (
          <div style={{ padding: "20px", display: "flex", alignItems: "center", gap: 12 }}>
            <button id="preview-back" onClick={() => cropMode ? setCropMode(false) : router.back()}
              style={{ width: 44, height: 44, borderRadius: 14, border: "1px solid var(--color-outline)", background: "var(--color-surface-container-low)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <HiArrowLeft size={22} color="var(--color-on-surface-muted)" />
            </button>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: "var(--color-on-surface)", letterSpacing: "-0.02em", flex: 1 }}>
              {cropMode ? "Crop Photo" : "Verification Summary"}
            </h1>
            {/* Fullscreen button */}
            <button id="fullscreen-btn" onClick={() => setFullscreen(true)}
              style={{ width: 44, height: 44, borderRadius: 14, border: "1px solid var(--color-outline)", background: "var(--color-surface-container-low)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s" }}>
              <HiArrowsPointingOut size={20} color="var(--color-on-surface-muted)" />
            </button>
            {/* Crop button */}
            <button id="crop-toggle" onClick={() => setCropMode(c => !c)}
              style={{ width: 44, height: 44, borderRadius: 14, border: `1.5px solid ${cropMode ? "var(--color-primary)" : "var(--color-outline)"}`, background: cropMode ? "var(--color-primary-container)" : "var(--color-surface-container-low)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s" }}>
              <HiScissors size={20} color={cropMode ? "var(--color-primary)" : "var(--color-on-surface-muted)"} />
            </button>
          </div>
        )}

        {/* Verified header */}
        {saved && (
          <div className="animate-fade-in" style={{ padding: "32px 20px 20px", textAlign: "center" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--color-emerald-container)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: "2px solid var(--color-emerald)", boxShadow: "0 8px 24px rgba(16,185,129,0.2)" }}>
              <HiCheckBadge size={36} color="var(--color-emerald)" />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: "var(--color-on-surface)", letterSpacing: "-0.03em" }}>{logType === "entry" ? "Clocked In" : "Clocked Out"} Successfully</h1>
            <p style={{ fontSize: 14, color: "var(--color-emerald-dark)", fontWeight: 600, marginTop: 4 }}>Your operational telemetry has been recorded.</p>
          </div>
        )}

        {/* Photo + crop overlay */}
        <div ref={imgContainerRef}
          style={{ margin: saved ? "0 20px 32px" : "0 20px 24px", borderRadius: 32, overflow: "hidden", height: saved ? 320 : 280, background: "var(--gradient-card)", position: "relative", opacity: animateIn ? 1 : 0, transform: animateIn ? "scale(1)" : "scale(0.96)", transition: "all 0.6s cubic-bezier(0.16,1,0.3,1)", boxShadow: saved ? "0 30px 60px rgba(15,14,35,0.3)" : "0 20px 40px rgba(15,14,35,0.2)", border: saved ? "3px solid var(--color-emerald)" : cropMode ? "2px solid var(--color-primary)" : "1px solid rgba(255,255,255,0.1)", userSelect: "none", touchAction: "none" }}>

          {/* Share btn (hidden in crop mode) */}
          {!cropMode && (
            <button id="share-picture" onClick={handleShare}
              style={{ position: "absolute", top: 16, right: 16, width: 52, height: 52, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", border: "1.5px solid rgba(255,255,255,0.4)", cursor: "pointer", zIndex: 20, color: "#fff", background: saved ? "var(--color-primary)" : "rgba(255,255,255,0.2)", backdropFilter: "blur(12px)" }}>
              <HiShare size={26} />
            </button>
          )}

          {photo ? (
            <Image 
              src={photo} 
              alt="Captured proof" 
              width={480} 
              height={280} 
              draggable={false} 
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} 
            />
          ) : (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <HiCheckBadge size={48} color="rgba(255,255,255,0.4)" />
            </div>
          )}

          {/* Crop overlay */}
          {cropMode && (
            <>
              {/* Dimmed areas */}
              <div style={{ position: "absolute", inset: 0, zIndex: 10, pointerEvents: "none" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: `${cropBox.y}%`, background: "rgba(0,0,0,0.55)" }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${100-cropBox.y-cropBox.h}%`, background: "rgba(0,0,0,0.55)" }} />
                <div style={{ position: "absolute", top: `${cropBox.y}%`, left: 0, width: `${cropBox.x}%`, height: `${cropBox.h}%`, background: "rgba(0,0,0,0.55)" }} />
                <div style={{ position: "absolute", top: `${cropBox.y}%`, right: 0, width: `${100-cropBox.x-cropBox.w}%`, height: `${cropBox.h}%`, background: "rgba(0,0,0,0.55)" }} />
              </div>

              {/* Crop box */}
              <div onPointerDown={(e) => startDrag(e, "move", null)}
                style={{ position: "absolute", left: `${cropBox.x}%`, top: `${cropBox.y}%`, width: `${cropBox.w}%`, height: `${cropBox.h}%`, border: "2px solid #fff", boxShadow: "0 0 0 1px rgba(0,0,0,0.35)", zIndex: 15, cursor: "move", boxSizing: "border-box" }}>
                {/* Grid lines */}
                {[33.3, 66.6].map(p => <div key={`v${p}`} style={{ position: "absolute", top: 0, bottom: 0, left: `${p}%`, width: 1, background: "rgba(255,255,255,0.3)" }} />)}
                {[33.3, 66.6].map(p => <div key={`h${p}`} style={{ position: "absolute", left: 0, right: 0, top: `${p}%`, height: 1, background: "rgba(255,255,255,0.3)" }} />)}
                {/* Corner handles */}
                {Object.entries(cornerPos).map(([id, pos]) => (
                  <div key={id} onPointerDown={(e) => startDrag(e, "corner", id)}
                    style={{ position: "absolute", width: 18, height: 18, background: "#fff", borderRadius: 4, border: "2.5px solid var(--color-primary)", cursor: cornerCursor[id], zIndex: 20, boxShadow: "0 2px 8px rgba(0,0,0,0.4)", ...pos }} />
                ))}
              </div>

              {/* Action bar */}
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", gap: 10, padding: "12px 16px", background: "linear-gradient(0deg,rgba(0,0,0,0.8) 0%,transparent 100%)", zIndex: 25, justifyContent: "flex-end" }}>
                <button onClick={() => { setCropMode(false); setCropBox({ x:10,y:10,w:80,h:80 }); }}
                  style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 16px", borderRadius:12, background:"rgba(255,255,255,0.15)", border:"1px solid rgba(255,255,255,0.3)", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                  <HiXMark size={15}/> Cancel
                </button>
                <button id="apply-crop" onClick={applyCrop}
                  style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 20px", borderRadius:12, background:"var(--gradient-brand-soft)", border:"none", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer", boxShadow:"0 4px 12px rgba(99,102,241,0.4)" }}>
                  <HiCheck size={15}/> Apply Crop
                </button>
              </div>
            </>
          )}
        </div>

        {/* GPS Details */}
        <div className="card elevation-1"
          style={{ margin:"0 20px 24px", padding:"24px", background:"var(--color-surface-container-low)", opacity:animateIn?1:0, transform:animateIn?"translateY(0)":"translateY(24px)", transition:"all 0.6s cubic-bezier(0.16,1,0.3,1) 0.15s", border: saved?"1.5px solid var(--color-surface-container-high)":"1px solid var(--color-outline)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:20 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:"var(--color-primary-container)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <HiInformationCircle size={22} color="var(--color-primary)" />
            </div>
            <h2 style={{ fontSize:18, fontWeight:800, color:"var(--color-on-surface)", letterSpacing:"-0.01em" }}>Verification Data</h2>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {gpsData.slice(0, saved?3:5).map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 16px", background:"var(--color-surface-container)", borderRadius:16, border:"1px solid var(--color-outline)" }}>
                  <div style={{ width:40, height:40, borderRadius:12, background:"var(--color-surface-container-low)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, border:"1px solid var(--color-outline)" }}>
                    <Icon size={20} color={item.color} />
                  </div>
                  <div style={{ flex:1 }}>
                    <p style={{ fontSize:10, fontWeight:700, color:"var(--color-on-surface-subtle)", textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:2 }}>{item.label}</p>
                    <p style={{ fontSize:15, fontWeight:700, color:"var(--color-on-surface)" }}>{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Punch Type Selector */}
        {!saved && (
          <div style={{ margin: "0 20px 24px", display: "flex", gap: 10, background: "var(--color-surface-container-low)", padding: 6, borderRadius: 20, border: "1px solid var(--color-outline)" }}>
            <button 
              onClick={() => setLogType("entry")}
              style={{ flex: 1, padding: "12px", borderRadius: 16, border: "none", background: logType === "entry" ? "var(--color-primary)" : "transparent", color: logType === "entry" ? "#fff" : "var(--color-on-surface-subtle)", fontSize: 14, fontWeight: 800, cursor: "pointer", transition: "all 0.3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
            >
              <HiArrowsPointingIn size={18} /> Clock In
            </button>
            <button 
              onClick={() => setLogType("exit")}
              style={{ flex: 1, padding: "12px", borderRadius: 16, border: "none", background: logType === "exit" ? "var(--color-rose)" : "transparent", color: logType === "exit" ? "#fff" : "var(--color-on-surface-subtle)", fontSize: 14, fontWeight: 800, cursor: "pointer", transition: "all 0.3s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
            >
              <HiArrowsPointingOut size={18} /> Clock Out
            </button>
          </div>
        )}

        {/* Action buttons */}
        <div style={{ padding:"0 20px 40px", display:"flex", flexDirection:"column", gap:16, opacity:animateIn?1:0, transform:animateIn?"translateY(0)":"translateY(24px)", transition:"all 0.6s cubic-bezier(0.16,1,0.3,1) 0.3s" }}>
          {!saved ? (
            <>
              <button id="confirm-attendance" onClick={handleConfirm} className="btn-primary"
                style={{ width:"100%", padding:"18px", fontSize:17, display:"flex", alignItems:"center", justifyContent:"center", gap:12, boxShadow:"0 12px 24px rgba(99,102,241,0.3)" }}>
                Verify &amp; Secure Log <HiCheckBadge size={22} />
              </button>
              <button onClick={() => router.replace("/user/camera")}
                style={{ width:"100%", padding:"18px", fontSize:16, fontWeight:700, color:"var(--color-on-surface-muted)", background:"transparent", border:"1.5px solid var(--color-outline)", borderRadius:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
                <HiArrowPath size={20}/> Retake Photo
              </button>
            </>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              <button id="share-verified" onClick={handleShare} className="btn-primary"
                style={{ width:"100%", padding:"18px", fontSize:17, display:"flex", alignItems:"center", justifyContent:"center", gap:12, boxShadow:"0 12px 24px rgba(99,102,241,0.3)" }}>
                Share Proof <HiShare size={22} />
              </button>
              <button id="back-to-dashboard" onClick={() => router.push("/user/dashboard")}
                style={{ width:"100%", padding:"18px", fontSize:16, fontWeight:700, color:"var(--color-on-surface)", background:"var(--color-surface-container-low)", border:"1.5px solid var(--color-outline)", borderRadius:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
                <HiHome size={20}/> Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
