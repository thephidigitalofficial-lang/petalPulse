import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import Navbar from "@/components/Navbar";
import { useGetGroupOrdersQuery } from "@/store/services/ordersApi";
import {
  ChevronLeft,
  Package,
  MapPin,
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  RefreshCw,
  RotateCcw,
  AlertCircle,
  X,
  BadgeCheck,
  BadgeX,
  Hourglass,
  CircleDollarSign,
  ImagePlus,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';
import { useCreateRefundRequestMutation } from "@/store/services/refundsApi";

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}`;
}
function fmtDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  return `${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}, ${h}:${m}`;
}

const STATUS_LABELS = {
  pending: "Placed",
  processing: "Preparing",
  shipped: "Out for Delivery",
  delivered: "Handed to Recipient",
};

const STATUS_CLS = {
  pending: "!bg-[#fff8e6] !text-[#b07800]",
  processing: "!bg-[#e8f4ff] !text-[#1a6bc4]",
  shipped: "!bg-[#e8f0ff] !text-[#3a4ec4]",
  delivered: "!bg-[#eafaf0] !text-[#1a8a3a]",
  cancelled: "!bg-[#fff0f0] !text-[#c43a3a]",
};
const PAYMENT_CLS = {
  pending: "!bg-[#fff8e6] !text-[#b07800]",
  paid: "!bg-[#eafaf0] !text-[#1a8a3a]",
  failed: "!bg-[#fff0f0] !text-[#c43a3a]",
  refunded: "!bg-[#f5f0ff] !text-[#6a3ac4]",
};

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"];

const REFUND_REASONS = [
  { value: 'damaged', label: 'Item arrived damaged' },
  { value: 'wrong_item', label: 'Wrong item delivered' },
  { value: 'not_delivered', label: 'Item not received' },
  { value: 'quality_issue', label: 'Poor quality' },
  { value: 'changed_mind', label: 'Changed my mind' },
  { value: 'other', label: 'Other' },
];

function getRefundEligibility(order) {
  if (order.status === 'cancelled') return { canRequest: false, message: 'Order cancelled' };
  if (order.status !== 'delivered') return { canRequest: true };
  if (!order.slot?.date) return { canRequest: true };
  const deadline = new Date(order.slot.date).getTime() + 24 * 60 * 60 * 1000;
  if (Date.now() > deadline) {
    return { canRequest: false, message: 'Return window expired (24h after delivery)' };
  }
  return { canRequest: true };
}

function StatusIcon({ status, size = 18 }) {
  const props = { size, strokeWidth: 1.8 };
  if (status === "delivered") return <CheckCircle {...props} />;
  if (status === "cancelled") return <XCircle {...props} />;
  if (status === "shipped") return <Truck {...props} />;
  if (status === "processing") return <RefreshCw {...props} />;
  return <Clock {...props} />;
}

function StatusBar({ status }) {
  if (status === "cancelled") {
    return (
      <div className="!flex !items-center !gap-2 !px-4 !py-3 !bg-[#fff5f5] !rounded-xl !border !border-[#fcdcdc]">
        <XCircle size={16} strokeWidth={2} color="#c43a3a" />
        <span className="!text-[0.8rem] !font-bold !text-[#c43a3a]">Order Cancelled</span>
      </div>
    );
  }

  const activeIdx = STATUS_STEPS.indexOf(status);

  return (
    <div className="!flex !items-center !gap-0 !w-full !py-2">
      {STATUS_STEPS.map((step, i) => {
        const done = i <= activeIdx;
        const active = i === activeIdx;
        return (
          <div key={step} className="!flex !items-center !flex-1">
            <div className="!flex !flex-col !items-center !gap-1">
              <div
                className={`!w-7 !h-7 !rounded-full !flex !items-center !justify-center !transition-all !duration-300 ${
                  done
                    ? active
                      ? "!bg-[#92A31F] !text-white !shadow-[0_0_0_4px_rgba(146,163,31,0.18)]"
                      : "!bg-[#92A31F] !text-white"
                    : "!bg-[#f0ede9] !text-[#ccc]"
                }`}
              >
                {done ? (
                  i < activeIdx ? (
                    <CheckCircle size={14} strokeWidth={2.5} />
                  ) : (
                    <StatusIcon status={step} size={13} />
                  )
                ) : (
                  <span className="!text-[0.6rem] !font-bold">{i + 1}</span>
                )}
              </div>
              <span
                className={`!text-[0.52rem] !font-bold !uppercase !tracking-[0.04em] !text-center !leading-tight !max-w-[52px] ${
                  done ? "!text-[#92A31F]" : "!text-[#ccc]"
                }`}
              >
                {STATUS_LABELS[step] ?? step}
              </span>
            </div>
            {i < STATUS_STEPS.length - 1 && (
              <div
                className={`!h-[2px] !flex-1 !mx-1 !rounded-full !transition-all !duration-300 ${
                  i < activeIdx ? "!bg-[#92A31F]" : "!bg-[#edeae6]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function HistoryTimeline({ history }) {
  if (!history || history.length === 0) return null;
  const sorted = [...history].sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt));

  return (
    <div className="!flex !flex-col !gap-0">
      {sorted.map((entry, i) => (
        <div key={i} className="!flex !gap-3 !items-start">
          <div className="!flex !flex-col !items-center">
            <div className={`!w-2.5 !h-2.5 !rounded-full !mt-[3px] !shrink-0 ${i === 0 ? "!bg-[#92A31F]" : "!bg-[#d0cdc8]"}`} />
            {i < sorted.length - 1 && <div className="!w-[1px] !flex-1 !min-h-[28px] !bg-[#edeae6] !my-1" />}
          </div>
          <div className="!pb-4">
            <div className="!flex !items-center !gap-2 !flex-wrap">
              <span className={`!text-[0.6rem] !font-bold !rounded-full !px-2 !py-[2px] !uppercase !tracking-[0.05em] ${STATUS_CLS[entry.status] ?? STATUS_CLS.pending}`}>
                {STATUS_LABELS[entry.status] ?? entry.status}
              </span>
              {entry.note && <span className="!text-[0.72rem] !text-[#888]">{entry.note}</span>}
            </div>
            <p className="!text-[0.65rem] !text-[#bbb] !mt-1">{fmtDateTime(entry.changedAt)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

const REFUND_STATUS_CONFIG = {
  pending: {
    icon: Hourglass,
    label: "Request Under Review",
    bg: "!bg-[#fff8e6]",
    border: "!border-[#f5d98a]",
    iconColor: "#b07800",
    textColor: "!text-[#7a5000]",
    subColor: "!text-[#a07030]",
  },
  approved: {
    icon: BadgeCheck,
    label: "Request Approved",
    bg: "!bg-[#eafaf0]",
    border: "!border-[#a3e0b8]",
    iconColor: "#1a8a3a",
    textColor: "!text-[#145a28]",
    subColor: "!text-[#2a7a40]",
  },
  rejected: {
    icon: BadgeX,
    label: "Request Rejected",
    bg: "!bg-[#fff0f0]",
    border: "!border-[#f5b8b8]",
    iconColor: "#c43a3a",
    textColor: "!text-[#8a1a1a]",
    subColor: "!text-[#a03030]",
  },
  processed: {
    icon: CircleDollarSign,
    label: "Refund Processed",
    bg: "!bg-[#f0f4ff]",
    border: "!border-[#b8c8f5]",
    iconColor: "#3a4ec4",
    textColor: "!text-[#1a2e8a]",
    subColor: "!text-[#3050a0]",
  },
};

const REFUND_TYPE_LABEL = { refund: "Refund", return: "Return" };

function RefundBanner({ refund }) {
  if (!refund) return null;
  const cfg = REFUND_STATUS_CONFIG[refund.status] ?? REFUND_STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  const typeLabel = REFUND_TYPE_LABEL[refund.type] ?? refund.type;

  return (
    <div className={`!mx-5 !mb-4 !rounded-xl !border !px-4 !py-3 !flex !items-start !gap-3 ${cfg.bg} ${cfg.border}`}>
      <Icon size={18} color={cfg.iconColor} strokeWidth={2} className="!shrink-0 !mt-[1px]" />
      <div className="!flex-1 !min-w-0">
        <p className={`!text-[0.78rem] !font-bold !m-0 ${cfg.textColor}`}>
          {typeLabel} {cfg.label}
        </p>
        {refund.adminNote ? (
          <p className={`!text-[0.7rem] !mt-1 !m-0 !leading-relaxed ${cfg.subColor}`}>
            {refund.adminNote}
          </p>
        ) : refund.status === "pending" ? (
          <p className={`!text-[0.68rem] !mt-1 !m-0 ${cfg.subColor}`}>
            Our team is reviewing your request and will update you soon.
          </p>
        ) : null}
        {refund.resolvedAt && (
          <p className={`!text-[0.63rem] !mt-1 !m-0 !opacity-70 ${cfg.subColor}`}>
            {fmtDateTime(refund.resolvedAt)}
          </p>
        )}
      </div>
    </div>
  );
}

function DispatchCard({ order, index, total, onRefundClick }) {
  const addr = order.shippingAddress ?? {};
  const addOns = order.addOns ?? [];
  const addOnsCost = addOns.reduce((s, a) => s + (a.unitPrice ?? 0) * (a.quantity ?? 1), 0);
  const prod = order.product ?? {};
  const img = prod.images?.[0] ?? "";

  return (
    <div className="!bg-white !rounded-2xl !shadow-[0_2px_24px_rgba(0,0,0,0.07)] !mb-4 !overflow-hidden">
      {/* Dispatch header */}
      <div className="!px-5 !py-3 !bg-[#f8faf0] !border-b !border-[#e8efcc] !flex !items-center !justify-between">
        <div className="!flex !items-center !gap-2">
          <div className="!w-6 !h-6 !rounded-full !bg-[#92A31F] !flex !items-center !justify-center !shrink-0">
            <span className="!text-[0.6rem] !font-extrabold !text-white">{index + 1}</span>
          </div>
          <span className="!text-[0.72rem] !font-bold !text-[#3d5a00] !uppercase !tracking-[0.06em]">
            Dispatch {index + 1} of {total}
          </span>
        </div>
        <span className={`!text-[0.6rem] !font-bold !rounded-full !px-2.5 !py-[3px] !uppercase !tracking-[0.05em] ${STATUS_CLS[order.status] ?? STATUS_CLS.pending}`}>
          {order.status}
        </span>
      </div>

      {/* Delivery info */}
      <div className="!px-5 !py-4 !border-b !border-[#f0ede9] !flex !flex-col !gap-2.5">
        <div className="!flex !items-start !gap-2.5">
          <MapPin size={14} color="#92A31F" strokeWidth={2} className="!mt-0.5 !shrink-0" />
          <div>
            {addr.name && <p className="!text-[0.85rem] !font-bold !text-[#1a1a1a] !m-0">{addr.name}</p>}
            {addr.phone && <p className="!text-[0.7rem] !text-[#888] !m-0 !mt-0.5">{addr.phone}</p>}
            <p className="!text-[0.72rem] !text-[#888] !m-0 !mt-0.5 !leading-relaxed">
              {[addr.street, addr.city, addr.state, addr.zipCode, addr.country].filter(Boolean).join(", ")}
            </p>
          </div>
        </div>

        {order.slot?.date && (
          <div className="!flex !items-center !gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2" strokeLinecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span className="!text-[0.78rem] !font-semibold !text-[#1a1a1a]">
              {order.slot.date}{order.slot.time ? ` · ${order.slot.time}` : ""}
            </span>
          </div>
        )}

        {order.notes && (
          <div className="!flex !items-start !gap-2 !bg-[#fdf9f0] !rounded-xl !border !border-[#f0e6c0] !px-3 !py-2.5">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#b07800" strokeWidth="2" strokeLinecap="round" className="!mt-0.5 !shrink-0">
              <path d="M20 12v10H4V12" /><path d="M22 7H2v5h20V7z" /><path d="M12 22V7" />
              <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
            </svg>
            <p className="!text-[0.75rem] !text-[#7a5c00] !m-0 !italic !leading-relaxed">&ldquo;{order.notes}&rdquo;</p>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="!px-5 !pt-4 !pb-2">
        <StatusBar status={order.status} />
      </div>

      {/* Product */}
      <div className="!px-5 !py-4 !border-t !border-[#f3f1ee]">
        <div className="!flex !gap-3 !items-start">
          <div className="!w-[52px] !h-[52px] !rounded-xl !bg-[#f7f3ee] !shrink-0 !overflow-hidden !flex !items-center !justify-center">
            {img
              ? <img src={img} alt={prod.name} className="!w-full !h-full !object-contain !p-1.5" draggable={false} />
              : <Package size={18} color="#ccc" strokeWidth={1.5} />
            }
          </div>
          <div className="!flex-1 !min-w-0">
            <p className="!text-[0.85rem] !font-semibold !text-[#1a1a1a]">{prod.name ?? "Product"}</p>
            {order.variantName && <p className="!text-[0.68rem] !text-[#bbb] !mt-0.5">{order.variantName}</p>}
            <p className="!text-[0.72rem] !text-[#aaa] !mt-1">
              Qty {order.quantity} &times; ₹{order.unitPrice}/pc
            </p>
            {order.occasion && (
              <p className="!text-[0.68rem] !text-[#92A31F] !mt-1 !font-semibold">Occasion: {order.occasion}</p>
            )}
          </div>
          <div className="!flex !flex-col !items-end !shrink-0 !gap-1.5">
            <p className="!text-[0.88rem] !font-extrabold !text-[#92A31F] !m-0">
              ₹{((order.unitPrice ?? 0) * (order.quantity ?? 1)).toLocaleString("en-IN")}
            </p>
            {(() => {
              if (order.refund?.status) return null;
              const elig = getRefundEligibility(order);
              if (!elig.canRequest) {
                return elig.message ? (
                  <span className="!text-[0.58rem] !text-[#c43a3a] !text-right !leading-tight !max-w-[90px]">
                    {elig.message}
                  </span>
                ) : null;
              }
              return (
                <button
                  onClick={() => onRefundClick(order)}
                  className="!flex !items-center !gap-1 !text-[0.6rem] !font-bold !text-[#92A31F] !border !border-[#92A31F] !rounded-full !px-2 !py-[2px] !bg-transparent !cursor-pointer hover:!bg-[#f0f7e0] !transition-colors"
                >
                  <RotateCcw size={9} strokeWidth={2.5} />
                  Refund/Return
                </button>
              );
            })()}
          </div>
        </div>

        {addOns.length > 0 && (
          <div className="!mt-3 !ml-[64px] !bg-[#f4f9e5] !rounded-xl !border !border-[#c8d97a] !overflow-hidden">
            <div className="!px-3 !py-2 !border-b !border-[#d8e89a] !flex !items-center !justify-between">
              <span className="!text-[0.6rem] !font-bold !text-[#5a7a00] !uppercase !tracking-[0.08em]">Add-ons</span>
              <span className="!text-[0.7rem] !font-bold !text-[#3d5a00]">+₹{addOnsCost.toLocaleString("en-IN")}</span>
            </div>
            <div className="!px-3 !py-2 !flex !flex-col !gap-2.5">
              {addOns.map((a) => {
                const aName = a.addOn?.name ?? a.name ?? "Add-on";
                const aImg = a.addOn?.image ?? "";
                return (
                  <div key={a._id} className="!flex !items-center !gap-2.5">
                    {aImg ? (
                      <img src={aImg} alt={aName} className="!w-7 !h-7 !rounded-lg !object-cover !shrink-0 !border !border-[#c8d97a]" />
                    ) : (
                      <div className="!w-7 !h-7 !rounded-lg !bg-[#e4f0c0] !shrink-0 !flex !items-center !justify-center !border !border-[#c8d97a]">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#5a7a00" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                      </div>
                    )}
                    <p className="!flex-1 !text-[0.73rem] !font-semibold !text-[#3d5a00] !truncate !m-0">{aName}</p>
                    <span className="!text-[0.75rem] !font-bold !text-[#5a7a00] !shrink-0">
                      +₹{((a.unitPrice ?? 0) * (a.quantity ?? 1)).toLocaleString("en-IN")}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Dispatch subtotal */}
      <div className="!px-5 !py-3 !border-t !border-[#f0ede9] !bg-[#faf9f6] !flex !items-center !justify-between">
        <span className="!text-[0.7rem] !text-[#aaa] !font-medium">Dispatch Total</span>
        <span className="!text-[0.9rem] !font-extrabold !text-[#1a1a1a]">₹{(order.totalAmount ?? 0).toLocaleString("en-IN")}</span>
      </div>

      {/* Refund/return status */}
      {order.refund?.status && (
        <div className="!pt-3">
          <RefundBanner refund={order.refund} />
        </div>
      )}

      {/* Status history */}
      {(order.statusHistory ?? []).length > 0 && (
        <div className="!px-5 !py-4 !border-t !border-[#f0ede9]">
          <div className="!flex !items-center !gap-2 !mb-3">
            <Clock size={13} color="#92A31F" strokeWidth={2} />
            <span className="!text-[0.7rem] !font-bold !text-[#1a1a1a] !uppercase !tracking-[0.05em]">Tracking History</span>
          </div>
          <HistoryTimeline history={order.statusHistory} />
        </div>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  const router = useRouter();
  const { groupId } = router.query;
  const user = useSelector((s) => s.auth.user);
  const [mounted, setMounted] = useState(false);
  const [refundTarget, setRefundTarget] = useState(null);
  const [refundSheetOpen, setRefundSheetOpen] = useState(false);
  const [refundSheetMounted, setRefundSheetMounted] = useState(false);
  const [refundForm, setRefundForm] = useState({ type: 'refund', reason: 'quality_issue', description: '' });
  const [proofImages, setProofImages] = useState([]);
  const [refundError, setRefundError] = useState('');
  const [refundSuccess, setRefundSuccess] = useState(false);
  const [createRefundRequest, { isLoading: isSubmittingRefund }] = useCreateRefundRequestMutation();

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (mounted && !user) router.replace("/auth/login");
  }, [mounted, user, router]);

  useEffect(() => {
    if (refundSheetOpen) {
      setRefundSheetMounted(true);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      const t = setTimeout(() => setRefundSheetMounted(false), 340);
      return () => clearTimeout(t);
    }
    return () => { document.body.style.overflow = ''; };
  }, [refundSheetOpen]);

  function openRefundSheet(order) {
    setRefundTarget(order);
    setRefundForm({ type: 'refund', reason: 'quality_issue', description: '' });
    setProofImages([]);
    setRefundError('');
    setRefundSuccess(false);
    setRefundSheetOpen(true);
  }

  async function handleProofImageSelect(e) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    e.target.value = '';
    const slots = 5 - proofImages.length;
    const toAdd = files.slice(0, slots).map(file => ({
      id: Math.random().toString(36).slice(2),
      preview: URL.createObjectURL(file),
      url: null,
      uploading: true,
      error: null,
      file,
    }));
    setProofImages(prev => [...prev, ...toAdd]);
    for (const img of toAdd) {
      try {
        const fd = new FormData();
        fd.append('file', img.file);
        const res = await fetch(`${API_BASE}/upload`, { method: 'POST', body: fd });
        if (!res.ok) throw new Error('Upload failed');
        const data = await res.json();
        setProofImages(prev => prev.map(p => p.id === img.id ? { ...p, url: data.url, uploading: false } : p));
      } catch {
        setProofImages(prev => prev.map(p => p.id === img.id ? { ...p, uploading: false, error: 'Failed' } : p));
      }
    }
  }

  function removeProofImage(id) {
    setProofImages(prev => prev.filter(p => p.id !== id));
  }

  async function handleRefundSubmit() {
    if (!refundTarget || !user?._id) return;
    if (proofImages.some(p => p.uploading)) {
      setRefundError('Please wait for all images to finish uploading.');
      return;
    }
    setRefundError('');
    try {
      await createRefundRequest({
        orderId: refundTarget._id,
        userId: user._id,
        type: refundForm.type,
        reason: refundForm.reason,
        description: refundForm.description,
        proofImages: proofImages.filter(p => p.url).map(p => p.url),
      }).unwrap();
      setRefundSuccess(true);
      refetchOrders();
      setTimeout(() => setRefundSheetOpen(false), 1800);
    } catch (err) {
      setRefundError(err?.data?.message ?? 'Something went wrong. Please try again.');
    }
  }

  const { data: orders = [], isLoading, refetch: refetchOrders } = useGetGroupOrdersQuery(
    { userId: user?._id, groupId },
    { skip: !user?._id || !groupId }
  );

  if (!mounted || !user) return null;
  if (isLoading) return <LoadingSkeleton />;

  if (orders.length === 0) {
    return (
      <>
        <Navbar />
        <div className="!flex !flex-col !items-center !justify-center !min-h-[60vh] !gap-4">
          <Package size={48} strokeWidth={1} color="#ddd" />
          <p className="!text-[0.9rem] !text-[#ccc] !font-semibold">Order not found.</p>
        </div>
      </>
    );
  }

  const first = orders[0];
  const grandTotal = orders.reduce((s, o) => s + (o.totalAmount ?? 0), 0);
  const itemsSubtotal = orders.reduce((s, o) => s + (o.unitPrice ?? 0) * (o.quantity ?? 1), 0);
  const addOnsSubtotal = orders.reduce(
    (s, o) => s + (o.addOns ?? []).reduce((as, a) => as + (a.unitPrice ?? 0) * (a.quantity ?? 1), 0),
    0
  );

  return (
    <>
      <Head>
        <title>Order #{first._id.slice(-8).toUpperCase()} — PetalPulse</title>
      </Head>

      <div className="!min-h-screen !bg-[#f5f3f0] !font-[Manrope,sans-serif]">
        <Navbar />

        <div className="!max-w-[780px] !mx-auto !px-4 sm:!px-6 !pt-5 sm:!pt-8 !pb-20">

          <button
            onClick={() => router.back()}
            className="!flex !items-center !gap-1.5 !text-[#999] !text-[0.78rem] !font-semibold !mb-5 !bg-transparent !border-none !cursor-pointer !p-0 hover:!text-[#555] !transition-colors"
          >
            <ChevronLeft size={15} strokeWidth={2.5} />
            Back to profile
          </button>

          {/* Order header */}
          <div className="!bg-white !rounded-2xl !shadow-[0_2px_24px_rgba(0,0,0,0.07)] !mb-4 !overflow-hidden">
            <div className="!px-5 !py-4 !flex !items-start !justify-between !gap-3 !flex-wrap">
              <div>
                <p className="!text-[1rem] !font-extrabold !text-[#1a1a1a]">
                  Order #{first._id.slice(-8).toUpperCase()}
                </p>
                <p className="!text-[0.7rem] !text-[#bbb] !mt-0.5">Placed on {fmtDate(first.createdAt)}</p>
                {orders.length > 1 && (
                  <p className="!text-[0.72rem] !text-[#92A31F] !mt-1 !font-semibold">
                    {orders.length} dispatches
                  </p>
                )}
              </div>
              <span className={`!text-[0.6rem] !font-bold !rounded-full !px-2.5 !py-[3px] !uppercase !tracking-[0.05em] ${PAYMENT_CLS[first.paymentStatus] ?? PAYMENT_CLS.pending}`}>
                {first.paymentStatus}
              </span>
            </div>

            {/* Grand total */}
            <div className="!px-5 !py-4 !border-t !border-[#f0ede9] !bg-[#faf9f6] !flex !flex-col !gap-2.5">
              <div className="!flex !items-center !justify-between">
                <span className="!text-[0.72rem] !text-[#aaa] !font-medium">Items</span>
                <span className="!text-[0.82rem] !font-semibold !text-[#555]">₹{itemsSubtotal.toLocaleString("en-IN")}</span>
              </div>
              {addOnsSubtotal > 0 && (
                <div className="!flex !items-center !justify-between">
                  <span className="!text-[0.72rem] !text-[#aaa] !font-medium">Add-ons</span>
                  <span className="!text-[0.82rem] !font-semibold !text-[#5a7a00]">+₹{addOnsSubtotal.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="!flex !items-center !justify-between !pt-2 !border-t !border-[#edeae6]">
                <span className="!text-[0.72rem] !text-[#888] !font-bold !uppercase !tracking-[0.07em]">Grand Total</span>
                <span className="!text-[1.1rem] !font-extrabold !text-[#1a1a1a]">₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* One card per dispatch (as returned by backend) */}
          {orders.map((order, idx) => (
            <DispatchCard
              key={order._id}
              order={order}
              index={idx}
              total={orders.length}
              onRefundClick={openRefundSheet}
            />
          ))}

        </div>
      </div>

      {/* Refund Request Sheet — overlay */}
      {refundSheetMounted && (
        <div
          onClick={() => setRefundSheetOpen(false)}
          style={{ display: "block", position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 499998, opacity: refundSheetOpen ? 1 : 0, pointerEvents: refundSheetOpen ? "auto" : "none", transition: "opacity 0.3s ease" }}
        />
      )}

      {/* Refund Request Sheet — panel */}
      {refundSheetMounted && (
        <div
          onWheel={e => e.stopPropagation()}
          onTouchMove={e => e.stopPropagation()}
          style={{
            position: "fixed", top: 0, right: 0, height: "100dvh",
            width: "min(440px, 100vw)", background: "#fff", zIndex: 499999,
            display: "flex", flexDirection: "column",
            transform: refundSheetOpen ? "translateX(0)" : "translateX(100%)",
            transition: "transform 0.4s cubic-bezier(0.32,0.72,0,1)",
            boxShadow: "-4px 0 40px rgba(0,0,0,0.12)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px", borderBottom: "1px solid #e8e6da", background: "#fff" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <RotateCcw size={16} color="#92A31F" strokeWidth={2} />
              <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "1rem", fontWeight: 700, color: "#1a1a1a" }}>
                Refund / Return Request
              </span>
            </div>
            <button onClick={() => setRefundSheetOpen(false)} style={{ width: 32, height: 32, borderRadius: "50%", border: "none", background: "#f7f6f0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#666" }}>
              <X size={16} strokeWidth={2.2} />
            </button>
          </div>

          {/* Body */}
          <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Order summary */}
            {refundTarget && (
              <div style={{ background: "#f7f6f0", borderRadius: 12, padding: "12px 14px", display: "flex", gap: 10, alignItems: "center" }}>
                {refundTarget.product?.images?.[0] && (
                  <img src={refundTarget.product.images[0]} alt="" style={{ width: 44, height: 44, borderRadius: 8, objectFit: "contain", background: "#fff", flexShrink: 0 }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: 700, color: "#1a1a1a", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {refundTarget.product?.name ?? "Product"}
                  </p>
                  {refundTarget.variantName && (
                    <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.66rem", color: "#bbb", margin: "2px 0 0" }}>{refundTarget.variantName}</p>
                  )}
                  <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.72rem", color: "#888", margin: "2px 0 0" }}>
                    ₹{(refundTarget.totalAmount ?? 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            )}

            {refundSuccess ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: "32px 0" }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#eafaf0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CheckCircle size={26} color="#1a8a3a" strokeWidth={2} />
                </div>
                <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.9rem", fontWeight: 700, color: "#1a1a1a", margin: 0 }}>Request Submitted!</p>
                <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.75rem", color: "#888", margin: 0, textAlign: "center" }}>
                  Our team will review your request and get back to you shortly.
                </p>
              </div>
            ) : (
              <>
                {refundError && (
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8, background: "#fff0f0", border: "1px solid #fcd0d0", borderRadius: 10, padding: "10px 12px" }}>
                    <AlertCircle size={14} color="#c43a3a" strokeWidth={2} style={{ flexShrink: 0, marginTop: 1 }} />
                    <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.74rem", color: "#c43a3a", margin: 0 }}>{refundError}</p>
                  </div>
                )}

                {/* Type */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Request Type *</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {[{ value: 'refund', label: 'Refund', sub: 'Get money back' }, { value: 'return', label: 'Return', sub: 'Send item back' }].map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setRefundForm(f => ({ ...f, type: opt.value }))}
                        style={{ flex: 1, padding: "10px 8px", borderRadius: 10, border: `1.5px solid ${refundForm.type === opt.value ? "#92A31F" : "#e8e6da"}`, background: refundForm.type === opt.value ? "#f0f7e0" : "#f7f6f0", cursor: "pointer", transition: "all 0.15s" }}
                      >
                        <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 700, color: refundForm.type === opt.value ? "#3d5a00" : "#555", margin: 0 }}>{opt.label}</p>
                        <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.62rem", color: "#aaa", margin: "2px 0 0" }}>{opt.sub}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reason */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Reason *</label>
                  <select
                    value={refundForm.reason}
                    onChange={e => setRefundForm(f => ({ ...f, reason: e.target.value }))}
                    style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #e8e6da", borderRadius: 10, padding: "10px 13px", fontSize: "0.82rem", fontFamily: "Manrope, sans-serif", color: "#1a1a1a", background: "#f7f6f0", outline: "none", appearance: "none" }}
                  >
                    {REFUND_REASONS.map(r => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Additional Details <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
                  <textarea
                    value={refundForm.description}
                    onChange={e => setRefundForm(f => ({ ...f, description: e.target.value }))}
                    rows={3}
                    placeholder="Describe the issue in detail…"
                    style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #e8e6da", borderRadius: 10, padding: "10px 13px", fontSize: "0.82rem", fontFamily: "Manrope, sans-serif", color: "#1a1a1a", background: "#f7f6f0", outline: "none", resize: "none" }}
                  />
                </div>

                {/* Proof Images */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Proof Photos <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional, max 5)</span>
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                    {proofImages.map(img => (
                      <div key={img.id} style={{ position: "relative", aspectRatio: "1", borderRadius: 10, overflow: "hidden", background: "#f7f6f0", border: `1.5px solid ${img.error ? "#f5b8b8" : "#e8e6da"}` }}>
                        <img src={img.preview} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        {img.uploading && (
                          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" style={{ animation: "spin 0.8s linear infinite" }}>
                              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                            </svg>
                          </div>
                        )}
                        {img.error && (
                          <div style={{ position: "absolute", inset: 0, background: "rgba(196,58,58,0.65)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <AlertCircle size={14} color="#fff" />
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removeProofImage(img.id)}
                          style={{ position: "absolute", top: 4, right: 4, width: 18, height: 18, borderRadius: "50%", background: "rgba(0,0,0,0.55)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}
                        >
                          <X size={9} color="#fff" strokeWidth={2.5} />
                        </button>
                      </div>
                    ))}
                    {proofImages.length < 5 && (
                      <label style={{ aspectRatio: "1", borderRadius: 10, border: "1.5px dashed #d0cdc8", background: "#faf9f6", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: 4 }}>
                        <input type="file" accept="image/*" multiple onChange={handleProofImageSelect} style={{ display: "none" }} />
                        <ImagePlus size={16} color="#b8a898" strokeWidth={1.8} />
                        <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.55rem", color: "#b8a898", fontWeight: 600 }}>Add Photo</span>
                      </label>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          {!refundSuccess && (
            <div style={{ flexShrink: 0, borderTop: "1px solid #e8e6da", background: "#fff", padding: "14px 16px 28px", display: "flex", gap: 10 }}>
              <button type="button" onClick={() => setRefundSheetOpen(false)} style={{ flex: 1, padding: "13px 0", borderRadius: 10, border: "1.5px solid #e8e6da", background: "none", fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 600, color: "#888", cursor: "pointer" }}>
                Cancel
              </button>
              <button type="button" onClick={handleRefundSubmit} disabled={isSubmittingRefund || proofImages.some(p => p.uploading)} style={{ flex: 2, padding: "13px 0", borderRadius: 10, border: "none", background: (isSubmittingRefund || proofImages.some(p => p.uploading)) ? "#b8c98a" : "#92A31F", color: "#fff", fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: 700, cursor: (isSubmittingRefund || proofImages.some(p => p.uploading)) ? "not-allowed" : "pointer", transition: "background 0.2s" }}>
                {proofImages.some(p => p.uploading) ? "Uploading images…" : isSubmittingRefund ? "Submitting…" : "Submit Request"}
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}

function LoadingSkeleton() {
  return (
    <div className="!min-h-screen !bg-[#f5f3f0] !font-[Manrope,sans-serif]">
      <Navbar />
      <div className="!max-w-[780px] !mx-auto !px-4 sm:!px-6 !pt-8 !pb-20 !flex !flex-col !gap-4">
        <div className="!h-8 !w-28 !rounded-lg !bg-[#f0ede9] !animate-pulse" />
        <div className="!h-[280px] !rounded-2xl !bg-[#f0ede9] !animate-pulse" />
        <div className="!h-[160px] !rounded-2xl !bg-[#f0ede9] !animate-pulse" />
        <div className="!h-[120px] !rounded-2xl !bg-[#f0ede9] !animate-pulse" />
      </div>
    </div>
  );
}
