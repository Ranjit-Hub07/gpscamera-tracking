"use client";
import BottomNav from "./BottomNav";

export default function AppShell({ children }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        maxWidth: "100%",
        margin: "0 auto",
        position: "relative",
        background: "var(--color-surface)",
        transition: "background-color 0.3s ease"
      }}
    >
      <div style={{ 
        paddingBottom: 90,
        maxWidth: 1440,
        margin: "0 auto",
        width: "100%"
      }}>{children}</div>
      <BottomNav />
    </div>
  );
}
