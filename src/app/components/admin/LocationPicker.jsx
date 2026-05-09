"use client";
import dynamic from "next/dynamic";

const LocationPickerMap = dynamic(() => import("./LocationPickerMap"), {
  ssr: false,
  loading: () => (
    <div style={{ height: 300, width: "100%", borderRadius: 18, border: "1.5px solid var(--color-outline)", background: "rgba(255,255,255,0.02)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.3)" }}>Loading Satellite Map...</p>
    </div>
  )
});

export default function LocationPicker(props) {
  return <LocationPickerMap {...props} />;
}
