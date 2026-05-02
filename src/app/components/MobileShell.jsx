"use client";
import BottomNav from "./BottomNav";
import { usePathname } from "next/navigation";

export default function MobileShell({ children }) {
  const pathname = usePathname();
  const isImmersive = pathname === "/user/camera" || pathname === "/user/preview";

  return (
    <div
      style={{
        minHeight: "100vh",
        maxWidth: "480px",
        margin: "0 auto",
        position: "relative",
        background: isImmersive ? "#000" : "var(--color-surface)",
        boxShadow: "0 0 40px rgba(0,0,0,0.1)",
        overflowX: "hidden"
      }}
    >
      <div style={{ paddingBottom: isImmersive ? 0 : 90 }}>{children}</div>
      {!isImmersive && <BottomNav />}
    </div>
  );
}
