"use client";
import { useEffect, useState, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { HiMagnifyingGlass, HiArrowsPointingOut, HiXMark } from "react-icons/hi2";

import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

function MapEvents({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapUpdater({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, map.getZoom() < 13 ? 15 : map.getZoom());
    }
  }, [position, map]);
  return null;
}

function MapResizer({ isExpanded }) {
  const map = useMap();
  useEffect(() => {
    const timeout = setTimeout(() => {
      map.invalidateSize();
    }, 100);
    return () => clearTimeout(timeout);
  }, [isExpanded, map]);
  return null;
}

export default function LocationPickerMap({ lat, lng, onLocationSelect }) {
  const [position, setPosition] = useState(
    lat && lng && !isNaN(lat) ? [parseFloat(lat), parseFloat(lng)] : [20.5937, 78.9629]
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (lat && lng && !isNaN(lat)) {
      setPosition([parseFloat(lat), parseFloat(lng)]);
    }
  }, [lat, lng]);

  const handleLocationSelect = (lat, lng) => {
    setPosition([lat, lng]);
    if (onLocationSelect) {
      onLocationSelect(lat, lng);
    }
  };

  const handleSearch = async (e) => {
    if (e.key !== "Enter" && e.type !== "click") return;
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`, {
        headers: {
          "User-Agent": "GeoTrackApp/1.0 (https://localhost)"
        }
      });
      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        handleLocationSelect(parseFloat(lat), parseFloat(lon));
      } else {
        alert("Location not found");
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const mapContainerStyle = isExpanded 
    ? { position: "fixed", inset: 40, zIndex: 10000, borderRadius: 24, overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }
    : { height: 350, width: "100%", borderRadius: 18, overflow: "hidden", border: "1.5px solid var(--color-outline)", position: "relative" };

  return (
    <div style={{ position: "relative", width: "100%" }}>
      {isExpanded && <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 9999, backdropFilter: "blur(4px)" }} />}
      
      <div style={mapContainerStyle}>
        
        {/* Search Bar Overlay */}
        <div style={{ position: "absolute", top: 20, left: "50%", transform: "translateX(-50%)", zIndex: 1000, width: "90%", maxWidth: 400, display: "flex", gap: 10 }}>
          <div style={{ flex: 1, position: "relative" }}>
             <HiMagnifyingGlass size={20} color="#666" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
             <input 
               type="text" 
               placeholder="Search location..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               onKeyDown={handleSearch}
               style={{ width: "100%", padding: "12px 14px 12px 42px", borderRadius: 12, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.2)", outline: "none", fontSize: 14, color: "#000" }}
             />
          </div>
          <button 
            type="button"
            onClick={handleSearch}
            disabled={isSearching}
            style={{ padding: "0 16px", borderRadius: 12, background: "var(--color-primary)", color: "#fff", border: "none", fontWeight: 800, cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}
          >
            {isSearching ? "..." : "Find"}
          </button>
        </div>

        {/* Action Buttons Overlay */}
        <div style={{ position: "absolute", bottom: 20, right: 20, zIndex: 1000, display: "flex", gap: 10 }}>
          <button 
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ width: 44, height: 44, borderRadius: 12, background: "#fff", color: "#000", border: "none", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}
          >
            {isExpanded ? <HiXMark size={24} /> : <HiArrowsPointingOut size={24} />}
          </button>
        </div>

        <MapContainer 
          center={position} 
          zoom={lat && lng && !isNaN(lat) ? 15 : 5} 
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={position} />
          <MapEvents onLocationSelect={handleLocationSelect} />
          <MapUpdater position={position} />
          <MapResizer isExpanded={isExpanded} />
        </MapContainer>
      </div>
    </div>
  );
}
