import { useRef, useEffect, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import gsap from "gsap";
import {
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
  useAddCartItemAddOnMutation,
  useUpdateCartItemAddOnMutation,
  useRemoveCartItemAddOnMutation,
} from "@/store/services/cartApi";
import { useGetActiveChargesQuery } from "@/store/services/paymentConfigApi";
import { useGetProductByIdQuery } from "@/store/services/productsApi";
import { useGetActiveAddOnsQuery, useGetAddOnCategoriesQuery } from "@/store/services/addOnsApi";
import {
  Trash2, ChevronLeft, ChevronRight, ChevronDown,
  X, Search, Plus, Minus, CirclePlus, Check,
  ListFilter, MapPin, ShoppingBag, Image,
  ArrowRight, CalendarClock, Pencil, AlertTriangle,
} from "lucide-react";
import CircularSpinner from "@/components/CircularSpinner";

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  const day = d.getDate();
  const suffix = (day >= 11 && day <= 13) ? 'th' : ['th', 'st', 'nd', 'rd'][day % 10] || 'th';
  return `${day}${suffix} ${MONTH[d.getMonth()]}`;
}

function fmtTimeRange(start, end) {
  if (!start) return '';
  return end ? `${start} - ${end} Hrs` : start;
}

// Returns true if the slot's date/time has already passed
function isSlotExpired(slot) {
  if (!slot?.date) return false;
  const [y, mo, d] = slot.date.split('-').map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const slotDate = new Date(y, mo - 1, d);
  if (slotDate < today) return true;
  if (slotDate > today) return false;
  if (!slot.startTime) return false;
  const [hh, mm] = slot.startTime.split(':').map(Number);
  const slotStart = new Date();
  slotStart.setHours(hh, mm, 0, 0);
  return new Date() > slotStart;
}

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function buildDateStrip(count = 10) {
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push({
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : DAY_SHORT[d.getDay()],
      sub: `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`,
      value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    });
  }
  return dates;
}

function fmt12(t = '') {
  const [hh, mm] = t.split(':').map(Number);
  if (isNaN(hh)) return t;
  const ampm = hh < 12 ? 'AM' : 'PM';
  const h = hh % 12 || 12;
  return mm ? `${h}:${String(mm).padStart(2, '0')} ${ampm}` : `${h} ${ampm}`;
}

function computeShifts(shifts = [], selectedDate, todayValue) {
  const isToday = selectedDate === todayValue;
  const now = new Date();
  return shifts
    .filter(s => s.isActive)
    .map(s => {
      if (!isToday) return { ...s, available: true, reason: '' };
      const [hh, mm] = (s.startTime || '00:00').split(':').map(Number);
      const shiftStart = new Date();
      shiftStart.setHours(hh, mm, 0, 0);
      const deadline = new Date(shiftStart.getTime() - (s.bookBefore ?? 0) * 60_000);
      const available = now <= deadline;
      const reason = available ? '' : (s.bookBefore ?? 0) > 0
        ? `Book ${s.bookBefore}m before ${fmt12(s.startTime)}`
        : 'Slot has passed';
      return { ...s, available, reason };
    });
}

function SlotEditor({ item, userId, onClose }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (panelRef.current) {
      gsap.fromTo(panelRef.current, { x: "100%" }, { x: "0%", duration: 0.4, ease: "expo.out" });
    }
  }, []);

  const handleClose = () => {
    if (panelRef.current) {
      gsap.to(panelRef.current, { x: "100%", duration: 0.35, ease: "expo.in", onComplete: onClose });
    } else {
      onClose();
    }
  };

  const productId = item.product?._id ?? item.product;
  const { data: product, isLoading } = useGetProductByIdQuery(productId, { skip: !productId });
  const [updateCartItem, { isLoading: isSaving }] = useUpdateCartItemMutation();

  const dates = useMemo(() => buildDateStrip(10), []);
  const todayValue = dates[0]?.value ?? "";

  const [selectedDate, setSelectedDate] = useState(item.slot?.date || todayValue);
  const [selectedSlot, setSelectedSlot] = useState(
    item.slot?.shiftName ? { label: item.slot.shiftName, startTime: item.slot.startTime, endTime: item.slot.endTime } : null
  );

  const todayShifts = useMemo(
    () => computeShifts(product?.shifts ?? [], todayValue, todayValue),
    [product?.shifts, todayValue]
  );
  const todayBlocked = todayShifts.length > 0 && todayShifts.every(s => !s.available);

  useEffect(() => {
    if (todayBlocked && selectedDate === todayValue) {
      setSelectedDate(dates[1]?.value ?? todayValue);
      setSelectedSlot(null);
    }
  }, [todayBlocked]);

  const shifts = useMemo(
    () => computeShifts(product?.shifts ?? [], selectedDate, todayValue),
    [product?.shifts, selectedDate, todayValue]
  );

  const hasShifts = shifts.length > 0;
  const canSave = selectedDate && (!hasShifts || selectedSlot !== null);

  const handleSave = async () => {
    await updateCartItem({
      userId,
      itemId: item._id,
      slot: {
        date: selectedDate,
        shiftName: selectedSlot?.label ?? '',
        startTime: selectedSlot?.startTime ?? '',
        endTime: selectedSlot?.endTime ?? '',
      },
    });
    handleClose();
  };

  return (
    <div ref={panelRef} style={{ position: "absolute", inset: 0, zIndex: 10, background: "#f7f6f0", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px", borderBottom: "1px solid #e8e6da", background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={handleClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "#666", display: "flex" }}>
            <ChevronLeft size={18} strokeWidth={2.2} />
          </button>
          <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.95rem", fontWeight: 700, color: "#1a1a1a" }}>Change Delivery Slot</span>
        </div>
        <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", color: "#aaa", margin: 0, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {item.product?.name ?? "Product"}
        </p>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px" }}>
        {isLoading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 120 }}>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.85rem", color: "#bbb" }}>Loading…</p>
          </div>
        ) : (
          <>
            {/* Date strip */}
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.68rem", fontWeight: 700, color: "#888", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Select Date</p>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginBottom: 22 }}>
              {dates.map((d) => {
                const active = d.value === selectedDate;
                const disabled = d.value === todayValue && todayBlocked;
                return (
                  <button
                    key={d.value}
                    onClick={() => { if (!disabled) { setSelectedDate(d.value); setSelectedSlot(null); } }}
                    disabled={disabled}
                    style={{
                      flexShrink: 0, minWidth: 60, padding: "10px 8px", borderRadius: 10,
                      border: active ? "2px solid #92A31F" : "2px solid #e8e8e8",
                      background: active ? "#f0f7e0" : "#fff",
                      cursor: disabled ? "not-allowed" : "pointer",
                      opacity: disabled ? 0.38 : 1,
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                      transition: "all 0.15s",
                    }}
                  >
                    <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.58rem", fontWeight: 700, color: active ? "#5a7a00" : "#888", textTransform: "uppercase", letterSpacing: "0.06em" }}>{d.label}</span>
                    <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", fontWeight: 600, color: active ? "#3d5a00" : "#333" }}>{d.sub}</span>
                    {disabled && <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.5rem", color: "#e8533a", fontWeight: 700 }}>Full</span>}
                  </button>
                );
              })}
            </div>

            {/* Shift grid */}
            {hasShifts ? (
              <>
                <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.68rem", fontWeight: 700, color: "#888", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10 }}>Select Time Slot</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
                  {shifts.map((slot) => {
                    const active = slot.label === selectedSlot?.label;
                    const disabled = !slot.available;
                    return (
                      <button
                        key={slot.label}
                        onClick={() => { if (!disabled) setSelectedSlot(active ? null : slot); }}
                        title={disabled ? slot.reason : ''}
                        style={{
                          padding: "12px 10px", borderRadius: 10,
                          border: active ? "2px solid #92A31F" : disabled ? "2px solid #f0f0f0" : "2px solid #e8e8e8",
                          background: active ? "#f0f7e0" : "#fff",
                          cursor: disabled ? "not-allowed" : "pointer",
                          opacity: disabled ? 0.5 : 1,
                          display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                          transition: "all 0.15s",
                        }}
                      >
                        <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", fontWeight: 700, color: active ? "#3d5a00" : disabled ? "#bbb" : "#333" }}>{slot.label}</span>
                        <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.65rem", color: active ? "#5a7a00" : disabled ? "#ccc" : "#888" }}>
                          {fmt12(slot.startTime)} – {fmt12(slot.endTime)}
                        </span>
                        {disabled && slot.reason && (
                          <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.58rem", color: "#e8533a", textAlign: "center", lineHeight: 1.2 }}>{slot.reason}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div style={{ background: "#f0f7e0", borderRadius: 10, padding: "14px 16px", textAlign: "center" }}>
                <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.8rem", color: "#5a7a00", margin: 0 }}>Any time — no specific slot required</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div style={{ flexShrink: 0, boxSizing: 'border-box', padding: "12px 20px 12px", borderTop: "1px solid #e8e6da", background: "#fff" }}>
        <button
          onClick={handleSave}
          disabled={!canSave || isSaving}
          style={{
            width: '100%',
            textAlign: 'center',
            padding: "14px",
            borderRadius: 10, border: "none",
            background: canSave ? "#92A31F" : "#e8e8e8",
            color: canSave ? "#fff" : "#aaa",
            fontFamily: "Manrope, sans-serif", fontSize: "0.85rem", fontWeight: 700,
            letterSpacing: "0.06em", textTransform: "uppercase",
            cursor: (!canSave || isSaving) ? "not-allowed" : "pointer",
            transition: "background 0.2s",
          }}
        >
          {isSaving ? "Saving…" : canSave ? "Confirm Slot" : "Select a time slot"}
        </button>
      </div>
    </div>
  );
}

function AddOnsSection({ item, allAddOns, userId, onOpenAddOns }) {
  const [updateCartItemAddOn, { isLoading: isUpdating }] = useUpdateCartItemAddOnMutation();
  const [removeCartItemAddOn, { isLoading: isRemoving }] = useRemoveCartItemAddOnMutation();

  if (!allAddOns?.length) return null;

  const busy = isUpdating || isRemoving;
  const addedAddOnIds = new Set((item.addOns ?? []).map(a => (a.addOn?._id ?? a.addOn)?.toString()));
  const unselected = allAddOns.filter(a => !addedAddOnIds.has(a._id));
  const selected = item.addOns ?? [];

  const handleStep = async (a, delta) => {
    const newQty = (a.quantity ?? 1) + delta;
    if (newQty < 1) {
      await removeCartItemAddOn({ userId, itemId: item._id, addOnItemId: a._id });
    } else {
      await updateCartItemAddOn({ userId, itemId: item._id, addOnItemId: a._id, quantity: newQty });
    }
  };

  return (
    <div style={{ margin: "0 14px 12px" }}>
      {/* Selected addons with quantity stepper */}
      {selected.length > 0 && (
        <div style={{ marginBottom: 8 }}>
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#92A31F", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
            Add-ons added
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {selected.map(a => {
              const name = a.addOn?.name ?? a.name;
              const img = a.addOn?.image ?? '';
              const qty = a.quantity ?? 1;
              return (
                <div key={a._id} style={{ display: "flex", alignItems: "center", gap: 8, background: "#f4f9e5", border: "1.5px solid #c8d97a", borderRadius: 9, padding: "7px 10px" }}>
                  {img ? (
                    <img src={img} alt={name} style={{ width: 30, height: 30, borderRadius: 6, objectFit: "cover", flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 30, height: 30, borderRadius: 6, background: "#e8f0cc", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Image size={13} color="#92A31F" strokeWidth={1.8} />
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", fontWeight: 600, color: "#3d5a00", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {name}
                    </p>
                    <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.65rem", color: "#5a7a00", margin: 0 }}>
                      +&#8377;{((a.unitPrice ?? 0) * qty).toLocaleString("en-IN")}
                    </p>
                  </div>
                  {/* Stepper */}
                  <div style={{ display: "flex", alignItems: "center", gap: 0, background: "#fff", border: "1.5px solid #92A31F", borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
                    <button
                      onClick={() => handleStep(a, -1)}
                      disabled={busy}
                      style={{ width: 28, height: 28, border: "none", background: "none", cursor: busy ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#92A31F", opacity: busy ? 0.5 : 1 }}
                    >
                      {qty <= 1 ? <Trash2 size={11} /> : <Minus size={11} />}
                    </button>
                    <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 700, color: "#3d5a00", minWidth: 20, textAlign: "center" }}>{qty}</span>
                    <button
                      onClick={() => handleStep(a, +1)}
                      disabled={busy}
                      style={{ width: 28, height: 28, border: "none", background: "none", cursor: busy ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#92A31F", opacity: busy ? 0.5 : 1 }}
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add add-ons button — opens separate panel */}
      {unselected.length > 0 && (
        <button
          onClick={() => onOpenAddOns(item)}
          style={{
            width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "#f8f7f0", border: "1.5px solid #e8e6da", borderRadius: 10,
            padding: "9px 13px", cursor: "pointer",
          }}
        >
          <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.73rem", fontWeight: 700, color: "#5a7a00", display: "flex", alignItems: "center", gap: 6 }}>
            <CirclePlus size={13} color="#5a7a00" strokeWidth={2.2} />
            Add add-ons
          </span>
          <ChevronRight size={13} color="#888" strokeWidth={2.2} />
        </button>
      )}
    </div>
  );
}

const SORT_OPTIONS = [
  { key: "name", label: "Name" },
  { key: "price", label: "Price" },
  { key: "quantity", label: "Quantity" },
];

function AddOnsPanel({ item, allAddOns, categories, userId, onClose }) {
  const panelRef = useRef(null);
  const [addCartItemAddOn, { isLoading: isAdding }] = useAddCartItemAddOnMutation();
  const [updateCartItemAddOn, { isLoading: isUpdating }] = useUpdateCartItemAddOnMutation();
  const [removeCartItemAddOn, { isLoading: isRemoving }] = useRemoveCartItemAddOnMutation();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState("all");

  useEffect(() => {
    if (panelRef.current) {
      gsap.fromTo(panelRef.current, { x: "100%" }, { x: "0%", duration: 0.4, ease: "expo.out" });
    }
  }, []);

  const handleClose = () => {
    if (panelRef.current) {
      gsap.to(panelRef.current, { x: "100%", duration: 0.35, ease: "expo.in", onComplete: onClose });
    } else {
      onClose();
    }
  };

  const busy = isAdding || isUpdating || isRemoving;

  const addedMap = {};
  (item.addOns ?? []).forEach(a => {
    const id = (a.addOn?._id ?? a.addOn)?.toString();
    if (id) addedMap[id] = a;
  });

  const handleAdd = async (addonId) => {
    await addCartItemAddOn({ userId, itemId: item._id, addOnId: addonId, quantity: 1 });
  };

  const handleStep = async (cartAddOn, delta) => {
    const newQty = (cartAddOn.quantity ?? 1) + delta;
    if (newQty < 1) {
      await removeCartItemAddOn({ userId, itemId: item._id, addOnItemId: cartAddOn._id });
    } else {
      await updateCartItemAddOn({ userId, itemId: item._id, addOnItemId: cartAddOn._id, quantity: newQty });
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = allAddOns.filter(a => {
    if (activeCategoryId !== "all") {
      const catId = (a.category?._id ?? a.category)?.toString();
      if (catId !== activeCategoryId) return false;
    }
    if (!q) return true;
    const catName = a.category?.name ?? "";
    return a.name.toLowerCase().includes(q) || catName.toLowerCase().includes(q);
  });
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "price") return a.price - b.price;
    if (sortBy === "quantity") return (addedMap[b._id]?.quantity ?? 0) - (addedMap[a._id]?.quantity ?? 0);
    return a.name.localeCompare(b.name);
  });

  return (
    <div ref={panelRef} style={{ position: "absolute", inset: 0, zIndex: 10, background: "#f7f6f0", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px", borderBottom: "1px solid #e8e6da", background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button onClick={handleClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "#666", display: "flex" }}>
            <ChevronLeft size={18} strokeWidth={2.2} />
          </button>
          <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.95rem", fontWeight: 700, color: "#1a1a1a" }}>Add Add-ons</span>
        </div>
        <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", color: "#aaa", margin: 0, maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {item.product?.name ?? "Product"}
        </p>
      </div>

      {/* Search + Sort toolbar */}
      <div style={{ flexShrink: 0, padding: "12px 16px 10px", background: "#fff", borderBottom: "1px solid #f0ede0", display: "flex", flexDirection: "row", alignItems: "center", gap: 8 }}>
        <div style={{ flex: 1, height: 38, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 8, background: "#f7f6f0", border: "1.5px solid #e8e6da", borderRadius: 10, padding: "0 12px" }}>
          <Search size={14} color="#aaa" strokeWidth={2.2} style={{ flexShrink: 0 }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search add-ons…"
            style={{ flex: 1, border: "none", background: "none", outline: "none", fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", color: "#1a1a1a" }}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", color: "#bbb" }}>
              <X size={13} strokeWidth={2.5} />
            </button>
          )}
        </div>
        <div style={{ position: "relative", flexShrink: 0 }}>
          <button
            onClick={() => setSortMenuOpen(v => !v)}
            style={{
              height: 38, boxSizing: "border-box",
              display: "flex", alignItems: "center", gap: 6, padding: "0 12px",
              borderRadius: 8, border: "1.5px solid #e8e6da", background: "#f8f7f0",
              cursor: "pointer", fontFamily: "Manrope, sans-serif", fontSize: "0.72rem", fontWeight: 600, color: "#555",
            }}
          >
            <ListFilter size={13} color="#888" strokeWidth={2.2} />
            Sort: {SORT_OPTIONS.find(o => o.key === sortBy)?.label}
            <ChevronDown
              size={11}
              color="#888"
              strokeWidth={2.5}
              style={{ transform: sortMenuOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.18s" }}
            />
          </button>
          {sortMenuOpen && (
            <>
              <div onClick={() => setSortMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 1 }} />
              <div style={{
                position: "absolute", top: "calc(100% + 6px)", left: 0, zIndex: 2,
                background: "#fff", borderRadius: 10, border: "1.5px solid #e8e6da",
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)", overflow: "hidden", minWidth: 150,
              }}>
                {SORT_OPTIONS.map(opt => {
                  const active = sortBy === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => { setSortBy(opt.key); setSortMenuOpen(false); }}
                      style={{
                        width: "100%", textAlign: "left", display: "flex", alignItems: "center", justifyContent: "space-between",
                        padding: "11px 14px", border: "none", background: active ? "#f0f7e0" : "none",
                        fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: active ? 700 : 500,
                        color: active ? "#3d5a00" : "#444", cursor: "pointer",
                      }}
                    >
                      {opt.label}
                      {active && <Check size={13} color="#92A31F" strokeWidth={2.5} />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Category tabs */}
      {categories.length > 0 && (
        <div style={{ flexShrink: 0, overflowX: "auto", display: "flex", gap: 8, padding: "10px 16px", background: "#faf9f3", borderBottom: "1px solid #f0ede0" }}>
          {[{ _id: "all", name: "All" }, ...categories].map(cat => {
            const active = activeCategoryId === cat._id;
            return (
              <button
                key={cat._id}
                onClick={() => setActiveCategoryId(cat._id)}
                style={{
                  flexShrink: 0, padding: "5px 14px", borderRadius: 20,
                  border: `1.5px solid ${active ? "#92A31F" : "#e0ddd0"}`,
                  background: active ? "#f0f7e0" : "#fff",
                  fontFamily: "Manrope, sans-serif", fontSize: "0.72rem", fontWeight: active ? 700 : 500,
                  color: active ? "#3d5a00" : "#666", cursor: "pointer",
                }}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Body */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {sorted.length === 0 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 100 }}>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", color: "#bbb" }}>No add-ons found</p>
          </div>
        )}
        {sorted.map(addon => {
          const cartAddOn = addedMap[addon._id];
          const isAdded = !!cartAddOn;
          const qty = cartAddOn?.quantity ?? 0;
          return (
            <div key={addon._id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 12, border: `1.5px solid ${isAdded ? "#c8d97a" : "#ece9dc"}`, background: isAdded ? "#f4f9e5" : "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
              {addon.image ? (
                <img src={addon.image} alt={addon.name} style={{ width: 44, height: 44, borderRadius: 9, objectFit: "cover", flexShrink: 0 }} />
              ) : (
                <div style={{ width: 44, height: 44, borderRadius: 9, background: isAdded ? "#e8f0cc" : "#f0ede0", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Image size={18} color={isAdded ? "#92A31F" : "#bbb"} strokeWidth={1.5} />
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: 600, color: isAdded ? "#3d5a00" : "#1a1a1a", marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {addon.name}
                </p>
                {addon.category?.name && (
                  <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.65rem", color: "#aaa", marginBottom: 0 }}>{addon.category.name}</p>
                )}
              </div>
              <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: 700, color: isAdded ? "#5a7a00" : "#555", flexShrink: 0, marginRight: 6 }}>
                +&#8377;{addon.price.toLocaleString("en-IN")}
              </span>
              {isAdded ? (
                <div style={{ display: "flex", alignItems: "center", background: "#fff", border: "1.5px solid #92A31F", borderRadius: 8, overflow: "hidden", flexShrink: 0 }}>
                  <button
                    onClick={() => handleStep(cartAddOn, -1)}
                    disabled={busy}
                    style={{ width: 30, height: 30, border: "none", background: "none", cursor: busy ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#92A31F", opacity: busy ? 0.5 : 1 }}
                  >
                    {qty <= 1 ? <Trash2 size={11} /> : <Minus size={11} />}
                  </button>
                  <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 700, color: "#3d5a00", minWidth: 22, textAlign: "center" }}>{qty}</span>
                  <button
                    onClick={() => handleStep(cartAddOn, +1)}
                    disabled={busy}
                    style={{ width: 30, height: 30, border: "none", background: "none", cursor: busy ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#92A31F", opacity: busy ? 0.5 : 1 }}
                  >
                    <Plus size={11} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleAdd(addon._id)}
                  disabled={busy}
                  style={{ width: 32, height: 32, borderRadius: 8, border: "none", flexShrink: 0, background: "#f0f7e0", color: "#5a7a00", display: "flex", alignItems: "center", justifyContent: "center", cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.6 : 1 }}
                >
                  <Plus size={13} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function CartSheet({ open, onClose }) {
  const router = useRouter();
  const sheetRef = useRef(null);
  const overlayRef = useRef(null);
  const user = useSelector((state) => state.auth.user);

  const { data: cart, isLoading } = useGetCartQuery(user?._id, { skip: !user?._id });
  const [removeCartItem, { isLoading: isRemoving }] = useRemoveCartItemMutation();
  const { data: charges = [] } = useGetActiveChargesQuery();
  const { data: allAddOns = [] } = useGetActiveAddOnsQuery(undefined, { skip: !user?._id });
  const { data: addOnCategories = [] } = useGetAddOnCategoriesQuery(undefined, { skip: !user?._id });
  const [updateCartItem, { isLoading: isUpdatingQty }] = useUpdateCartItemMutation();
  const [updatingItemId, setUpdatingItemId] = useState(null);
  const [billOpen, setBillOpen] = useState(false);
  const [confirmItem, setConfirmItem] = useState(null);
  const [removingItemId, setRemovingItemId] = useState(null);
  const [editingSlotItem, setEditingSlotItem] = useState(null);
  const [addingAddOnsItem, setAddingAddOnsItem] = useState(null);
  const [multiDelivery, setMultiDelivery] = useState(false);

  const items = cart?.items ?? [];
  const expiredItems = items.filter(item => isSlotExpired(item.slot));
  const hasExpiredSlots = expiredItems.length > 0;

  const subtotal = cart?.totalAmount ?? 0;
  const chargeAmounts = charges.map((c) => ({
    ...c,
    amount: c.type === "percentage" ? (subtotal * c.value) / 100 : c.value,
  }));
  const totalCharges = chargeAmounts.reduce((s, c) => s + c.amount, 0);
  const total = subtotal + totalCharges;

  const deliveryCharge = chargeAmounts.find(c =>
    c.label?.toLowerCase().includes('delivery') || c.label?.toLowerCase().includes('shipping')
  );

  useEffect(() => {
    const sheet = sheetRef.current;
    const overlay = overlayRef.current;
    if (!sheet || !overlay) return;
    if (open) {
      gsap.set(overlay, { display: "block" });
      gsap.to(overlay, { opacity: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(sheet, { x: "100%" }, { x: "0%", duration: 0.5, ease: "expo.out" });
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      gsap.to(sheet, { x: "100%", duration: 0.4, ease: "expo.in" });
      gsap.to(overlay, {
        opacity: 0, duration: 0.3,
        onComplete: () => gsap.set(overlay, { display: "none" }),
      });
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const handleRemove = (item) => {
    setConfirmItem(item);
  };

  const handleQuantityStep = async (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty < 1) {
      handleRemove(item);
      return;
    }
    setUpdatingItemId(item._id);
    await updateCartItem({ userId: user._id, itemId: item._id, quantity: newQty });
    setUpdatingItemId(null);
  };

  const confirmRemove = () => {
    if (!confirmItem) return;
    setRemovingItemId(confirmItem._id);
    removeCartItem({ userId: user._id, itemId: confirmItem._id });
    setConfirmItem(null);
  };

  const goToCheckout = () => {
    onClose();
    router.push(`/checkout/delivery-address${multiDelivery ? "?mode=multi" : ""}`);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        ref={overlayRef}
        onClick={onClose}
        style={{ display: "none", opacity: 0, position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 400000 }}
      />

      {/* Delete confirmation dialog */}
      {confirmItem && (
        <div style={{ position: "fixed", inset: 0, zIndex: 400002, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 24px" }}>
          <div onClick={() => setConfirmItem(null)} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)" }} />
          <div style={{ position: "relative", background: "#fff", borderRadius: 16, padding: "28px 24px 24px", width: "100%", maxWidth: 340, boxShadow: "0 8px 40px rgba(0,0,0,0.18)" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#fff3f1", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Trash2 size={20} color="#e8533a" strokeWidth={2} />
            </div>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.95rem", fontWeight: 700, color: "#1a1a1a", textAlign: "center", marginBottom: 6 }}>
              Remove item?
            </p>
            <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", color: "#888", textAlign: "center", marginBottom: 24, lineHeight: 1.5 }}>
              {confirmItem.product?.name ?? "This item"} will be removed from your cart.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => setConfirmItem(null)}
                style={{ flex: 1, textAlign: 'center', padding: "11px 0", borderRadius: 10, border: "1.5px solid #e8e8e8", background: "none", fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 600, color: "#888", cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                onClick={confirmRemove}
                disabled={isRemoving}
                style={{ flex: 1, textAlign: 'center', padding: "11px 0", borderRadius: 10, border: "none", background: "#e8533a", fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 700, color: "#fff", cursor: isRemoving ? "not-allowed" : "pointer", opacity: isRemoving ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}
              >
                {isRemoving ? <><CircularSpinner size={14} color="#fff" /> Removing…</> : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sheet */}
      <div
        ref={sheetRef}
        onWheel={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        style={{
          position: "fixed", top: 0, right: 0, height: "100dvh",
          width: "min(440px, 100vw)", background: "#f7f6f0", zIndex: 400001,
          display: "flex", flexDirection: "column",
          transform: "translateX(100%)", boxShadow: "-4px 0 40px rgba(0,0,0,0.12)",
          overflow: "hidden",
        }}
      >
        {/* Slot editor overlay */}
        {editingSlotItem && (
          <SlotEditor
            item={editingSlotItem}
            userId={user?._id}
            onClose={() => setEditingSlotItem(null)}
          />
        )}
        {/* Add-ons panel overlay */}
        {addingAddOnsItem && (() => {
          const liveItem = items.find(i => i._id === addingAddOnsItem);
          return liveItem ? (
            <AddOnsPanel
              item={liveItem}
              allAddOns={allAddOns}
              categories={addOnCategories}
              userId={user?._id}
              onClose={() => setAddingAddOnsItem(null)}
            />
          ) : null;
        })()}

        {/* Header */}
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 20px", borderBottom: "1px solid #e8e6da", background: "#fff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "1.1rem", fontWeight: 700, color: "#1a1a1a" }}>
              Cart
            </span>
            {items.length > 0 && (
              <span style={{ background: "#92A31F", color: "#fff", fontFamily: "Manrope, sans-serif", fontSize: "0.65rem", fontWeight: 700, borderRadius: 99, padding: "2px 8px" }}>
                {items.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
            {hasExpiredSlots && (
              <span style={{ background: "#e8533a", color: "#fff", fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, borderRadius: 99, padding: "2px 8px", display: "flex", alignItems: "center", gap: 4 }}>
                <AlertTriangle size={9} />
                {expiredItems.length} expired
              </span>
            )}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, display: "flex", alignItems: "center", color: "#666" }}>
            <X size={20} strokeWidth={2} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", padding: "16px 16px" }}>
          {!user ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 12 }}>
              <ShoppingBag size={48} color="#ccc" strokeWidth={1.5} />
              <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.88rem", color: "#aaa", textAlign: "center" }}>
                Please log in to view your cart
              </p>
            </div>
          ) : isLoading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
              <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.85rem", color: "#bbb" }}>Loading…</p>
            </div>
          ) : items.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 14 }}>
              <ShoppingBag size={56} color="#d8d8d8" strokeWidth={1.2} />
              <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.9rem", color: "#bbb", textAlign: "center" }}>Your cart is empty</p>
              <button onClick={onClose} style={{ background: "none", border: "1.5px solid #92A31F", color: 'white', backgroundColor: "#92A31F", fontFamily: "Manrope, sans-serif", fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "10px 22px", borderRadius: 8, cursor: "pointer" }}>
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => {
              const prod = item.product ?? {};
              const img = prod.images?.[0] ?? "";
              const name = prod.name ?? "Product";
              const price = (item.unitPrice ?? prod.basePrice ?? 0) * item.quantity;
              const hasSlot = !!item.slot?.date;
              const isExpired = isSlotExpired(item.slot);
              const locationText = item.pincode
                ? [item.pincode, item.pincodeArea, "Hyderabad, Telangana"].filter(Boolean).join(", ")
                : null;

              return (
                <div
                  key={item._id}
                  style={{
                    background: isExpired ? "#fffafa" : "#fff",
                    borderRadius: 16,
                    marginBottom: 14,
                    overflow: "visible",
                    boxShadow: isExpired ? "0 1px 10px rgba(232,83,58,0.1)" : "0 1px 6px rgba(0,0,0,0.06)",
                    border: `1.5px solid ${isExpired ? "#fca5a5" : "#ece9dc"}`,
                  }}
                >
                  {/* Location header */}
                  {locationText && (
                    <div style={{ background: "#f5f3e7", borderRadius: "14px 14px 0 0", padding: "11px 16px", display: "flex", alignItems: "center", gap: 8 }}>
                      <MapPin size={15} color="#6b7c2f" strokeWidth={2} />
                      <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 600, color: "#3d4a1a" }}>
                        {locationText}
                      </span>
                    </div>
                  )}

                  {/* Product row */}
                  <div style={{ padding: "14px 16px", display: "flex", gap: 14, alignItems: "flex-start" }}>
                    <div style={{ width: 80, height: 80, borderRadius: 10, background: "#f5f0eb", flexShrink: 0, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {img
                        ? <img src={img} alt={name} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 6 }} draggable={false} />
                        : <Image size={28} color="#ccc" strokeWidth={1.5} />
                      }
                    </div>
                    <div className="w-full flex justify-between items-start">
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.85rem", fontWeight: 600, color: "#1a1a1a", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</p>
                        {item.variantName && <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.7rem", color: "#aaa", marginBottom: 2 }}>{item.variantName}</p>}
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                          {/* Quantity stepper */}
                          <div style={{ display: "inline-flex", alignItems: "center", border: "1.5px solid #92A31F", borderRadius: 6, overflow: "hidden", flexShrink: 0, transition: "border-color 0.2s, background 0.2s" }}>
                            <button
                              onClick={() => handleQuantityStep(item, -1)}
                              disabled={updatingItemId === item._id}
                              style={{ width: 26, height: 26, border: "none", background: "none", cursor: updatingItemId === item._id ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#92A31F", opacity: updatingItemId === item._id ? 0.4 : 1, flexShrink: 0 }}
                            >
                              <Minus size={10} />
                            </button>
                            <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.72rem", fontWeight: 700, color: "#3d5a00", minWidth: 16, textAlign: "center", lineHeight: 1 }}>
                              {updatingItemId === item._id ? "·" : item.quantity}
                            </span>
                            <button
                              onClick={() => handleQuantityStep(item, +1)}
                              disabled={updatingItemId === item._id}
                              style={{ width: 26, height: 26, border: "none", background: "none", cursor: updatingItemId === item._id ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#92A31F", opacity: updatingItemId === item._id ? 0.4 : 1, flexShrink: 0 }}
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                          {item.quantity > 1 && (
                            <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.68rem", color: "#bbb" }}>
                              ₹{(item.unitPrice ?? prod.basePrice ?? 0).toLocaleString("en-IN")} each
                            </span>
                          )}
                        </div>
                        <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.95rem", fontWeight: 700, color: "#1a1a1a", marginBottom: 10 }}>₹{price.toLocaleString("en-IN")}</p>
                      </div>
                      <button
                        onClick={() => handleRemove(item)}
                        disabled={isRemoving}
                        style={{ background: "#f5f5f5", border: "1.5px solid #e0e0e0", borderRadius: 8, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: isRemoving ? "not-allowed" : "pointer" }}
                      >
                        {removingItemId === item._id && isRemoving
                          ? <CircularSpinner size={18} color="#e8533a" />
                          : <Trash2 color="#222" size={20} />}
                      </button>
                    </div>
                  </div>

                  {/* Delivery Date & Time Slot */}
                  {hasSlot && (
                    <div style={{ margin: "0 14px 12px", position: "relative" }}>
                      <div
                        onClick={() => setEditingSlotItem(item)}
                        style={{
                          border: `1.5px solid ${isExpired ? "#fca5a5" : "#c8c5b0"}`,
                          background: isExpired ? "#fff4f4" : "transparent",
                          borderRadius: 12, padding: "14px 14px",
                          display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
                        }}
                      >
                        <span style={{
                          position: "absolute", top: -9, left: 10,
                          background: isExpired ? "#fff4f4" : "#fff",
                          paddingLeft: 4, paddingRight: 6,
                          fontFamily: "Manrope, sans-serif", fontSize: "0.65rem", fontWeight: 600,
                          color: isExpired ? "#e8533a" : "#888", letterSpacing: "0.02em",
                        }}>
                          Delivery Date &amp; Time Slot
                        </span>
                        <CalendarClock size={28} color={isExpired ? "#e8533a" : "#6b7c2f"} strokeWidth={2.5} />
                        <div style={{ flex: 1 }}>
                          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: 700, color: isExpired ? "#e8533a" : "#1a1a1a", marginBottom: 2, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                            {fmtDate(item.slot.date)}{item.slot.startTime ? `, ${fmtTimeRange(item.slot.startTime, item.slot.endTime)}` : ''}
                            {isExpired && (
                              <span style={{ fontSize: "0.56rem", fontWeight: 800, color: "#fff", background: "#e8533a", borderRadius: 4, padding: "2px 6px", letterSpacing: "0.05em" }}>
                                EXPIRED
                              </span>
                            )}
                          </p>
                          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.72rem", color: isExpired ? "#e8533a" : "#666" }}>
                            {isExpired
                              ? "Slot has passed — tap to choose a new one"
                              : `${item.slot.shiftName || "Standard Delivery"}${deliveryCharge ? ` · ₹${deliveryCharge.amount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : ''}`
                            }
                          </p>
                        </div>
                        <div style={{ flexShrink: 0, width: 28, height: 28, borderRadius: 7, background: isExpired ? "#fff0ee" : "#f0f7e0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Pencil size={13} color={isExpired ? "#e8533a" : "#5a7a00"} strokeWidth={2.2} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Add-ons section */}
                  <AddOnsSection item={item} allAddOns={allAddOns} userId={user._id} onOpenAddOns={(i) => setAddingAddOnsItem(i._id)} />
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ flexShrink: 0, borderTop: "1px solid #e8e6da", background: "#fff" }}>
            {/* Bill accordion */}
            <div style={{ borderBottom: billOpen ? "1px solid #f0f0f0" : "none", overflow: "hidden" }}>
              <button
                onClick={() => setBillOpen((v) => !v)}
                style={{ width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", background: "none", border: "none", cursor: "pointer", gap: 8 }}
              >
                <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.72rem", fontWeight: 600, color: "#92A31F", letterSpacing: "0.06em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 5 }}>
                  Bill Summary
                  <ChevronDown
                    size={12}
                    strokeWidth={2.5}
                    style={{ transform: billOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s ease" }}
                  />
                </span>
                <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "1.1rem", fontWeight: 800, color: "#1a1a1a" }}>
                  ₹{total.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                </span>
              </button>
              {billOpen && (
                <div style={{ padding: "0 20px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", color: "#aaa" }}>Subtotal</span>
                    <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.85rem", fontWeight: 600, color: "#444" }}>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  {chargeAmounts.map((c) => (
                    <div key={c._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", color: "#aaa" }}>
                        {c.label}{c.type === "percentage" && <span style={{ marginLeft: 4, fontSize: "0.68rem" }}>({c.value}%)</span>}
                      </span>
                      <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: 500, color: "#555" }}>
                        + ₹{c.amount.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                  <div style={{ borderTop: "1px dashed #e8e8e8", paddingTop: 8, marginTop: 2, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", fontWeight: 700, color: "#333", letterSpacing: "0.04em", textTransform: "uppercase" }}>Total</span>
                    <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "1rem", fontWeight: 800, color: "#1a1a1a" }}>
                      ₹{total.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* CTAs */}
            <div style={{ padding: "14px 20px 24px", display: "flex", flexDirection: "column", gap: 10 }}>
              {hasExpiredSlots && (
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, background: "#fff0ee", border: "1.5px solid #fca5a5", borderRadius: 10, padding: "10px 14px" }}>
                  <AlertTriangle size={14} color="#e8533a" style={{ flexShrink: 0, marginTop: 1 }} />
                  <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.72rem", color: "#c0392b", fontWeight: 600, margin: 0, lineHeight: 1.5 }}>
                    {expiredItems.length === 1 ? "1 item has" : `${expiredItems.length} items have`} an expired delivery slot. Please update {expiredItems.length === 1 ? "it" : "them"} before proceeding.
                  </p>
                </div>
              )}
              <button
                onClick={hasExpiredSlots ? undefined : goToCheckout}
                disabled={hasExpiredSlots}
                style={{
                  width: "100%", boxSizing: "border-box", padding: "14px 20px", borderRadius: 10, border: "none",
                  background: hasExpiredSlots ? "#e0ddd8" : "#92A31F",
                  color: hasExpiredSlots ? "#999" : "#fff",
                  fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase",
                  cursor: hasExpiredSlots ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  transition: "background 0.2s",
                }}
              >
                {hasExpiredSlots ? "Fix expired slots to proceed" : "Proceed to Checkout"}
                {!hasExpiredSlots && <ArrowRight size={13} strokeWidth={2} />}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
