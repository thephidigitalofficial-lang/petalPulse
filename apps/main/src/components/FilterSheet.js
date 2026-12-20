import { useEffect, useState } from "react";
import { TYPES } from "@/lib/products";

export default function FilterSheet({ isOpen, activeType, onTypeFilter, onClose }) {
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    if (isOpen) setRendered(true);
  }, [isOpen]);

  const handleTransitionEnd = () => {
    if (!isOpen) setRendered(false);
  };

  if (!rendered) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          background: "rgba(0,0,0,0.45)",
          zIndex: 199998,
          opacity: isOpen ? 1 : 0,
          transition: "opacity 0.35s ease",
          pointerEvents: isOpen ? "auto" : "none",
        }}
      />

      {/* Sheet */}
      <div
        onTransitionEnd={handleTransitionEnd}
        style={{
          position: "fixed",
          bottom: 0, left: 0, right: 0,
          zIndex: 199999,
          background: "#fff",
          borderRadius: "1.5rem 1.5rem 0 0",
          padding: "0 1.5rem 2rem",
          boxShadow: "0 -8px 40px rgba(0,0,0,0.12)",
          transform: isOpen ? "translateY(0)" : "translateY(100%)",
          transition: "transform 0.45s cubic-bezier(0.32, 0.72, 0, 1)",
          maxHeight: "85vh",
          overflowY: "auto",
        }}
      >
        {/* Drag handle */}
        <div style={{ display: "flex", justifyContent: "center", padding: "0.875rem 0 0.5rem" }}>
          <div style={{ width: "2.5rem", height: "0.25rem", background: "#e0e0e0", borderRadius: "9999px" }} />
        </div>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.75rem", marginTop: "0.25rem" }}>
          <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "1.25rem", fontWeight: 700, color: "#111" }}>
            Filters
          </span>
          <button
            onClick={onClose}
            style={{
              width: "2rem", height: "2rem",
              borderRadius: "9999px",
              border: "1.5px solid #e5e5e5",
              background: "#f5f5f5",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", fontSize: "0.8rem", color: "#555",
            }}
          >
            ✕
          </button>
        </div>

        {/* Type section */}
        <div style={{ marginBottom: "2.5rem" }}>
          <p style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#aaa", marginBottom: "1rem" }}>
            Type
          </p>
          <div style={{ display: "flex", gap: "0.625rem", flexWrap: "wrap" }}>
            {TYPES.map((type) => (
              <button
                key={type}
                onClick={() => {
                  onClose()
                  onTypeFilter(activeType === type ? null : type)
                }}
                style={{
                  padding: "0.5rem 1.25rem",
                  borderRadius: "9999px",
                  border: "1.5px solid",
                  borderColor: activeType === type ? "#111" : "#e0e0e0",
                  background: activeType === type ? "#111" : "#fff",
                  color: activeType === type ? "#fff" : "#333",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                  fontFamily: "Manrope, sans-serif",
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}

      </div>
    </>
  );
}
