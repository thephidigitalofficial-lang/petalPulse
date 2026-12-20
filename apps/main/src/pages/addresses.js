import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { MapPin, Plus, Pencil, Trash2, Check, ChevronLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import PinCodeDropdown from "@/components/PinCodeDropdown";
import { PinCodes } from "@/lib/pinCode";
import {
  useGetAddressesQuery,
  useAddAddressMutation,
  useUpdateAddressMutation,
  useDeleteAddressMutation,
} from "@/store/services/addressApi";

const LABELS = ["Home", "Work", "Other"];
const EMPTY_FORM = () => ({
  label: "Home", name: "", phone: "", street: "",
  city: "", state: "", country: "India",
  zipCode: "", selectedPin: null, isDefault: false,
});

function Spinner({ size = 14, color = "#92A31F" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 50 50" style={{ animation: "addrSpin 0.9s linear infinite", flexShrink: 0 }}>
      <circle cx="25" cy="25" r="20" fill="none" stroke={color} strokeOpacity="0.2" strokeWidth="6" />
      <circle cx="25" cy="25" r="20" fill="none" stroke={color} strokeWidth="6" strokeDasharray="60 70" strokeLinecap="round" />
    </svg>
  );
}

function FormField({ label, value, onChange, error, placeholder, half, readOnly }) {
  return (
    <div style={{ gridColumn: half ? "span 1" : "span 2" }}>
      <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.65rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 5px" }}>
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
          borderRadius: 10, padding: "11px 14px",
          fontSize: "0.85rem", fontFamily: "Manrope,sans-serif", color: readOnly ? "#888" : "#1a1a1a",
          background: error ? "#fff5f2" : readOnly ? "#f0ede6" : "#f7f6f0",
          outline: "none", transition: "border-color 0.15s, background 0.15s",
          cursor: readOnly ? "default" : "text",
        }}
        onFocus={(e) => { if (!error && !readOnly) { e.target.style.borderColor = "#92A31F"; e.target.style.background = "#fff"; } }}
        onBlur={(e) => { if (!error && !readOnly) { e.target.style.borderColor = "#e8e6da"; e.target.style.background = "#f7f6f0"; } }}
      />
      {error && (
        <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.64rem", fontWeight: 700, color: "#e8533a", margin: "4px 0 0" }}>{error}</p>
      )}
    </div>
  );
}

function AddressForm({ form, setForm, errors, setErrors, onSave, onCancel, saving, isEditing }) {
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

  return (
    <div style={{ background: "#fff", border: "1.5px solid #ece9dc", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", marginBottom: 24 }}>
      {/* Form header bar */}
      <div style={{ background: "#f5f3e7", borderBottom: "1px solid #ede9dc", padding: "14px 20px", display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "#f0f7e0", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <MapPin size={13} strokeWidth={2.2} color="#6b7c2f" />
        </div>
        <span style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.9rem", fontWeight: 700, color: "#1a1a1a" }}>
          {isEditing ? "Edit Address" : "Add New Address"}
        </span>
      </div>

      <div style={{ padding: 20 }}>
        {/* Label pills */}
        <div style={{ marginBottom: 18 }}>
          <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.62rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 8px" }}>Label</p>
          <div style={{ display: "flex", gap: 8 }}>
            {LABELS.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setF("label", l)}
                style={{ padding: "8px 20px", borderRadius: 9, border: `1.5px solid ${form.label === l ? "#92A31F" : "#e8e6da"}`, background: form.label === l ? "#92A31F" : "#f7f6f0", color: form.label === l ? "#fff" : "#555", fontFamily: "Manrope,sans-serif", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", transition: "all 0.15s" }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <FormField label="Full Name" value={form.name} onChange={(v) => setF("name", v)} error={errors.name} placeholder="Jane Doe" half />
          <FormField label="Phone" value={form.phone} onChange={(v) => setF("phone", v)} error={errors.phone} placeholder="+91 98765 43210" half />
          <FormField label="Street / Flat No." value={form.street} onChange={(v) => setF("street", v)} error={errors.street} placeholder="12, Rose Avenue" />

          {/* PIN Code dropdown */}
          <div style={{ gridColumn: "span 2" }}>
            <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.65rem", fontWeight: 700, color: errors.zipCode ? "#e8533a" : "#888", letterSpacing: "0.08em", textTransform: "uppercase", margin: "0 0 5px" }}>
              PIN Code
            </p>
            <PinCodeDropdown
              value={form.selectedPin}
              onChange={handlePinChange}
              error={!!errors.zipCode}
            />
            {errors.zipCode && (
              <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.64rem", fontWeight: 700, color: "#e8533a", margin: "4px 0 0" }}>{errors.zipCode}</p>
            )}
          </div>

          <FormField label="City" value={form.city} onChange={(v) => setF("city", v)} placeholder="Auto-filled" half readOnly={!!form.selectedPin} />
          <FormField label="State" value={form.state} onChange={(v) => setF("state", v)} placeholder="Auto-filled" half readOnly={!!form.selectedPin} />
          <FormField label="Country" value={form.country} onChange={(v) => setF("country", v)} placeholder="India" half />
        </div>

        {/* Default toggle */}
        <div
          onClick={() => setF("isDefault", !form.isDefault)}
          style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 12, padding: "13px 14px", borderRadius: 10, cursor: "pointer", border: `1.5px solid ${form.isDefault ? "#c8d97a" : "#e8e6da"}`, background: form.isDefault ? "#f4f9e5" : "#f7f6f0", transition: "all 0.15s" }}
        >
          <div style={{ width: 18, height: 18, borderRadius: 5, border: `1.5px solid ${form.isDefault ? "#92A31F" : "#ccc"}`, background: form.isDefault ? "#92A31F" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.15s" }}>
            {form.isDefault && <Check size={10} strokeWidth={2.8} color="white" />}
          </div>
          <div>
            <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.82rem", fontWeight: 700, color: form.isDefault ? "#3d5a00" : "#1a1a1a", margin: 0 }}>Set as default address</p>
            <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.68rem", color: "#888", margin: "2px 0 0" }}>Auto-filled at checkout</p>
          </div>
        </div>
      </div>

      {/* Form footer */}
      <div style={{ padding: "0 20px 20px", display: "flex", gap: 10 }}>
        <button
          onClick={onCancel}
          style={{ flex: 1, padding: "13px 0", borderRadius: 10, border: "1.5px solid #e8e6da", background: "none", fontFamily: "Manrope,sans-serif", fontSize: "0.82rem", fontWeight: 600, color: "#888", cursor: "pointer" }}
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={saving}
          style={{ flex: 2, padding: "13px 0", borderRadius: 10, border: "none", background: saving ? "#b8c98a" : "#92A31F", color: "#fff", fontFamily: "Manrope,sans-serif", fontSize: "0.82rem", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "background 0.2s" }}
        >
          {saving ? <><Spinner size={14} color="#fff" /> Saving…</> : isEditing ? "Update Address" : "Save Address"}
        </button>
      </div>
    </div>
  );
}

export default function AddressesPage() {
  const router = useRouter();
  const user = useSelector((s) => s.auth.user);
  const isHydrated = useSelector((s) => s.auth.isHydrated);

  const { data: addresses = [], isLoading } = useGetAddressesQuery(user?._id, { skip: !user?._id });
  const [addAddress] = useAddAddressMutation();
  const [updateAddress] = useUpdateAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();

  const [view, setView] = useState("list");
  const [editingAddr, setEditingAddr] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM());
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (!user) router.replace("/auth/login");
  }, [user, isHydrated, router]);

  const handleAddNew = () => {
    setEditingAddr(null); setForm(EMPTY_FORM()); setErrors({}); setView("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEdit = (addr) => {
    const matchedPin = PinCodes.find((p) => p.pincode === addr.zipCode) || null;
    setEditingAddr(addr);
    setForm({
      label: addr.label || "Home",
      name: addr.name || "",
      phone: addr.phone || "",
      street: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      country: addr.country || "India",
      zipCode: addr.zipCode || "",
      selectedPin: matchedPin,
      isDefault: addr.isDefault || false,
    });
    setErrors({}); setView("form"); window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => { setView("list"); setEditingAddr(null); setForm(EMPTY_FORM()); setErrors({}); };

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
      if (editingAddr) {
        await updateAddress({ userId: user._id, addressId: editingAddr._id, ...addressData }).unwrap();
      } else {
        await addAddress({ userId: user._id, ...addressData }).unwrap();
      }
      setView("list"); setEditingAddr(null);
    } catch {}
    setSaving(false);
  };

  const handleDelete = async (addrId) => {
    setDeletingId(addrId);
    try { await deleteAddress({ userId: user._id, addressId: addrId }).unwrap(); } catch {}
    setDeletingId(null);
  };

  if (!user) return null;

  return (
    <>
      <Head><title>My Addresses — PetalPulse</title></Head>
      <div style={{ minHeight: "100vh", background: "#f7f6f3" }}>
        <Navbar />
        <div style={{ maxWidth: 640, margin: "0 auto", padding: "32px 16px 80px" }}>

          {/* Page header */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
            <button
              onClick={() => router.back()}
              style={{ width: 36, height: 36, borderRadius: "50%", border: "1.5px solid #e8e6da", background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}
            >
              <ChevronLeft size={15} strokeWidth={2.2} color="#555" />
            </button>
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: "Manrope,sans-serif", fontSize: "1.3rem", fontWeight: 800, color: "#1a1a1a", margin: 0 }}>My Addresses</h1>
              <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.75rem", color: "#aaa", margin: "3px 0 0" }}>Manage your saved delivery addresses</p>
            </div>
            {view === "list" && (
              <button
                onClick={handleAddNew}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", borderRadius: 10, border: "none", background: "#92A31F", color: "#fff", fontFamily: "Manrope,sans-serif", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer", flexShrink: 0 }}
              >
                <Plus size={12} strokeWidth={2.8} />
                Add
              </button>
            )}
          </div>

          {/* Form (add or edit) */}
          {view === "form" && (
            <AddressForm
              form={form} setForm={setForm}
              errors={errors} setErrors={setErrors}
              onSave={handleSave} onCancel={handleCancel}
              saving={saving} isEditing={!!editingAddr}
            />
          )}

          {/* Address list */}
          {view === "list" && (
            isLoading ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 80 }}>
                <Spinner size={28} />
              </div>
            ) : addresses.length === 0 ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingTop: 80, textAlign: "center" }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#f0ede0", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  <MapPin size={26} strokeWidth={1.8} color="#92A31F" />
                </div>
                <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.98rem", fontWeight: 700, color: "#1a1a1a", margin: "0 0 6px" }}>No addresses yet</p>
                <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.78rem", color: "#aaa", margin: "0 0 22px" }}>
                  Save a delivery address to speed up checkout.
                </p>
                <button
                  onClick={handleAddNew}
                  style={{ padding: "12px 24px", borderRadius: 10, border: "none", background: "#92A31F", color: "#fff", fontFamily: "Manrope,sans-serif", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}
                >
                  Add Your First Address
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {addresses.map((addr) => (
                  <div
                    key={addr._id}
                    style={{ background: "#fff", border: "1.5px solid #ece9dc", borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}
                  >
                    {/* Label bar */}
                    <div style={{ background: "#f5f3e7", borderBottom: "1px solid #ede9dc", padding: "10px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                        <MapPin size={13} strokeWidth={2.2} color="#6b7c2f" />
                        <span style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.72rem", fontWeight: 700, color: "#3d4a1a" }}>
                          {addr.label || "Home"}
                        </span>
                      </div>
                      {addr.isDefault && (
                        <span style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.58rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.07em", background: "#92A31F", color: "#fff", borderRadius: 99, padding: "3px 9px" }}>
                          Default
                        </span>
                      )}
                    </div>

                    {/* Address content */}
                    <div style={{ padding: "14px 20px" }}>
                      <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.92rem", fontWeight: 700, color: "#1a1a1a", margin: "0 0 3px" }}>{addr.name}</p>
                      <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.75rem", color: "#888", margin: "0 0 8px" }}>{addr.phone}</p>
                      <p style={{ fontFamily: "Manrope,sans-serif", fontSize: "0.78rem", color: "#666", margin: 0, lineHeight: 1.6 }}>
                        {addr.street}<br />
                        {addr.city}, {addr.state} — {addr.zipCode}
                      </p>
                    </div>

                    {/* Actions */}
                    <div style={{ display: "flex", borderTop: "1px solid #f0ede0" }}>
                      <button
                        onClick={() => handleEdit(addr)}
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "11px 0", borderRight: "1px solid #f0ede0", border: "none", background: "none", cursor: "pointer", fontFamily: "Manrope,sans-serif", fontSize: "0.73rem", fontWeight: 600, color: "#555" }}
                      >
                        <Pencil size={13} strokeWidth={2.2} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(addr._id)}
                        disabled={deletingId === addr._id}
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "11px 0", border: "none", background: "none", cursor: deletingId === addr._id ? "not-allowed" : "pointer", fontFamily: "Manrope,sans-serif", fontSize: "0.73rem", fontWeight: 600, color: "#e8533a", opacity: deletingId === addr._id ? 0.6 : 1 }}
                      >
                        {deletingId === addr._id
                          ? <><Spinner size={13} color="#e8533a" /> Removing…</>
                          : <><Trash2 size={13} strokeWidth={2.2} /> Delete</>
                        }
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
      <style>{`@keyframes addrSpin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
