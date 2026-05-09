"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  HiArrowLeft, 
  HiChevronRight, 
  HiCamera, 
  HiSparkles, 
  HiArrowsRightLeft, 
  HiPhoto, 
  HiBoltSlash,
  HiFingerPrint,
  HiGlobeAmericas
} from "react-icons/hi2";
import { verifyBiometric } from "../../lib/biometric";
import { useAuth } from "../../context/AuthContext";

// Helper to format date like "Friday, 01/05/2026 10:20 AM GMT +05:30"
const formatTimestamp = (date) => {
  const options = { 
    weekday: 'long', 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: true,
    timeZoneName: 'short' 
  };
  return new Intl.DateTimeFormat('en-GB', options).format(date).replace(',', '');
};

export default function CameraPage() {
  const router = useRouter();
  const { user } = useAuth();
  const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const initialType = searchParams?.get("type") || "entry";
  const videoRef = useRef(null);
  const [hasCamera, setHasCamera] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [flash, setFlash] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [location, setLocation] = useState(null);
  const [boundaryDist, setBoundaryDist] = useState(0);
  const [address, setAddress] = useState("");
  const [fullLocationData, setFullLocationData] = useState(null);
  const geocodeTimer = useRef(null);
  const lastGeocoded = useRef(null);


  // Use user-specific work site or fallback to a default
  const WORK_SITE = { 
    lat: parseFloat(user?.work_site_lat) || 22.5726, 
    lng: parseFloat(user?.work_site_lng) || 88.3639 
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return Math.round(R * c);
  };

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 1280, height: 720 },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setHasCamera(true);
        }
      } catch {
        setHasCamera(false);
      }
    };

    const fetchGeocode = async (lat, lng) => {
      try {
        const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.error) return;
        setFullLocationData(data);
        if (data.display_name) setAddress(data.display_name);
      } catch { /* silent fail — coordinates still shown */ }
    };

    const scheduleGeocode = (lat, lng) => {
      const last = lastGeocoded.current;
      if (last) {
        const R = 6371e3, dLat = (lat-last.lat)*Math.PI/180, dLng = (lng-last.lng)*Math.PI/180;
        const a = Math.sin(dLat/2)**2 + Math.cos(last.lat*Math.PI/180)*Math.cos(lat*Math.PI/180)*Math.sin(dLng/2)**2;
        if (R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a)) < 50) return;
      }
      clearTimeout(geocodeTimer.current);
      geocodeTimer.current = setTimeout(() => { lastGeocoded.current={lat,lng}; fetchGeocode(lat,lng); }, 1500);
    };

    const trackLocation = () => {
      if (navigator.geolocation) {
        navigator.geolocation.watchPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            setLocation({ lat: latitude, lng: longitude });
            const dist = calculateDistance(latitude, longitude, WORK_SITE.lat, WORK_SITE.lng);
            setBoundaryDist(dist);
            scheduleGeocode(latitude, longitude);
          },
          (err) => console.warn("Geolocation error:", err.message),
          { enableHighAccuracy: true, maximumAge: 5000 }
        );
      }
    };

    startCamera();
    trackLocation();

    const currentVideoRef = videoRef.current;
    return () => {
      clearTimeout(geocodeTimer.current);
      if (currentVideoRef?.srcObject) {
        currentVideoRef.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, [WORK_SITE.lat, WORK_SITE.lng]);

  const handleCapture = async () => {
    // 1. Verify Biometric Identity first
    const isVerified = await verifyBiometric();
    
    if (!isVerified) {
      alert("🔐 Identity Verification Failed: Biometric authentication was not completed or was cancelled. Identity must be verified to capture attendance.");
      return;
    }

    // 2. Start Countdown
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          takeSnapshot();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = src;
  });

  const drawWatermark = async (canvas, ctx) => {
    const S   = canvas.width / 1280;            // universal scale factor
    const pad = Math.round(16 * S);
    const wmH = Math.round(165 * S);
    const wmW = canvas.width - Math.round(20 * S) * 2;
    const wx  = Math.round(20 * S);
    const wy  = canvas.height - wmH - Math.round(20 * S);
    const mSz = wmH - pad * 2;                  // map square size
    const mx  = wx + pad;                       // map X
    const my  = wy + pad;                       // map Y
    const tx  = mx + mSz + Math.round(14 * S); // text X
    const mxW = wmW - mSz - pad * 3;           // max text width

    // ── Dark background panel ──────────────────────────────────────────
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(wx, wy, wmW, wmH, Math.round(14 * S));
    ctx.fillStyle = "rgba(10,10,20,0.76)";
    ctx.fill();
    ctx.restore();

    // ── Satellite map thumbnail ────────────────────────────────────────
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mx, my, mSz, mSz, Math.round(8 * S));
    ctx.clip();

    let mapOk = false;
    if (location?.lat && location?.lng) {
      const z  = 16;
      const n  = Math.pow(2, z);
      const tX = Math.floor((location.lng + 180) / 360 * n);
      const tY = Math.floor((1 - Math.log(Math.tan(location.lat * Math.PI / 180) + 1 / Math.cos(location.lat * Math.PI / 180)) / Math.PI) / 2 * n);
      // ESRI satellite (looks like Google) → fallback OSM road
      for (const url of [
        `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${tY}/${tX}`,
        `https://tile.openstreetmap.org/${z}/${tX}/${tY}.png`
      ]) {
        try { ctx.drawImage(await loadImage(url), mx, my, mSz, mSz); mapOk = true; break; }
        catch (_) {}
      }
    }
    if (!mapOk) {
      ctx.fillStyle = "#1a2035";
      ctx.fillRect(mx, my, mSz, mSz);
      ctx.strokeStyle = "rgba(255,255,255,0.07)"; ctx.lineWidth = 1;
      for (let i = 0; i < mSz; i += Math.round(18 * S)) {
        ctx.beginPath(); ctx.moveTo(mx+i,my); ctx.lineTo(mx+i,my+mSz); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(mx,my+i); ctx.lineTo(mx+mSz,my+i); ctx.stroke();
      }
    }

    // Red teardrop pin
    const px = mx + mSz / 2, py = my + mSz / 2 - Math.round(6 * S), pr = Math.round(11 * S);
    ctx.fillStyle = "#e53e3e";
    ctx.beginPath(); ctx.arc(px, py, pr, Math.PI, 0); // top half-circle
    ctx.lineTo(px, py + pr * 1.8); ctx.closePath(); ctx.fill();
    // white dot inside pin
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(px, py, Math.round(3.5 * S), 0, Math.PI * 2); ctx.fill();
    // pin drop shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath(); ctx.ellipse(px, py + pr * 2, pr * 0.6, pr * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // "Google" label bottom-left of map
    ctx.save();
    ctx.font = `bold ${Math.round(10 * S)}px Inter, sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText("Google", mx + Math.round(5 * S), my + mSz - Math.round(6 * S));
    ctx.restore();

    // ── "GPS Map Camera" badge (top-right of panel) ────────────────────
    ctx.save();
    const bFsz = Math.round(11 * S);
    ctx.font    = `bold ${bFsz}px Inter, sans-serif`;
    const bText = "GPS Map Camera";
    const bTW   = ctx.measureText(bText).width;
    const bPad  = Math.round(7 * S), iSz = Math.round(16 * S);
    const bW    = bPad * 2 + iSz + Math.round(5 * S) + bTW;
    const bH    = Math.round(26 * S);
    const bx    = wx + wmW - bW - Math.round(10 * S);
    const by    = wy + Math.round(10 * S);
    ctx.beginPath(); ctx.roundRect(bx, by, bW, bH, Math.round(6 * S));
    ctx.fillStyle = "rgba(0,0,0,0.5)"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.2)"; ctx.lineWidth = 1; ctx.stroke();
    // red pin icon box
    ctx.fillStyle = "#e53e3e";
    ctx.beginPath(); ctx.roundRect(bx + bPad, by + (bH-iSz)/2, iSz, iSz, 3); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = `bold ${Math.round(9*S)}px Arial`;
    ctx.fillText("\uD83D\uDCCD", bx + bPad + Math.round(1*S), by + bH/2 + Math.round(4*S));
    ctx.fillStyle = "#fff"; ctx.font = `bold ${bFsz}px Inter, sans-serif`;
    ctx.fillText(bText, bx + bPad + iSz + Math.round(5*S), by + bH/2 + Math.round(4*S));
    ctx.restore();

    // ── Text block ─────────────────────────────────────────────────────
    let tY = wy + Math.round(34 * S);

    const city    = fullLocationData?.address?.city
                 || fullLocationData?.address?.town
                 || fullLocationData?.address?.county || "";
    const state   = fullLocationData?.address?.state || "";
    const country = fullLocationData?.address?.country || "India";
    const hasGeo  = !!(fullLocationData?.address);

    // City, State, Country + 🇮🇳 — large bold
    ctx.save();
    ctx.fillStyle = "#fff";
    ctx.font = `800 ${Math.round(24 * S)}px Inter, sans-serif`;
    
    const isWithinBoundary = location && calculateDistance(location.lat, location.lng, WORK_SITE.lat, WORK_SITE.lng) <= (user?.geofence_radius || 100);

    const heading = isWithinBoundary && user?.site_name
      ? user.site_name
      : hasGeo
        ? `${[city, state, country].filter(Boolean).join(", ")} \uD83C\uDDEE\uD83C\uDDF3`
        : "GPS Verified Location";
    // Clip to max width
    let h = heading;
    while (ctx.measureText(h).width > mxW && h.length > 8) h = h.slice(0, -2);
    ctx.fillText(h, tx, tY);
    tY += Math.round(28 * S);

    // Address lines from Nominatim
    ctx.font = `${Math.round(12 * S)}px Inter, sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.82)";

    const displayAddr = (isWithinBoundary && user?.site_address) ? user.site_address : address;

    if (displayAddr) {
      const raw = displayAddr.split(",").map(s => s.trim());
      // Combine into two lines with soft wrap
      const L1 = raw.slice(0, 3).join(", ");
      const L2 = raw.slice(3, 8).join(", ");
      const drawLine = (txt) => {
        if (!txt) return;
        let line = "", words = txt.split(" ");
        for (const w of words) {
          const test = line ? line + " " + w : w;
          if (ctx.measureText(test).width > mxW && line) {
            ctx.fillText(line, tx, tY); tY += Math.round(17 * S); line = w;
          } else line = test;
        }
        if (line) { ctx.fillText(line, tx, tY); tY += Math.round(17 * S); }
      };
      drawLine(L1); drawLine(L2);
    }

    // Lat / Long
    const lat6 = location?.lat?.toFixed(6) ?? "\u2014";
    const lng6 = location?.lng?.toFixed(6) ?? "\u2014";
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.fillText(`Lat ${lat6}\u00b0 Long ${lng6}\u00b0`, tx, tY);
    tY += Math.round(17 * S);

    // Timestamp
    ctx.fillText(formatTimestamp(new Date()), tx, tY);
    ctx.restore();
  };

  const takeSnapshot = async () => {

    setFlash(true);
    setCapturing(true);

    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      
      // Mirror the context to match the mirrored video preview
      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      // Apply Watermark
      await drawWatermark(canvas, ctx);
      
      const imageData = canvas.toDataURL("image/jpeg", 0.9);
      
      // Store in session storage for the preview page
      sessionStorage.setItem("captured_photo", imageData);
      sessionStorage.setItem("capture_metadata", JSON.stringify({
        lat: location?.lat,
        lng: location?.lng,
        distance: boundaryDist,
        address: address,
        timestamp: new Date().toISOString(),
        type: initialType
      }));

      setTimeout(() => setFlash(false), 300);
      setTimeout(() => router.push("/user/preview"), 1200);
    }
  };

  const isWithinBoundary = location && boundaryDist <= (user?.geofence_radius || 100);

  return (
    <div
      id="camera-page"
      style={{
        minHeight: "100vh",
        background: "#000",
        position: "relative",
        overflow: "hidden",
        maxWidth: 480,
        margin: "0 auto",
      }}
    >
      {/* Flash overlay */}
      {flash && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#fff",
            zIndex: 100,
            animation: "fadeIn 0.1s ease-out",
          }}
        />
      )}

      {/* Camera viewfinder */}
      <div style={{ position: "relative", height: "100vh" }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: "scaleX(-1)"
          }}
        />

        {/* No camera fallback */}
        {!hasCamera && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "var(--gradient-dark)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
            }}
          >
            <div
              style={{
                width: 100,
                height: 100,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.06)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1.5px solid rgba(255,255,255,0.1)",
                animation: "pulse-ring 2s infinite"
              }}
            >
              <HiCamera size={48} color="rgba(255,255,255,0.2)" />
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#fff", fontSize: 18, fontWeight: 700, marginBottom: 6 }}>Camera access required</p>
              <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 14, fontWeight: 500 }}>Please enable camera in your settings</p>
            </div>
          </div>
        )}

        {/* Top bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            padding: "24px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)",
            zIndex: 10,
          }}
        >
          <button
            id="camera-back"
            onClick={() => router.back()}
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#fff",
            }}
          >
            <HiArrowLeft size={22} />
          </button>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(99, 102, 241, 0.25)",
              backdropFilter: "blur(12px)",
              borderRadius: 14,
              padding: "10px 18px",
              border: "1.5px solid rgba(165, 180, 252, 0.3)",
              boxShadow: "0 0 20px rgba(99, 102, 241, 0.2)"
            }}
          >
            <HiFingerPrint color="#a5b4fc" size={18} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "#fff", letterSpacing: "0.04em", textTransform: "uppercase" }}>
              Biometric Auth
            </span>
          </div>

          <button
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: "rgba(255,255,255,0.12)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#fff",
            }}
          >
            <HiArrowsRightLeft size={22} />
          </button>
        </div>

        {/* Face guide overlay */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -55%)",
            width: 240,
            height: 320,
            borderRadius: "50%",
            border: `2.5px solid ${!isWithinBoundary ? "var(--color-error)" : capturing ? "var(--color-emerald)" : "rgba(255,255,255,0.4)"}`,
            boxShadow: !isWithinBoundary
              ? "0 0 40px rgba(239, 68, 68, 0.4), inset 0 0 40px rgba(239, 68, 68, 0.1)"
              : capturing
                ? "0 0 40px rgba(16, 185, 129, 0.4), inset 0 0 40px rgba(16, 185, 129, 0.1)"
                : "0 0 80px rgba(0,0,0,0.5), inset 0 0 80px rgba(0,0,0,0.2)",
            zIndex: 5,
            transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {/* Scanning animation lines */}
          {!capturing && isWithinBoundary && (
            <div style={{
              position: "absolute", top: "10%", left: "10%", right: "10%", height: 2,
              background: "linear-gradient(90deg, transparent, var(--color-primary), transparent)",
              animation: "floatY 2.5s ease-in-out infinite",
              opacity: 0.6
            }} />
          )}

          {!isWithinBoundary && (
            <div style={{
              position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
              textAlign: "center", width: "100%", padding: "0 20px"
            }}>
              <p style={{ color: "var(--color-error)", fontSize: 13, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>
                Out of Bounds
              </p>
            </div>
          )}
        </div>

        {/* Countdown overlay */}
        {countdown !== null && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              fontSize: 100,
              fontWeight: 900,
              color: "#fff",
              textShadow: "0 0 40px rgba(99, 102, 241, 0.8)",
              zIndex: 20,
              animation: "scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
              fontFamily: "Inter, sans-serif"
            }}
          >
            {countdown}
          </div>
        )}

        {/* Bottom panel */}
        <div
          className="glass-dark"
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            borderRadius: "32px 32px 0 0",
            padding: "24px 28px 48px",
            zIndex: 10,
            borderTop: "1.5px solid rgba(255, 255, 255, 0.1)"
          }}
        >
          {/* Boundary info */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              marginBottom: 32,
              background: isWithinBoundary ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.15)",
              padding: "12px 24px",
              borderRadius: 16,
              width: "fit-content",
              margin: "0 auto 32px",
              border: `1.5px solid ${isWithinBoundary ? "rgba(16, 185, 129, 0.3)" : "rgba(239, 68, 68, 0.3)"}`,
              transition: "all 0.3s ease"
            }}
          >
            <HiGlobeAmericas size={18} color={isWithinBoundary ? "var(--color-emerald)" : "var(--color-error)"} />
            <span style={{ fontSize: 14, fontWeight: 800, color: "#fff", letterSpacing: "0.02em" }}>
              Work Site Distance: <strong style={{ color: isWithinBoundary ? "var(--color-emerald)" : "var(--color-error)" }}>{boundaryDist}m</strong>
            </span>
          </div>

          {/* Current Address Display */}
          <div style={{ marginBottom: 24, textAlign: "center", padding: "0 10px" }}>
             <p style={{ fontSize: 11, fontWeight: 800, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Current Location</p>
             <p style={{ fontSize: 13, fontWeight: 700, color: "#fff", lineHeight: 1.4, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: "2", WebkitBoxOrient: "vertical" }}>
               {isWithinBoundary && user?.site_address ? user.site_address : (address || "Fetching detailed address...")}
             </p>
          </div>

          {/* Capture controls */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
            {/* Gallery */}
            <button
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                background: "rgba(255,255,255,0.08)",
                border: "1.5px solid rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#fff",
              }}
            >
              <HiPhoto size={26} />
            </button>

            {/* Capture button */}
            <button
              id="capture-button"
              onClick={handleCapture}
              disabled={capturing || countdown !== null || !isWithinBoundary}
              style={{
                width: 84,
                height: 84,
                borderRadius: "50%",
                background: "transparent",
                border: `4px solid ${isWithinBoundary ? "#fff" : "rgba(255,255,255,0.2)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: (capturing || !isWithinBoundary) ? "not-allowed" : "pointer",
                padding: 6,
                boxShadow: isWithinBoundary ? "0 0 30px rgba(99, 102, 241, 0.3)" : "none",
                opacity: isWithinBoundary ? 1 : 0.6,
                transition: "all 0.3s ease"
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  background: !isWithinBoundary 
                    ? "rgba(255,255,255,0.1)"
                    : capturing
                      ? "var(--color-emerald)"
                      : "var(--gradient-brand)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.3s ease",
                }}
              >
                {capturing 
                  ? <HiSparkles size={32} color="#fff" />
                  : <HiCamera size={32} color={isWithinBoundary ? "#fff" : "rgba(255,255,255,0.3)"} />
                }
              </div>
            </button>

            {/* Flash toggle */}
            <button
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                background: "rgba(255,255,255,0.08)",
                border: "1.5px solid rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#fff",
              }}
            >
              <HiBoltSlash size={26} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
