import { useRef, useEffect, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const isoToDate = (iso) => (iso ? new Date(iso + "T00:00:00") : undefined);
const dateToIso = (d) => d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : undefined;

const BRAND = "#92A31F";
const BRAND_LIGHT = "#f0f7e0";
const BRAND_DARK = "#5a7a00";

export default function DatePickerCalendar({ value, onChange, minIso, maxIso, popoverFixed = false, fullWidth = false }) {
  const [open, setOpen] = useState(false);
  const [fixedPos, setFixedPos] = useState({ top: 0, left: 0 });
  const wrapRef = useRef(null);
  const btnRef = useRef(null);

  const selected = isoToDate(value);
  const minDate = isoToDate(minIso);
  const maxDate = isoToDate(maxIso);

  useEffect(() => {
    if (!open) return;
    if (popoverFixed && btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setFixedPos({ top: r.bottom + 8, right: window.innerWidth - r.right });
    }
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, popoverFixed]);

  const isActive = !!value;
  const dateLabel = value ? (() => {
    const d = isoToDate(value);
    return `${DAY_SHORT[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
  })() : null;

  // ── Full-width row trigger ──────────────────────────────────
  if (fullWidth) {
    return (
      <div ref={wrapRef} style={{ position: "relative" }}>
        <button
          ref={btnRef}
          onClick={() => setOpen(v => !v)}
          style={{
            width: "100%", boxSizing: "border-box",
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 13px", borderRadius: 10,
            border: `1.5px solid ${isActive ? BRAND : "#e8e6da"}`,
            background: isActive ? BRAND_LIGHT : "#f7f6f0",
            cursor: "pointer", outline: "none", transition: "all 0.15s",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
            stroke={isActive ? BRAND_DARK : "#aaa"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span style={{ flex: 1, textAlign: "left", fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: isActive ? 600 : 400, color: isActive ? "#3d5a00" : "#aaa" }}>
            {dateLabel ?? "Select a date"}
          </span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
            stroke={isActive ? BRAND : "#ccc"} strokeWidth="2.2" strokeLinecap="round" style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {open && (
          <div style={{
            position: popoverFixed ? "fixed" : "absolute",
            top: popoverFixed ? fixedPos.top : "calc(100% + 6px)",
            right: popoverFixed ? fixedPos.right : 0,
            left: popoverFixed ? undefined : 0,
            zIndex: 600000,
            background: "#fff", borderRadius: 14,
            border: "1.5px solid #e8e8e8",
            boxShadow: "0 8px 32px rgba(0,0,0,0.13)",
            padding: "4px 4px 8px",
          }}>
            <CalendarStyles />
            <DayPicker className="rdp-pp-root" mode="single" selected={selected}
              onSelect={(date) => { if (!date) return; onChange(dateToIso(date)); setOpen(false); }}
              disabled={[{ before: minDate }, { after: maxDate }]}
              startMonth={minDate} endMonth={maxDate}
              defaultMonth={selected || minDate}
            />
          </div>
        )}
      </div>
    );
  }

  // ── Compact square trigger (default) ───────────────────────
  let topLabel = "Pick Date";
  let subLabel = null;
  if (value) {
    const d = isoToDate(value);
    topLabel = DAY_SHORT[d.getDay()];
    subLabel = `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
  }

  return (
    <div ref={wrapRef} style={{ position: "relative", flexShrink: 0 }}>
      {/* Trigger button */}
      <button
        ref={btnRef}
        onClick={() => setOpen((v) => !v)}
        style={{
          minWidth: 62,
          padding: "10px 8px",
          borderRadius: 10,
          border: isActive ? `2px solid ${BRAND}` : "2px dashed #c8c8c8",
          background: isActive ? BRAND_LIGHT : "#fafafa",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          transition: "all 0.15s",
          outline: "none",
        }}
      >
        <svg
          width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke={isActive ? BRAND_DARK : "#aaa"}
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        <span style={{
          fontFamily: "Manrope, sans-serif",
          fontSize: "0.62rem",
          fontWeight: 700,
          color: isActive ? BRAND_DARK : "#888",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
        }}>
          {topLabel}
        </span>
        {subLabel && (
          <span style={{
            fontFamily: "Manrope, sans-serif",
            fontSize: "0.78rem",
            fontWeight: 600,
            color: isActive ? "#3d5a00" : "#333",
          }}>
            {subLabel}
          </span>
        )}
      </button>

      {/* Calendar popover */}
      {open && (
        <div style={{
          position: popoverFixed ? "fixed" : "absolute",
          top: popoverFixed ? fixedPos.top : "calc(100% + 8px)",
          right: popoverFixed ? fixedPos.right : 0,
          zIndex: 600000,
          background: "#fff",
          borderRadius: 14,
          border: "1.5px solid #e8e8e8",
          boxShadow: "0 8px 32px rgba(0,0,0,0.13)",
          padding: "4px 4px 8px",
        }}>
          <CalendarStyles />
          <DayPicker
            className="rdp-pp-root"
            mode="single"
            selected={selected}
            onSelect={(date) => {
              if (!date) return;
              onChange(dateToIso(date));
              setOpen(false);
            }}
            disabled={[{ before: minDate }, { after: maxDate }]}
            startMonth={minDate}
            endMonth={maxDate}
            defaultMonth={selected || minDate}
          />
        </div>
      )}
    </div>
  );
}

function CalendarStyles() {
  return (
    <style>{`
      .rdp-pp-root {
        --rdp-accent-color: ${BRAND};
        --rdp-accent-background-color: ${BRAND_LIGHT};
        --rdp-today-color: ${BRAND};
        --rdp-day_button-border-radius: 8px;
        --rdp-day-height: 36px;
        --rdp-day-width: 36px;
        --rdp-day_button-height: 34px;
        --rdp-day_button-width: 34px;
        font-family: Manrope, sans-serif;
        font-size: 0.8rem;
        color: #1a1a1a;
      }
      .rdp-pp-root .rdp-selected .rdp-day_button {
        background-color: ${BRAND} !important;
        color: #fff !important;
        border-color: ${BRAND} !important;
      }
      .rdp-pp-root .rdp-today:not(.rdp-selected) .rdp-day_button {
        border: 1.5px solid ${BRAND};
      }
      .rdp-pp-root .rdp-day_button:hover:not(:disabled) {
        background-color: ${BRAND_LIGHT} !important;
        color: ${BRAND_DARK} !important;
      }
      .rdp-pp-root .rdp-caption_label {
        font-family: Manrope, sans-serif;
        font-size: 0.85rem;
        font-weight: 700;
        color: #1a1a1a;
      }
      .rdp-pp-root .rdp-weekday {
        font-family: Manrope, sans-serif;
        font-size: 0.68rem;
        font-weight: 600;
        color: #aaa;
      }
      .rdp-pp-root .rdp-chevron { fill: ${BRAND}; }
    `}</style>
  );
}
