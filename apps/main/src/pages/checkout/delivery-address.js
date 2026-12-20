import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { openCart } from "@/store/slices/uiSlice";
import { MapPin, Calendar, AlertTriangle } from "lucide-react";
import { useGetCartQuery, useUpdateCartItemMutation } from "@/store/services/cartApi";
import { useGetActiveChargesQuery } from "@/store/services/paymentConfigApi";
import { useInitiateOrderMutation, useVerifyPaymentMutation } from "@/store/services/bookingApi";
import Navbar from "@/components/Navbar";
import AddressSheet from "@/components/AddressSheet";

const OCCASIONS = [
  "Birthday", "Anniversary", "Wedding", "Congratulations",
  "Get Well Soon", "Sympathy", "Thank You", "Valentine's Day",
  "Mother's Day", "Just Because",
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) { resolve(true); return; }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const fmt = (n) => n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

function SelectField({ label, value, onChange, options }) {
  return (
    <div className="!col-span-2">
      <label className="!block !text-[0.68rem] !font-bold !text-[#888] !tracking-[0.06em] !uppercase !mb-[5px]">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="!w-full !box-border !border-[1.5px] !border-[#e2e2e0] !rounded-[10px] !px-[14px] !py-[11px] !text-[0.85rem] !bg-[#fafaf8] !outline-none !cursor-pointer !appearance-none focus:!border-[#92A31F] transition-colors duration-150"
        style={{
          color: value ? "#1a1a1a" : "#aaa",
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23aaa' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 14px center",
        }}
      >
        <option value="">Select occasion (optional)</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function TextAreaField({ label, value, onChange, placeholder }) {
  return (
    <div className="!col-span-2">
      <label className="!block !text-[0.68rem] !font-bold !text-[#888] !tracking-[0.06em] !uppercase !mb-[5px]">
        {label}
      </label>
      <textarea
        placeholder={placeholder}
        value={value}
        rows={3}
        onChange={(e) => onChange(e.target.value)}
        className="!w-full !box-border !border-[1.5px] !border-[#e2e2e0] !rounded-[10px] !px-[14px] !py-[11px] !text-[0.85rem] !text-[#1a1a1a] !bg-[#fafaf8] !outline-none !resize-y !leading-[1.5] focus:!border-[#92A31F] transition-colors duration-150"
      />
    </div>
  );
}

// Selected address display card
function AddressCard({ address, onChange, hasError }) {
  return address ? (
    <div
      className={`!flex !items-start !justify-between !gap-3 !p-4 !rounded-[12px] !border-[1.5px] ${hasError ? "!border-[#e74c3c] !bg-[#fffafa]" : "!border-[#d5e8a0] !bg-[#f5f9eb]"
        }`}
    >
      <div className="!flex-1 !min-w-0">
        <div className="!flex !items-center !gap-2 !mb-1">
          <span className="!text-[0.62rem] !font-bold !text-[#92A31F] !bg-white !px-[7px] !py-[2px] !rounded-[5px] !uppercase !tracking-[0.04em] !border !border-[#d5e8a0]">
            {address.label || "Home"}
          </span>
          {address.isDefault && (
            <span className="!text-[0.58rem] !font-bold !text-[#5a7a00] !bg-[#eaf4d0] !px-[6px] !py-[2px] !rounded-[5px]">
              Default
            </span>
          )}
        </div>
        <p className="!text-[0.85rem] !font-bold !text-[#1a1a1a] !m-0">{address.name}</p>
        <p className="!text-[0.75rem] !text-[#666] !m-0 !mt-[2px]">{address.phone}</p>
        <p className="!text-[0.73rem] !text-[#888] !m-0 !mt-[3px] !leading-[1.45]">
          {address.street}, {address.city}, {address.state} — {address.zipCode}
        </p>
      </div>
      <button
        onClick={onChange}
        className="!shrink-0 !text-[0.72rem] !font-bold !text-[#92A31F] !bg-white !border !border-[#d5e8a0] !rounded-[8px] !px-3 !py-[7px] !cursor-pointer"
      >
        Change
      </button>
    </div>
  ) : (
    <button
      onClick={onChange}
      className={`!w-full !flex !items-center !justify-center !gap-2 !py-4 !rounded-[12px] !border-[1.5px] !border-dashed !cursor-pointer transition-colors ${hasError
        ? "!border-[#e74c3c] !bg-[#fffafa] !text-[#e74c3c]"
        : "!border-[#c8dba0] !bg-[#f5f9eb] !text-[#92A31F]"
        }`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
      </svg>
      <span className="!text-[0.83rem] !font-bold">
        {hasError ? "Please select a delivery address" : "Select Delivery Address"}
      </span>
    </button>
  );
}

function PincodeMismatchModal({ addressZip, itemPincode, onChangeAddress, onUseAnyway }) {
  return (
    <div className="!fixed !inset-0 !z-[300] !flex !items-center !justify-center !bg-black/40 !px-5">
      <div className="!bg-white !rounded-2xl !shadow-2xl !w-full !max-w-[360px] !p-6">
        <div className="!flex !items-center !gap-3 !mb-4">
          <div className="!w-10 !h-10 !rounded-xl !bg-[#fef3c7] !flex !items-center !justify-center !shrink-0">
            <AlertTriangle size={20} strokeWidth={2} color="#b45309" />
          </div>
          <p className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a] !m-0">Delivery Area Mismatch</p>
        </div>
        <p className="!text-[0.82rem] !text-[#555] !m-0 !leading-[1.65]">
          You added this item for delivery to pincode{" "}
          <strong className="!text-[#1a1a1a]">{itemPincode}</strong>, but the address you've selected is
          in <strong className="!text-[#1a1a1a]">{addressZip}</strong>. Do you still want to continue?
        </p>
        <div className="!flex !flex-col !gap-2.5 !mt-5">
          <button
            onClick={onChangeAddress}
            className="!w-full !py-[13px] !rounded-xl !text-[0.85rem] !font-bold !text-white !bg-[#92A31F] !border-none !cursor-pointer"
          >
            Choose a different address
          </button>
          <button
            onClick={onUseAnyway}
            className="!w-full !py-[13px] !rounded-xl !text-[0.85rem] !font-semibold !text-[#666] !bg-[#f5f5f3] !border-none !cursor-pointer"
          >
            Use this address anyway
          </button>
        </div>
      </div>
    </div>
  );
}

// Shared section — one address + gift message for all items
function SharedSection({ detail, onChange, onOpenSheet, hasError }) {
  const occasion = detail.occasion ?? "";
  const giftNote = detail.giftNote ?? "";

  return (
    <div className="!bg-white !rounded-2xl !border !border-[#ebebeb] !overflow-hidden !shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
      <div className="!flex !items-center !gap-2 !px-5 !py-4 !border-b !border-[#f5f5f3]">
        <div className="!w-7 !h-7 !rounded-lg !bg-[#f0f7e0] !flex !items-center !justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2.2" strokeLinecap="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <div>
          <span className="!text-[0.88rem] !font-bold !text-[#1a1a1a]">Delivery Address</span>
          <span className="!text-[0.72rem] !text-[#aaa] !ml-2">— applies to all items</span>
        </div>
      </div>

      <div className="!p-5 !flex !flex-col !gap-4">
        <AddressCard
          address={detail.selectedAddress}
          onChange={onOpenSheet}
          hasError={hasError}
        />

        <div>
          <div className="!flex !items-center !gap-2 !mb-[14px]">
            <div className="!w-7 !h-7 !rounded-lg !bg-[#f0f7e0] !flex !items-center !justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2.2" strokeLinecap="round">
                <path d="M20 12v10H4V12" /><path d="M22 7H2v5h20V7z" /><path d="M12 22V7" />
                <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
              </svg>
            </div>
            <span className="!text-[0.82rem] !font-bold !text-[#1a1a1a]">Occasion & Gift Message</span>
          </div>
          <div className="!grid !grid-cols-2 !gap-[10px]">
            <SelectField
              label="Occasion (optional)"
              value={occasion}
              onChange={(v) => onChange({ ...detail, occasion: v })}
              options={OCCASIONS}
            />
            <TextAreaField
              label="Gift Message (optional)"
              value={giftNote}
              onChange={(v) => onChange({ ...detail, giftNote: v })}
              placeholder="E.g. Happy Birthday! Wishing you all the best…"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// Read-only item row shown in shared mode
function SharedModeItemRow({ item, index }) {
  const prod = item.product ?? {};
  const img = prod.images?.[0] ?? "";
  const name = prod.name ?? "Product";

  return (
    <div className="!flex !items-center !gap-3 !px-5 !py-3 !border-b last:!border-b-0 !border-[#f5f5f3]">
      <div className="!w-5 !h-5 !rounded-full !bg-[#92A31F] !flex !items-center !justify-center !shrink-0">
        <span className="!text-[0.6rem] !font-extrabold !text-white">{index + 1}</span>
      </div>
      <div className="!w-10 !h-10 !rounded-lg !bg-[#f5f0eb] !shrink-0 !overflow-hidden !flex !items-center !justify-center">
        {img
          ? <img src={img} alt={name} className="!w-full !h-full !object-contain !p-1" draggable={false} />
          : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>
        }
      </div>
      <div className="!flex-1 !min-w-0">
        <p className="!text-[0.82rem] !font-semibold !text-[#1a1a1a] !m-0 !truncate">{name}</p>
        {item.variantName && <p className="!text-[0.7rem] !text-[#aaa] !m-0">{item.variantName}</p>}
      </div>
      {item.slot?.date && (
        <div className="!inline-flex !items-center !gap-1 !bg-[#f0f7e0] !rounded-[6px] !px-[8px] !py-[4px] !shrink-0">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#5a7a00" strokeWidth="2.2" strokeLinecap="round">
            <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="!text-[0.65rem] !font-semibold !text-[#5a7a00]">
            {item.slot.date}{item.slot.shiftName ? ` · ${item.slot.shiftName}` : ""}
          </span>
        </div>
      )}
      <span className="!text-[0.82rem] !font-bold !text-[#1a1a1a] !shrink-0">
        ₹{((item.unitPrice ?? 0) * item.quantity).toLocaleString("en-IN")}
      </span>
    </div>
  );
}

// Per-item card for individual (multi-address) mode
function ItemCard({ item, detail, onChange, onOpenSheet, onCopyFromFirst, showCopy }) {
  const prod = item.product ?? {};
  const img = prod.images?.[0] ?? "";
  const name = prod.name ?? "Product";
  const occasion = detail?.occasion ?? "";
  const giftNote = detail?.giftNote ?? "";
  const hasError = detail?.addressError;

  return (
    <div className="!bg-white !rounded-2xl !border !border-[#ebebeb] !overflow-hidden !shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
      {/* Product bar */}
      <div className="!flex !items-center !gap-[14px] !px-5 !py-4 !border-b !border-[#f5f5f3]">
        <div className="!w-14 !h-14 !rounded-[10px] !bg-[#f5f0eb] !shrink-0 !overflow-hidden !flex !items-center !justify-center">
          {img
            ? <img src={img} alt={name} className="!w-full !h-full !object-contain !p-1" draggable={false} />
            : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>
          }
        </div>
        <div className="!flex-1 !min-w-0">
          <p className="!text-[0.88rem] !font-bold !text-[#1a1a1a] !m-0 !overflow-hidden !text-ellipsis !whitespace-nowrap">{name}</p>
          {item.variantName && <p className="!text-[0.72rem] !text-[#aaa] !m-0 !mt-0.5">{item.variantName}</p>}
        </div>
        <div className="!text-right !shrink-0">
          <p className="!text-[0.88rem] !font-extrabold !text-[#1a1a1a] !m-0">
            ₹{((item.unitPrice ?? 0) * item.quantity).toLocaleString("en-IN")}
          </p>
          <p className="!text-[0.7rem] !text-[#aaa] !m-0 !mt-0.5">
            {item.quantity} × ₹{(item.unitPrice ?? 0).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="!p-5">
        {/* Address selector header */}
        <div className="!flex !items-center !justify-between !mb-3">
          <div className="!flex !items-center !gap-2">
            <div className="!w-7 !h-7 !rounded-lg !bg-[#f0f7e0] !flex !items-center !justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2.2" strokeLinecap="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" />
              </svg>
            </div>
            <span className="!text-[0.82rem] !font-bold !text-[#1a1a1a]">Recipient Address</span>
          </div>

        </div>

        {(item.slot?.date || item.pincode) && (
          <div className="!flex !flex-wrap !items-center !gap-2 !mb-3">
            {item.slot?.date && (
              <div className="!inline-flex !items-center !gap-1.5 !bg-[#f0f7e0] !rounded-[7px] !px-[10px] !py-[5px]">
                <Calendar size={12} strokeWidth={2.2} color="#5a7a00" />
                <span className="!text-[0.7rem] !font-semibold !text-[#5a7a00]">
                  {item.slot.date}{item.slot.shiftName ? ` · ${item.slot.shiftName}` : ""}
                  {item.slot.startTime ? ` (${item.slot.startTime}–${item.slot.endTime})` : ""}
                </span>
              </div>
            )}
            {item.pincode && (
              <div className="!inline-flex !items-center !gap-1.5 !bg-[#f0f7e0] !rounded-[7px] !px-[10px] !py-[5px]">
                <MapPin size={12} strokeWidth={2.2} color="#5a7a00" />
                <span className="!text-[0.7rem] !font-semibold !text-[#5a7a00]">{item.pincode}</span>
              </div>
            )}
          </div>
        )}

        <AddressCard
          address={detail?.selectedAddress}
          onChange={onOpenSheet}
          hasError={hasError}
        />

        <div className="!mt-5">
          <div className="!flex !items-center !gap-2 !mb-[14px]">
            <div className="!w-7 !h-7 !rounded-lg !bg-[#f0f7e0] !flex !items-center !justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2.2" strokeLinecap="round">
                <path d="M20 12v10H4V12" /><path d="M22 7H2v5h20V7z" /><path d="M12 22V7" />
                <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
              </svg>
            </div>
            <span className="!text-[0.82rem] !font-bold !text-[#1a1a1a]">Occasion & Gift Message</span>
          </div>
          <div className="!grid !grid-cols-2 !gap-[10px]">
            <SelectField
              label="Occasion (optional)"
              value={occasion}
              onChange={(v) => onChange({ ...detail, occasion: v })}
              options={OCCASIONS}
            />
            <TextAreaField
              label="Gift Message (optional)"
              value={giftNote}
              onChange={(v) => onChange({ ...detail, giftNote: v })}
              placeholder="E.g. Happy Birthday! Wishing you all the best…"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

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

export default function DeliveryAddress() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const isHydrated = useSelector((state) => state.auth.isHydrated);
  const { data: cart, isLoading: cartLoading } = useGetCartQuery(user?._id, { skip: !user?._id });
  const { data: charges = [] } = useGetActiveChargesQuery();
  const [initiateOrder] = useInitiateOrderMutation();
  const [verifyPayment] = useVerifyPaymentMutation();
  const [updateCartItem] = useUpdateCartItemMutation();

  const items = cart?.items ?? [];
  const expiredSlotItems = useMemo(() => items.filter(i => isSlotExpired(i.slot)), [items]);
  const [showExpiredModal, setShowExpiredModal] = useState(false);

  const allSamePincode = items.length > 1
    ? items.every((item) => item.pincode === items[0].pincode)
    : true;
  const subtotal = cart?.totalAmount ?? 0;
  const chargeAmounts = charges.map((c) => ({
    ...c,
    amount: c.type === "percentage" ? (subtotal * c.value) / 100 : c.value,
  }));
  const totalCharges = chargeAmounts.reduce((s, c) => s + c.amount, 0);
  const total = subtotal + totalCharges;

  const [deliveryMode, setDeliveryMode] = useState("shared");
  const [sharedDetail, setSharedDetail] = useState({ selectedAddress: null, occasion: "", giftNote: "", addressError: false });
  const [details, setDetails] = useState({});
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Which context the address sheet is open for: null | 'shared' | itemId
  const [addressSheetFor, setAddressSheetFor] = useState(null);
  const addressSheetOpen = addressSheetFor !== null;

  // Pending address waiting for pincode-mismatch confirmation: { addr, sheetFor, itemPincode }
  const [pendingAddr, setPendingAddr] = useState(null);

  useEffect(() => {
    if (router.isReady && router.query.mode === "multi") {
      setDeliveryMode("individual");
    }
  }, [router.isReady, router.query.mode]);

  useEffect(() => {
    if (!allSamePincode) setDeliveryMode("individual");
  }, [allSamePincode]);

  useEffect(() => {
    if (!isHydrated) return;
    if (!user) router.replace("/auth/login");
  }, [user, isHydrated]);

  useEffect(() => {
    if (!cartLoading && expiredSlotItems.length > 0) {
      setShowExpiredModal(true);
    }
  }, [cartLoading, expiredSlotItems.length]);

  const handleGoBackToCart = () => {
    dispatch(openCart());
    router.back();
  };

  useEffect(() => {
    if (!items.length) return;
    setDetails((prev) => {
      const next = { ...prev };
      items.forEach((item) => {
        if (!next[item._id]) next[item._id] = { selectedAddress: null, occasion: "", giftNote: "", addressError: false };
      });
      return next;
    });
  }, [items.length]);

  const setItemDetail = (id, d) => setDetails((prev) => ({ ...prev, [id]: d }));

  const commitAddress = (addr, sheetFor) => {
    if (sheetFor === "shared") {
      setSharedDetail((prev) => ({ ...prev, selectedAddress: addr, addressError: false }));
    } else if (sheetFor) {
      setDetails((prev) => ({
        ...prev,
        [sheetFor]: { ...prev[sheetFor], selectedAddress: addr, addressError: false },
      }));
    }
  };

  const handleAddressSelected = (addr) => {
    const sheetFor = addressSheetFor;
    const itemPincode = sheetFor === "shared"
      ? items[0]?.pincode
      : items.find((i) => i._id === sheetFor)?.pincode;

    if (itemPincode && String(addr.zipCode) !== String(itemPincode)) {
      setPendingAddr({ addr, sheetFor, itemPincode });
      return;
    }
    commitAddress(addr, sheetFor);
  };

  const handleMismatchUseAnyway = () => {
    if (!pendingAddr) return;
    const { addr, sheetFor } = pendingAddr;
    const newPincode = String(addr.zipCode ?? "");

    const itemsToUpdate = sheetFor === "shared" ? items : items.filter((i) => i._id === sheetFor);
    itemsToUpdate.forEach((item) => {
      updateCartItem({ userId: user._id, itemId: item._id, pincode: newPincode, pincodeArea: addr.city ?? "" });
    });

    commitAddress(addr, sheetFor);
    setPendingAddr(null);
  };

  const handleMismatchChangeAddress = () => {
    const sheetFor = pendingAddr?.sheetFor;
    setPendingAddr(null);
    setAddressSheetFor(sheetFor);
  };

  const copyFromFirst = (targetId) => {
    const firstId = items[0]?._id;
    if (!firstId || firstId === targetId) return;
    const firstAddr = details[firstId]?.selectedAddress ?? null;
    setDetails((prev) => ({
      ...prev,
      [targetId]: { ...prev[targetId], selectedAddress: firstAddr, addressError: false },
    }));
  };

  const validate = () => {
    if (deliveryMode === "shared") {
      if (!sharedDetail.selectedAddress) {
        setSharedDetail((prev) => ({ ...prev, addressError: true }));
        return false;
      }
      return true;
    }

    let valid = true;
    const next = { ...details };
    items.forEach((item) => {
      const d = next[item._id] ?? {};
      if (!d.selectedAddress) {
        valid = false;
        next[item._id] = { ...d, addressError: true };
      }
    });
    setDetails(next);
    return valid;
  };

  const handlePay = useCallback(async () => {
    if (!validate()) {
      setError("Please select a delivery address for all items.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setError("");
    setPaying(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Failed to load payment SDK");

      let orderItems;
      let firstAddr;
      if (deliveryMode === "shared") {
        firstAddr = sharedDetail.selectedAddress;
        orderItems = items.map((item) => ({
          cartItemId: item._id,
          address: {
            name: firstAddr.name,
            phone: firstAddr.phone,
            street: firstAddr.street,
            city: firstAddr.city,
            state: firstAddr.state,
            country: firstAddr.country,
            zipCode: firstAddr.zipCode,
          },
          occasion: sharedDetail.occasion || "",
          specialNote: sharedDetail.giftNote || "",
        }));
      } else {
        const firstDetail = details[items[0]?._id] ?? {};
        firstAddr = firstDetail.selectedAddress ?? {};
        orderItems = items.map((item) => {
          const d = details[item._id] ?? {};
          const addr = d.selectedAddress ?? {};
          return {
            cartItemId: item._id,
            address: {
              name: addr.name,
              phone: addr.phone,
              street: addr.street,
              city: addr.city,
              state: addr.state,
              country: addr.country,
              zipCode: addr.zipCode,
            },
            occasion: d.occasion || "",
            specialNote: d.giftNote || "",
          };
        });
      }

      const order = await initiateOrder({ userId: user._id, orderItems }).unwrap();

      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key: "rzp_test_TCXq59IHyCGiEN",
          amount: order.amount,
          currency: order.currency,
          order_id: order.razorpayOrderId,
          name: "PetalPulse",
          description: `${order.orderCount} item${order.orderCount > 1 ? "s" : ""}`,
          prefill: { name: firstAddr.name, contact: firstAddr.phone },
          theme: { color: "#92A31F" },
          image: "https://petalpulse.in/logo/3.png",
          handler: async (response) => {
            try {
              await verifyPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                userId: user._id,
              }).unwrap();
              router.replace("/checkout/success");
              resolve();
            } catch {
              setError("Payment verification failed. Please contact support.");
              setPaying(false);
              reject();
            }
          },
          modal: { ondismiss: () => { setPaying(false); resolve(); } },
        });
        rzp.open();
      });
    } catch (err) {
      setError(err?.data?.message ?? err?.message ?? "Something went wrong. Please try again.");
      setPaying(false);
    }
  }, [deliveryMode, sharedDetail, details, items, user, initiateOrder, verifyPayment, router]);

  if (!user || cartLoading) {
    return (
      <div className="!min-h-screen !flex !items-center !justify-center !bg-[#f7f6f3]">
        <p className="!text-[0.88rem] !text-[#aaa]">Loading…</p>
      </div>
    );
  }

  if (!cartLoading && items.length === 0) {
    if (typeof window !== "undefined") router.replace("/");
    return null;
  }

  return (
    <>
      <Head><title>Delivery Details — PetalPulse</title></Head>
      <div className="!min-h-screen !bg-[#f7f6f3]">
        <Navbar />

        <div className="!max-w-[1140px] !mx-auto !px-4 !pt-8 !pb-20 !grid !grid-cols-[1fr_380px] !gap-7 !items-start max-[860px]:!grid-cols-1 max-[860px]:!pb-[160px]">

          {/* Left: delivery forms */}
          <div className="!flex !flex-col !gap-5">
            <div>
              <h1 className="!text-[1.3rem] !font-extrabold !text-[#1a1a1a] !m-0">Delivery Details</h1>
              <p className="!text-[0.82rem] !text-[#888] !mt-1.5 !mb-0">
                {items.length === 1
                  ? "Where should we deliver your order?"
                  : "Choose how you'd like to deliver your items."}
              </p>
            </div>

            {/* Mode selector — only when multiple items with the same pincode */}
            {items.length > 1 && allSamePincode && (
              <div className="!bg-white !flex !flex-col !rounded-2xl !overflow-hidden">
                <div className="!px-5 !py-4 !border-b !border-[#f5f5f3]">
                  <p className="!text-[0.82rem] !font-bold !text-[#1a1a1a] !m-0">Delivery Mode</p>
                  <p className="!text-[0.72rem] !text-[#aaa] !m-0 !mt-0.5">You have {items.length} items — choose how to route them.</p>
                </div>

                <label className={`!flex !items-start !gap-4 !px-5 !py-4 !cursor-pointer transition-colors ${deliveryMode === "shared" ? "!bg-[#f8faf0]" : "!bg-white"}`}>
                  <input
                    type="radio"
                    name="deliveryMode"
                    value="shared"
                    checked={deliveryMode === "shared"}
                    onChange={() => setDeliveryMode("shared")}
                    className="!mt-1 !accent-[#222]"
                  />
                  <div>
                    <p className="!text-[0.85rem] !font-bold !text-[#1a1a1a] !m-0">One address for all items</p>
                    <p className="!text-[0.72rem] !text-[#888] !m-0 !mt-0.5">All items go to the same recipient. Delivery dates per item are set in cart.</p>
                  </div>
                </label>

                <label className={`!mb-0 !flex !items-start !gap-4 !px-5 !py-4 !cursor-pointer transition-colors ${deliveryMode === "individual" ? "!bg-[#f8faf0]" : "!bg-white"}`}>
                  <input
                    type="radio"
                    name="deliveryMode"
                    value="individual"
                    checked={deliveryMode === "individual"}
                    onChange={() => setDeliveryMode("individual")}
                    className="!mt-1 !accent-[#222]"
                  />
                  <div>
                    <p className="!text-[0.85rem] !font-bold !text-[#1a1a1a] !m-0">Different addresses / recipients</p>
                    <p className="!text-[0.72rem] !text-[#888] !m-0 !mt-0.5">Set a separate address and gift message for each item.</p>
                  </div>
                </label>
              </div>
            )}

            {error && (
              <div className="!px-4 !py-3 !bg-[#fff5f5] !border !border-[#fcc] !rounded-[10px]">
                <p className="!text-[0.82rem] !text-[#e74c3c] !m-0">{error}</p>
              </div>
            )}

            {/* Shared mode */}
            {deliveryMode === "shared" && (
              <SharedSection
                detail={sharedDetail}
                onChange={setSharedDetail}
                onOpenSheet={() => setAddressSheetFor("shared")}
                hasError={sharedDetail.addressError}
              />
            )}

            {/* Individual mode */}
            {deliveryMode === "individual" && items.map((item, idx) => (
              <div key={item._id}>
                <div className="!flex !items-center !gap-2 !mb-2.5">
                  <div className="!w-[22px] !h-[22px] !rounded-full !bg-[#92A31F] !flex !items-center !justify-center">
                    <span className="!text-[0.65rem] !font-extrabold !text-white">{idx + 1}</span>
                  </div>
                  <span className="!text-[0.78rem] !font-semibold !text-[#555]">
                    Item {idx + 1} of {items.length}
                  </span>
                </div>
                <ItemCard
                  item={item}
                  detail={details[item._id]}
                  onChange={(d) => setItemDetail(item._id, d)}
                  onOpenSheet={() => setAddressSheetFor(item._id)}
                  onCopyFromFirst={() => copyFromFirst(item._id)}
                  showCopy={idx > 0}
                />
              </div>
            ))}
          </div>

          {/* Right: order summary */}
          <div className="!sticky !top-[88px] max-[860px]:!fixed max-[860px]:!bottom-0 max-[860px]:!left-0 max-[860px]:!right-0 max-[860px]:!top-auto max-[860px]:!z-50">
            <div className="!bg-white !rounded-2xl !border !border-[#ebebeb] !overflow-hidden !shadow-[0_1px_8px_rgba(0,0,0,0.06)] max-[860px]:!rounded-none max-[860px]:!rounded-t-2xl max-[860px]:!shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">

              <div
                className="!px-5 !py-[18px] !border-b !border-[#f0f0f0] !flex !items-center !justify-between max-[860px]:!cursor-pointer"
                onClick={() => setSummaryOpen((v) => !v)}
              >
                <h2 className="!text-[0.95rem] !font-extrabold !text-[#1a1a1a] !m-0">Order Summary</h2>
                <div className="!hidden max-[860px]:!flex !items-center !gap-2">
                  {!summaryOpen && (
                    <span className="!text-[0.88rem] !font-bold !text-[#1a1a1a]">₹{fmt(total)}</span>
                  )}
                  <svg
                    width="16" height="16" viewBox="0 0 24 24" fill="none"
                    stroke="#888" strokeWidth="2.2" strokeLinecap="round"
                    style={{ transition: "transform 0.2s", transform: summaryOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </div>
              </div>

              <div className={summaryOpen ? "max-[860px]:!block max-[860px]:!max-h-[55vh] max-[860px]:!overflow-y-auto" : "max-[860px]:!hidden"}>
                <div className="!px-5 !py-[14px] !border-b !border-[#f5f5f3] !flex !flex-col !gap-4">
                  {items.map((item) => {
                    const name = item.product?.name ?? "Product";
                    const img = item.product?.images?.[0] ?? "";
                    const itemAddOns = item.addOns ?? [];
                    return (
                      <div key={item._id} className="!flex !flex-col !gap-2">
                        <div className="!flex !items-center !gap-2.5">
                          <div className="!w-10 !h-10 !rounded-lg !bg-[#f5f0eb] !shrink-0 !overflow-hidden !flex !items-center !justify-center">
                            {img
                              ? <img src={img} alt={name} className="!w-full !h-full !object-contain !p-[3px]" draggable={false} />
                              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>
                            }
                          </div>
                          <div className="!flex-1 !min-w-0">
                            <p className="!text-[0.78rem] !font-semibold !text-[#1a1a1a] !m-0 !overflow-hidden !text-ellipsis !whitespace-nowrap">{name}</p>
                            {item.variantName && <p className="!text-[0.65rem] !text-[#aaa] !m-0 !mt-0.5">{item.variantName}</p>}
                            <p className="!text-[0.68rem] !text-[#aaa] !m-0 !mt-0.5">× {item.quantity}</p>
                            {item.slot?.date && (
                              <div className="!inline-flex !items-center !gap-1 !bg-[#f0f7e0] !rounded-[5px] !px-[6px] !py-[3px] !mt-1">
                                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#5a7a00" strokeWidth="2.2" strokeLinecap="round">
                                  <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                                <span className="!text-[0.62rem] !font-semibold !text-[#5a7a00]">
                                  {item.slot.date}{item.slot.shiftName ? ` · ${item.slot.shiftName}` : ""}{item.slot.startTime ? ` (${item.slot.startTime}–${item.slot.endTime})` : ""}
                                </span>
                              </div>
                            )}
                          </div>
                          <span className="!text-[0.82rem] !font-bold !text-[#1a1a1a] !shrink-0">
                            ₹{((item.unitPrice ?? 0) * item.quantity).toLocaleString("en-IN")}
                          </span>
                        </div>
                        {itemAddOns.length > 0 && (
                          <div className="!flex !flex-col !gap-1.5 !ml-[50px]">
                            {itemAddOns.map((a) => {
                              const aName = a.addOn?.name ?? a.name ?? "Add-on";
                              const aImg = a.addOn?.image ?? "";
                              return (
                                <div key={a._id} className="!flex !items-center !gap-2">
                                  {aImg ? (
                                    <img src={aImg} alt={aName} className="!w-5 !h-5 !rounded !object-cover !shrink-0" />
                                  ) : (
                                    <div className="!w-5 !h-5 !rounded !bg-[#f0f7e0] !shrink-0 !flex !items-center !justify-center">
                                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                                    </div>
                                  )}
                                  <span className="!flex-1 !text-[0.7rem] !text-[#666] !truncate">
                                    {aName}{a.quantity > 1 ? ` ×${a.quantity}` : ""}
                                  </span>
                                  <span className="!text-[0.7rem] !font-semibold !text-[#555] !shrink-0">
                                    +₹{((a.unitPrice ?? 0) * a.quantity).toLocaleString("en-IN")}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="!px-5 !py-[14px] !flex !flex-col !gap-2">
                  <div className="!flex !justify-between">
                    <span className="!text-[0.78rem] !text-[#888]">Subtotal</span>
                    <span className="!text-[0.82rem] !font-semibold !text-[#444]">₹{fmt(subtotal)}</span>
                  </div>
                  {chargeAmounts.map((c) => (
                    <div key={c._id} className="!flex !justify-between">
                      <span className="!text-[0.78rem] !text-[#888]">
                        {c.label}{c.type === "percentage" ? ` (${c.value}%)` : ""}
                      </span>
                      <span className="!text-[0.78rem] !text-[#555]">+₹{fmt(c.amount)}</span>
                    </div>
                  ))}
                  <div className="!pt-2.5 !mt-1 !flex !justify-between !items-baseline" style={{ borderTop: "1.5px dashed #e8e8e8" }}>
                    <span className="!text-[0.82rem] !font-extrabold !text-[#1a1a1a] !uppercase !tracking-[0.03em]">Total</span>
                    <span className="!text-[1.4rem] !font-black !text-[#1a1a1a]">₹{fmt(total)}</span>
                  </div>
                </div>
              </div>

              <div className="!px-5 !pb-5 !pt-3">
                <button
                  onClick={handlePay}
                  disabled={paying}
                  className={`!w-full !box-border !px-5 !py-[15px] !rounded-xl !border-none !text-white !text-[0.85rem] !font-extrabold !tracking-[0.06em] !uppercase !flex !items-center !justify-center !gap-2.5 transition-colors duration-200 ${paying ? "!bg-[#b8c98a] !cursor-not-allowed" : "!bg-[#92A31F] !cursor-pointer"
                    }`}
                >
                  {paying ? (
                    <>
                      <svg width="16" height="16" viewBox="0 0 50 50" style={{ animation: "spin 0.9s linear infinite" }}>
                        <circle cx="25" cy="25" r="20" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="5" />
                        <circle cx="25" cy="25" r="20" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="60 70" strokeLinecap="round" />
                      </svg>
                      Opening payment…
                    </>
                  ) : (
                    <>
                      Pay ₹{fmt(total)}
                      <svg width="14" height="10" viewBox="0 0 16 10" fill="none">
                        <path d="M1 5h14M11 9l4-4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </>
                  )}
                </button>
                <p className="!text-[0.68rem] !text-[#bbb] !text-center !mt-2.5 !mb-0">
                  Secured by Razorpay · 256-bit SSL
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AddressSheet
        isOpen={addressSheetOpen}
        onClose={() => setAddressSheetFor(null)}
        onSelect={handleAddressSelected}
      />

      {/* Expired slot blocking modal */}
      {showExpiredModal && (
        <div className="!fixed !inset-0 !z-[500] !flex !items-center !justify-center !px-5" style={{ background: "rgba(0,0,0,0.55)" }}>
          <div className="!bg-white !rounded-2xl !w-full !max-w-[360px] !p-7 !shadow-2xl">
            <div className="!w-14 !h-14 !rounded-full !bg-[#fff0ee] !flex !items-center !justify-center !mx-auto !mb-5">
              <AlertTriangle size={28} color="#e8533a" strokeWidth={2} />
            </div>
            <h3 className="!text-[1rem] !font-extrabold !text-[#1a1a1a] !text-center !m-0 !mb-2.5">
              Expired Delivery Slot{expiredSlotItems.length > 1 ? "s" : ""}
            </h3>
            <p className="!text-[0.8rem] !text-[#666] !text-center !leading-[1.65] !m-0 !mb-6">
              {expiredSlotItems.length === 1
                ? <>The delivery slot for <strong className="!text-[#1a1a1a]">&ldquo;{expiredSlotItems[0].product?.name ?? "an item"}&rdquo;</strong> has already passed.</>
                : <>{expiredSlotItems.length} items have expired delivery slots.</>
              }{" "}
              Please update your cart before placing the order.
            </p>
            <button
              onClick={handleGoBackToCart}
              className="!w-full !py-[14px] !rounded-xl !border-none !bg-[#92A31F] !text-white !text-[0.85rem] !font-extrabold !tracking-[0.05em] !uppercase !cursor-pointer"
            >
              Go Back &amp; Update Cart
            </button>
          </div>
        </div>
      )}

      {pendingAddr && (
        <PincodeMismatchModal
          addressZip={pendingAddr.addr.zipCode}
          itemPincode={pendingAddr.itemPincode}
          onChangeAddress={handleMismatchChangeAddress}
          onUseAnyway={handleMismatchUseAnyway}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
