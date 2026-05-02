export default function StatusChip({ label, variant = "success" }) {
  const styles = {
    success: { bg: "var(--color-success-bg)", color: "var(--color-success)", border: "rgba(16, 185, 129, 0.2)" },
    warning: { bg: "var(--color-warning-bg)", color: "var(--color-warning)", border: "rgba(245, 158, 11, 0.2)" },
    error: { bg: "var(--color-error-bg)", color: "var(--color-error)", border: "rgba(244, 63, 94, 0.2)" },
    info: { bg: "var(--color-info-bg)", color: "var(--color-info)", border: "rgba(6, 182, 212, 0.2)" },
    neutral: { bg: "var(--color-surface-container)", color: "var(--color-on-surface-subtle)", border: "var(--color-outline)" },
  };

  const s = styles[variant] || styles.neutral;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        borderRadius: 99,
        fontSize: 10,
        fontWeight: 800,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        backgroundColor: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        lineHeight: 1,
        whiteSpace: "nowrap"
      }}
    >
      <div style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor" }} />
      {label}
    </span>
  );
}
