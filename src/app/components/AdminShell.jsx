"use client";

export default function AdminShell({ children }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        maxWidth: "100%",
        background: "#05050f",
        color: "#fff",
        fontFamily: "'Inter', sans-serif"
      }}
    >
      {children}
    </div>
  );
}
