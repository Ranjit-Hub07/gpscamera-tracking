"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiHome, HiCamera, HiClock, HiUser, HiAdjustmentsHorizontal } from "react-icons/hi2";
import { useAuth } from "../context/AuthContext";

export default function BottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const navItems = [
    { href: "/user/dashboard", icon: HiHome, label: "Home" },
    { href: "/user/camera", icon: HiCamera, label: "Camera" },
    { href: "/user/history", icon: HiClock, label: "History" },
    ...(user?.role === "admin" ? [{ href: "/admin", icon: HiAdjustmentsHorizontal, label: "Admin" }] : []),
    { href: "/user/profile", icon: HiUser, label: "Profile" },
  ];

  return (
    <nav
      id="bottom-navigation"
      className="fixed bottom-0 lg:bottom-6 left-1/2 -translate-x-1/2 w-full max-w-[480px] lg:max-w-[600px] z-[100] px-4 pb-6 lg:pb-0"
    >
      <div
        className="glass elevation-3"
        style={{
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          borderRadius: 32,
          padding: "12px 10px",
          border: "1.5px solid var(--glass-border)",
        }}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              id={`nav-${item.label.toLowerCase()}`}
              className="group"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                textDecoration: "none",
                padding: "8px 20px",
                borderRadius: 24,
                color: isActive ? "var(--color-primary)" : "var(--color-on-surface-subtle)",
                transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                transform: isActive ? "scale(1.05)" : "scale(1)",
                position: "relative",
                background: isActive ? "rgba(99, 102, 241, 0.08)" : "transparent",
              }}
            >
              {isActive && (
                <div style={{
                  position: "absolute",
                  top: -8,
                  width: 24,
                  height: 3,
                  borderRadius: 2,
                  background: "var(--color-primary)",
                  boxShadow: "0 0 12px var(--color-primary)",
                }} />
              )}
              <Icon size={26} style={{ filter: isActive ? "drop-shadow(0 0 12px rgba(99, 102, 241, 0.4))" : "none" }} />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: isActive ? 800 : 600,
                  letterSpacing: "0.02em",
                }}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
