import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  MapPin, ChevronLeft, ChevronRight, X, Plus, Check,
} from "lucide-react";
import {
  useGetAddressesQuery,
  useAddAddressMutation,
  useUpdateAddressMutation,
} from "@/store/services/addressApi";
import PinCodeDropdown from "@/components/PinCodeDropdown";
import { PinCodes } from "@/lib/pinCode";

const LABELS = ["Home", "Work", "Other"];
const EMPTY_FORM = () => ({
  label: "Home", name: "", phone: "", street: "",
  city: "", state: "", country: "India",
  zipCode: "", selectedPin: null, isDefault: false,
});

/* ─── Spinner ─────────────────────────────────────────────── */
function Spinner({ size = 14, color = "#92A31F" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 50 50" style={{ animation: "addrSpin 0.9s linear infinite", flexShrink: 0 }}>
      <circle cx="25" cy="25" r="20" fill="none" stroke={color} strokeOpacity="0.2" strokeWidth="6" />
      <circle cx="25" cy="25" r="20" fill="none" stroke={color} strokeWidth="6" strokeDasharray="60 70" strokeLinecap="round" />
    </svg>
  );
}

/* ─── Form Field ──────────────────────────────────────────── */
function FormField({ label, value, onChange, error, placeholder, half, readOnly }) {
  return (
    <div style={{ gridColumn: half ? "span 1" : "span 2" }}>
      <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 5px" }}>
        {label}
      </p>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        readOnly={readOnly}
        onChange={(e) => !readOnly && onChange(e.target.value)}
        style={{
          width: "100%", boxSizing: "border-box",
          border: `1.5px solid ${error ? "#e8533a" : "#e8e6da"}`,
          borderRadius: 10, padding: "10px 13px",
          fontSize: "0.82rem", fontFamily: "Manrope,sans-serif",
          color: readOnly ? "#888" : "#1a1a1a",
          background: error ? "#fff5f2" : readOnly ? "#f0ede6" : "#f7f6f0",
          outline: "none", transition: "border-color 0.15s",
          cursor: readOnly ? "default" : "text",
        }}
        onFocus={(e) => { if (!error && !readOnly) { e.target.style.borderColor = "#92A31F"; e.target.style.background = "#fff"; } }}
        onBlur={(e) => { if (!error && !readOnly) { e.target.style.borderColor = "#e8e6da"; e.target.style.background = "#f7f6f0"; } }}
      />
      {error && (
        <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.62rem", fontWeight: 700, color: "#e8533a", margin: "4px 0 0" }}>{error}</p>
      )}
    </div>
  );
}

/* ─── Address Card (select only) ─────────────────────────── */
function AddressCard({ address, onSelect }) {
  const [hovered, setHovered] = useState(false);
  const selectable = !!onSelect;
  return (
    <div
      style={{
        background: "#fff",
        border: `1.5px solid ${hovered && selectable ? "#c8d97a" : "#ece9dc"}`,
        borderRadius: 16, marginBottom: 12, overflow: "hidden",
        boxShadow: hovered && selectable ? "0 4px 18px rgba(0,0,0,0.09)" : "0 1px 6px rgba(0,0,0,0.06)",
        transition: "box-shadow 0.18s, border-color 0.18s",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ background: "#f5f3e7", borderBottom: "1px solid #ede9dc", padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <MapPin size={13} strokeWidth={2.2} color="#6b7c2f" />
          <span style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.72rem", fontWeight: 700, color: "#3d4a1a" }}>
            {address.label || "Home"}
          </span>
        </div>
        {address.isDefault && (
          <span style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.58rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.07em", background: "#92A31F", color: "#fff", borderRadius: 99, padding: "3px 9px" }}>
            Default
          </span>
        )}
      </div>

      <div
        onClick={selectable ? onSelect : undefined}
        style={{ padding: "13px 16px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, cursor: selectable ? "pointer" : "default" }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.88rem", fontWeight: 700, color: "#1a1a1a", margin: "0 0 3px", lineHeight: 1.3 }}>{address.name}</p>
          <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.72rem", color: "#888", margin: "0 0 6px" }}>{address.phone}</p>
          <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.73rem", color: "#666", margin: 0, lineHeight: 1.55 }}>
            {address.street},<br />{address.city}, {address.state} — {address.zipCode}
          </p>
        </div>
        {selectable && (
          <div style={{ flexShrink: 0, width: 32, height: 32, borderRadius: 9, background: "#f0f7e0", display: "flex", alignItems: "center", justifyContent: "center", marginTop: 2 }}>
            <ChevronRight size={13} strokeWidth={2.4} color="#5a7a00" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── AddressSheet ────────────────────────────────────────── */
export default function AddressSheet({ isOpen, onClose, onSelect, defaultView = "list", editAddr = null }) {
  const user = useSelector((s) => s.auth.user);

  const { data: addresses = [], isLoading } = useGetAddressesQuery(user?._id, {
    skip: !user?._id || !isOpen,
  });
  const [addAddress] = useAddAddressMutation();
  const [updateAddress] = useUpdateAddressMutation();

  const [mounted, setMounted] = useState(false);
  const [view, setView] = useState(defaultView);
  const [form, setForm] = useState(EMPTY_FORM());
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      document.body.style.overflow = "hidden";
      if (editAddr) {
        const matchedPin = PinCodes.find((p) => p.pincode === editAddr.zipCode) || null;
        setForm({
          label: editAddr.label || "Home",
          name: editAddr.name || "",
          phone: editAddr.phone || "",
          street: editAddr.street || "",
          city: editAddr.city || "",
          state: editAddr.state || "",
          country: editAddr.country || "India",
          zipCode: editAddr.zipCode || "",
          selectedPin: matchedPin,
          isDefault: editAddr.isDefault || false,
        });
        setView("form");
      } else {
        setForm(EMPTY_FORM());
        setView(defaultView);
      }
      setErrors({});
    } else {
      document.body.style.overflow = "";
      const t = setTimeout(() => {
        setMounted(false);
        setView(defaultView);
        setForm(EMPTY_FORM());
        setErrors({});
      }, 340);
      return () => clearTimeout(t);
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen, editAddr]);

  const handleAddNew = () => {
    setForm(EMPTY_FORM());
    setErrors({});
    setView("form");
  };

  const setF = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const handlePinChange = (pin) => {
    setForm((p) => ({
      ...p,
      selectedPin: pin,
      zipCode: pin?.pincode || "",
      city: pin?.district || "",
      state: pin?.statename || "",
    }));
    setErrors((p) => ({ ...p, zipCode: undefined }));
  };

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Required";
    if (!form.phone.trim()) errs.phone = "Required";
    if (!form.street.trim()) errs.street = "Required";
    if (!form.selectedPin) errs.zipCode = "Please select a pincode";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const { selectedPin, ...addressData } = form;
      if (editAddr) {
        await updateAddress({ userId: user._id, addressId: editAddr._id, ...addressData }).unwrap();
        onClose();
      } else {
        await addAddress({ userId: user._id, ...addressData }).unwrap();
        setView("list");
      }
    } catch { }
    setSaving(false);
  };

  const handleSelect = (addr) => {
    if (onSelect) { onSelect(addr); onClose(); }
  };

  if (!mounted) return null;

  const isEditing = !!editAddr;

  return (
    <>
      <div onClick={onClose} className={`addr-overlay${isOpen ? " open" : ""}`} />

      <div className={`addr-sheet${isOpen ? " open" : ""}`}>

        <div className="addr-drag-handle">
          <div style={{ width: 36, height: 4, borderRadius: 99, background: "#d8d5c8" }} />
        </div>

        {/* Header */}
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px", borderBottom: "1px solid #e8e6da", background: "#fff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {view === "form" && !isEditing && (
              <button
                onClick={() => setView("list")}
                style={{ width: 32, height: 32, borderRadius: "50%", border: "none", background: "#f7f6f0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#666", flexShrink: 0 }}
              >
                <ChevronLeft size={16} strokeWidth={2.2} />
              </button>
            )}
            <span style={{ fontFamily: "Manrope,sans-serif", fontSize: "1rem", fontWeight: 700, color: "#1a1a1a" }}>
              {view === "form" ? (isEditing ? "Edit Address" : "Add New Address") : "Select Address"}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ width: 32, height: 32, borderRadius: "50%", border: "none", background: "#f7f6f0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#666" }}
          >
            <X size={16} strokeWidth={2.2} />
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ background: 'white', flex: 1, minHeight: 0, overflowY: "scroll", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", padding: "16px", position: "relative" }}>

          {view === "list" ? (
            isLoading ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 64 }}>
                <Spinner size={26} />
              </div>
            ) : addresses.length === 0 ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 64, textAlign: "center" }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#f0ede0", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  <MapPin size={26} strokeWidth={1.8} color="#92A31F" />
                </div>
                <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.92rem", fontWeight: 700, color: "#1a1a1a", margin: "0 0 6px" }}>No saved addresses</p>
                <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.75rem", color: "#aaa", margin: 0 }}>Add your first delivery address below.</p>
              </div>
            ) : (
              addresses.map((addr) => (
                <AddressCard
                  key={addr._id}
                  address={addr}
                  onSelect={onSelect ? () => handleSelect(addr) : undefined}
                />
              ))
            )
          ) : (
            <div>
              {/* Label pills */}
              <div style={{ marginBottom: 18 }}>
                <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 8px" }}>Label</p>
                <div style={{ display: "flex", gap: 8 }}>
                  {LABELS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setF("label", l)}
                      style={{
                        padding: "8px 18px", borderRadius: 9,
                        border: `1.5px solid ${form.label === l ? "#92A31F" : "#e8e6da"}`,
                        background: form.label === l ? "#92A31F" : "#f7f6f0",
                        color: form.label === l ? "#fff" : "#555",
                        fontFamily: "Manrope,sans-serif", fontSize: "0.76rem", fontWeight: 600, cursor: "pointer",
                        transition: "all 0.15s",
                      }}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <FormField label="Full Name" value={form.name} onChange={(v) => setF("name", v)} error={errors.name} placeholder="Jane Doe" half />
                <FormField label="Phone" value={form.phone} onChange={(v) => setF("phone", v)} error={errors.phone} placeholder="+91 98765 43210" half />
                <FormField label="Street / Flat No." value={form.street} onChange={(v) => setF("street", v)} error={errors.street} placeholder="12, Rose Avenue" />

                <div style={{ gridColumn: "span 2" }}>
                  <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.6rem", fontWeight: 700, color: errors.zipCode ? "#e8533a" : "#888", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 5px" }}>
                    PIN Code
                  </p>
                  <PinCodeDropdown value={form.selectedPin} onChange={handlePinChange} error={!!errors.zipCode} />
                  {errors.zipCode && (
                    <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.62rem", fontWeight: 700, color: "#e8533a", margin: "4px 0 0" }}>{errors.zipCode}</p>
                  )}
                </div>

                <FormField label="City" value={form.city} onChange={(v) => setF("city", v)} placeholder="Auto-filled" half readOnly={!!form.selectedPin} />
                <FormField label="State" value={form.state} onChange={(v) => setF("state", v)} placeholder="Auto-filled" half readOnly={!!form.selectedPin} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ flexShrink: 0, borderTop: "1px solid #e8e6da", background: "#fff", padding: "14px 16px 28px" }}>
          {view === "list" ? (
            <button
              onClick={handleAddNew}
              style={{ width: "100%", boxSizing: "border-box", padding: "14px 20px", borderRadius: 10, border: "none", background: "#92A31F", color: "#fff", fontFamily: "Manrope,sans-serif", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
            >
              <Plus size={13} strokeWidth={2.8} />
              Add New Address
            </button>
          ) : (
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={isEditing ? onClose : () => setView("list")}
                style={{ flex: 1, padding: "13px 0", borderRadius: 10, border: "1.5px solid #e8e6da", background: "none", fontFamily: "Manrope,sans-serif", fontSize: "0.78rem", fontWeight: 600, color: "#888", cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{ flex: 2, padding: "13px 0", borderRadius: 10, border: "none", background: saving ? "#b8c98a" : "#92A31F", color: "#fff", fontFamily: "Manrope,sans-serif", fontSize: "0.82rem", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "background 0.2s" }}
              >
                {saving ? <><Spinner size={13} color="#fff" /> Saving…</> : isEditing ? "Update Address" : "Save Address"}
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes addrSpin { to { transform: rotate(360deg); } }

        .addr-overlay {
          position: fixed; inset: 0;
          background: rgba(0,0,0,0.48);
          z-index: 299998;
          opacity: 0; pointer-events: none;
          transition: opacity 0.28s ease;
        }
        .addr-overlay.open { opacity: 1; pointer-events: auto; }

        .addr-sheet {
          position: fixed;
          bottom: 0; left: 0; right: 0;
          min-height: 95vh;
          z-index: 299999;
          display: flex; flex-direction: column;
          background: #f7f6f0;
          border-radius: 20px 20px 0 0;
          box-shadow: 0 -8px 48px rgba(0,0,0,0.16);
          transform: translateY(100%);
          transition: transform 0.34s cubic-bezier(0.32,0.72,0,1);
          overflow: clip;
        }
        .addr-sheet.open { transform: translateY(0); }

        .addr-drag-handle {
          display: flex; justify-content: center;
          padding: 12px 0 4px;
        }

        @media (min-width: 640px) {
          .addr-sheet {
            top: 0; right: 0; bottom: 0; left: auto;
            width: 400px; max-height: 100dvh;
            border-radius: 0;
            box-shadow: -6px 0 48px rgba(0,0,0,0.13);
            transform: translateX(100%);
            transition: transform 0.34s cubic-bezier(0.32,0.72,0,1);
          }
          .addr-sheet.open { transform: translateX(0); }
          .addr-drag-handle { display: none; }
        }
      `}</style>
    </>
  );
}
