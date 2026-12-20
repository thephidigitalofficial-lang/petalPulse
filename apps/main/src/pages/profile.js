import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useSelector, useDispatch } from "react-redux";
import Navbar from "@/components/Navbar";
import BottomBar from "@/components/BottomBar";
import { logout, updateUser } from "@/store/slices/authSlice";
import { useUploadAvatarMutation, useUpdateUserMutation, useChangePasswordMutation } from "@/store/services/profileApi";
import { useGetUserOrdersQuery } from "@/store/services/ordersApi";
import { useGetWishlistQuery } from "@/store/services/wishlistApi";
import { useGetCartQuery } from "@/store/services/cartApi";
import {
  useGetAddressesQuery,
  useDeleteAddressMutation,
} from "@/store/services/addressApi";
import {
  useGetRemindersQuery,
  useCreateReminderMutation,
  useUpdateReminderMutation,
  useDeleteReminderMutation,
} from "@/store/services/remindersApi";
import AddressSheet from "@/components/AddressSheet";
import DatePickerCalendar from "@/components/DatePickerCalendar";
import { LogOut, Mail, Phone, Package, Heart, ShoppingBag, ChevronLeft, ChevronRight, MapPin, Plus, Pencil, Trash2, Camera, Lock, Bell, Eye, EyeOff, CheckCircle, Edit2, Calendar, User, Clock, FileText, Sparkles, X } from "lucide-react";

function AvatarSpinner() {
  return (
    <svg width={10} height={10} viewBox="0 0 50 50" style={{ animation: "avatarSpin 0.9s linear infinite" }}>
      <circle cx="25" cy="25" r="20" fill="none" stroke="#92A31F" strokeOpacity="0.25" strokeWidth="7" />
      <circle cx="25" cy="25" r="20" fill="none" stroke="#92A31F" strokeWidth="7" strokeDasharray="60 70" strokeLinecap="round" />
    </svg>
  );
}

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

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  return `${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}, ${h}:${m}`;
}

const TABS = ["Orders", "Wishlist", "Addresses", "Password", "Reminders"];

export default function ProfilePage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [activeTab, setActiveTab] = useState("Orders");
  const [mounted, setMounted] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const [uploadAvatar] = useUploadAvatarMutation();
  const [updateUserApi] = useUpdateUserMutation();

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (mounted && !user) router.replace("/auth/login");
  }, [mounted, user, router]);

  const { data: orders = [], isLoading: ordersLoading } = useGetUserOrdersQuery(user?._id, { skip: !user?._id });
  const { data: wishlist, isLoading: wishlistLoading } = useGetWishlistQuery(user?._id, { skip: !user?._id });
  const { data: cart, isLoading: cartLoading } = useGetCartQuery(user?._id, { skip: !user?._id });
  const { data: addresses = [] } = useGetAddressesQuery(user?._id, { skip: !user?._id });

  const wishlistItems = wishlist?.products ?? [];
  const cartItems = cart?.items ?? [];

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { url } = await uploadAvatar(formData).unwrap();
      const updatedUser = await updateUserApi({ userId: user._id, avatar: url }).unwrap();
      dispatch(updateUser(updatedUser));
    } catch {
      // silent — user stays on page
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    router.push("/auth/login");
  };

  if (!mounted || !user) return null;

  const stats = [
    { label: "Orders", value: orders.length, tab: "Orders" },
    { label: "Wishlist", value: wishlistItems.length, tab: "Wishlist" },
    { label: "Cart", value: cartItems.length, tab: "Cart" },
    { label: "Addresses", value: addresses.length, tab: "Addresses" },
  ];

  return (
    <>
      <Head>
        <title>My Profile — PetalPulse</title>
      </Head>

      <div className="!min-h-screen !bg-[#f5f3f0] !font-[Manrope,sans-serif]">
        <Navbar />

        <div className="!max-w-[1140px] !mx-auto !px-4 sm:!px-6 !pt-5 sm:!pt-8 !pb-20">

          {/* Back */}
          <button
            onClick={() => router.back()}
            className="!flex !items-center !gap-1.5 !text-[#999] !text-[0.78rem] !font-semibold !mb-5 !bg-transparent !border-none !cursor-pointer !p-0 hover:!text-[#555] !transition-colors"
          >
            <ChevronLeft size={15} strokeWidth={2.5} />
            Back
          </button>

          {/* Page layout */}
          <div className="!flex !flex-col lg:!flex-row !gap-5 !items-start">

            {/* ── Sidebar ── */}
            <div className="!w-full lg:!w-[292px] lg:!shrink-0 lg:!sticky lg:!top-6 lg:!self-start">
              <div className="!bg-white !rounded-2xl !overflow-hidden !shadow-[0_2px_24px_rgba(0,0,0,0.07)]">

                {/* Gradient banner */}
                <div className="!h-16 sm:!h-20 !w-full !bg-[var(--cart-strip-color,#D39DAB)]" />

                {/* Avatar */}
                <div className="!flex !justify-center !-mt-8 sm:!-mt-9">
                  <div className="!relative">
                    <div className="!w-16 !h-16 sm:!w-[72px] sm:!h-[72px] !rounded-full !bg-[var(--cart-strip-color,#D39DAB)] !ring-4 !ring-white !shadow-[0_4px_18px_rgba(211,157,171,0.38)] !overflow-hidden !flex !items-center !justify-center !text-white !text-[1.3rem] sm:!text-[1.45rem] !font-extrabold !tracking-[0.04em]">
                      {user.avatar
                        ? <img src={user.avatar} alt={user.name} className="!w-full !h-full !object-cover" draggable={false} />
                        : initials
                      }
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      title="Change photo"
                      className="!absolute !bottom-0 !right-0 !w-6 !h-6 !rounded-full !bg-white !border !border-[#e0ddd8] !shadow-[0_1px_5px_rgba(0,0,0,0.15)] !flex !items-center !justify-center !cursor-pointer !p-0 !transition-colors hover:!bg-[#f5f3f0]"
                      style={{ opacity: isUploading ? 0.6 : 1, color: "var(--cart-strip-color, #D39DAB)" }}
                    >
                      {isUploading
                        ? <AvatarSpinner />
                        : <Camera size={11} color="currentColor" strokeWidth={2.2} />
                      }
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="!hidden"
                      onChange={handleAvatarChange}
                    />
                  </div>
                </div>

                {/* Name + joined */}
                <div className="!text-center !px-5 !mt-2.5 !mb-1">
                  <p className="!text-[1rem] !font-extrabold !text-[#1a1a1a] !leading-tight">{user.name}</p>
                  <p className="!text-[0.68rem] !text-[#bbb] !font-medium !mt-1">
                    Member since {fmtDate(user.createdAt)}
                  </p>
                </div>

                {/* Info chips */}
                <div className="!px-5 !mt-3.5 !flex !flex-col !gap-2">
                  {user.email && (
                    <div className="!flex !items-center !gap-2.5 !px-3 !py-2.5 !bg-[#f7f5f2] !rounded-xl">
                      <Mail size={13} color="#92A31F" strokeWidth={2} className="!shrink-0" />
                      <span className="!text-[0.74rem] !text-[#555] !font-medium !break-all !leading-tight">
                        {user.email}
                      </span>
                    </div>
                  )}
                  {user.phone && (
                    <div className="!flex !items-center !gap-2.5 !px-3 !py-2.5 !bg-[#f7f5f2] !rounded-xl">
                      <Phone size={13} color="#92A31F" strokeWidth={2} className="!shrink-0" />
                      <span className="!text-[0.74rem] !text-[#555] !font-medium">{user.phone}</span>
                    </div>
                  )}
                </div>

                {/* Stats row */}
                <div className="!mx-5 !mt-4 !rounded-xl !overflow-hidden !border !border-[#eeebe6]">
                  <div className="!grid !grid-cols-4 !divide-x !divide-[#eeebe6]">
                    {stats.map((s) => {
                      const active = activeTab === s.tab;
                      return (
                        <button
                          key={s.label}
                          onClick={() => setActiveTab(s.tab)}
                          className={`!flex !flex-col !items-center !py-3 !px-1 !transition-colors !cursor-pointer !border-none ${active
                            ? "!bg-[#f7f9ee]"
                            : "!bg-white hover:!bg-[#f7f5f2]"
                            }`}
                        >
                          <span className={`!text-[1rem] !font-extrabold ${active ? "!text-[#92A31F]" : "!text-[#1a1a1a]"}`}>
                            {s.value}
                          </span>
                          <span className="!text-[0.57rem] !text-[#bbb] !font-semibold !uppercase !tracking-[0.05em] !mt-0.5">
                            {s.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Logout */}
                <div className="!px-5 !pt-4 !pb-5">
                  <button
                    onClick={handleLogout}
                    className="!w-full !py-[10px] !rounded-xl !border !border-[#fcdcd6] !bg-[#fff8f7] !text-[#c43a3a] !text-[0.74rem] !font-bold !tracking-[0.05em] !uppercase !cursor-pointer !flex !items-center !justify-center !gap-2 hover:!bg-[#fff0ed] !transition-colors"
                  >
                    <LogOut size={14} />
                    Log Out
                  </button>
                </div>

              </div>
            </div>

            {/* ── Main panel ── */}
            <div className="!flex-1 !w-full !bg-white !rounded-2xl !shadow-[0_2px_24px_rgba(0,0,0,0.07)]">

              {/* Tab bar */}
              <div className="!flex !rounded-t-2xl !overflow-x-auto !border-b !border-[#f0ede9] !scrollbar-none" style={{ scrollbarWidth: "none" }}>
                {TABS.map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`!shrink-0 !text-center !py-4 !px-4 !bg-transparent !border-0 !border-b-2 !cursor-pointer !text-[0.7rem] !font-bold !tracking-[0.06em] !uppercase !transition-colors !duration-150 ${active
                        ? "!text-[#92A31F] !border-[#92A31F]"
                        : "!text-[#bbb] !border-transparent hover:!text-[#666] hover:!border-[#ccc]"
                        }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              {/* Tab content */}
              <div className="!p-4 sm:!p-6 !min-h-[420px]">
                {activeTab === "Orders" && <OrdersTab orders={orders} isLoading={ordersLoading} />}
                {activeTab === "Wishlist" && <WishlistTab items={wishlistItems} isLoading={wishlistLoading} />}
                {activeTab === "Cart" && <CartTab items={cartItems} isLoading={cartLoading} cart={cart} />}
                {activeTab === "Addresses" && <AddressesTab userId={user._id} />}
                {activeTab === "Password" && <ChangePasswordTab user={user} />}
                {activeTab === "Reminders" && <RemindersTab />}
              </div>

            </div>
          </div>
        </div>
      </div>
      <BottomBar />
    </>
  );
}

/* ─────────────────────── Orders ─────────────────────── */
const ORDERS_PER_PAGE = 5;

function OrdersTab({ orders, isLoading }) {
  const router = useRouter();
  const [page, setPage] = useState(1);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [page]);

  if (isLoading) return <SkeletonList />;
  const paidOrders = orders.filter(o => o.paymentStatus === 'paid');

  if (paidOrders.length === 0)
    return <EmptyState icon={<Package size={42} strokeWidth={1} color="#d8d8d8" />} message="You haven't placed any orders yet." />;

  const grouped = paidOrders.reduce((acc, o) => {
    const key = o.groupId || o._id;
    if (!acc[key]) acc[key] = [];
    acc[key].push(o);
    return acc;
  }, {});

  const groupEntries = Object.entries(grouped);
  const totalPages = Math.ceil(groupEntries.length / ORDERS_PER_PAGE);
  const paginated = groupEntries.slice((page - 1) * ORDERS_PER_PAGE, page * ORDERS_PER_PAGE);

  return (
    <div className="!flex !flex-col !gap-4">
      {paginated.map(([groupId, items]) => {
        const first = items[0];
        const total = items.reduce((s, o) => s + o.totalAmount, 0);
        const sCls = STATUS_CLS[first.status] ?? STATUS_CLS.pending;
        const pCls = PAYMENT_CLS[first.paymentStatus] ?? PAYMENT_CLS.pending;

        return (
          <div
            key={groupId}
            onClick={() => router.push(`/orders/${encodeURIComponent(groupId)}`)}
            className="!border !border-[#edeae6] !rounded-2xl !overflow-hidden !cursor-pointer hover:!shadow-[0_4px_18px_rgba(0,0,0,0.1)] hover:!border-[#d8d4ce] !transition-all !duration-200"
          >
            {/* Order header */}
            <div className="!flex !items-center !justify-between !px-4 !py-3 !bg-[#faf9f6] !border-b !border-[#edeae6] !gap-3 !flex-wrap">
              <div>
                <p className="!text-[0.82rem] !font-bold !text-[#1a1a1a]">
                  #{first._id.slice(-8).toUpperCase()}
                </p>
                <p className="!text-[0.67rem] !text-[#c0bdb8] !mt-0.5">{fmtDate(first.createdAt)}</p>
              </div>
              <div className="!flex !gap-1.5 !items-center !flex-wrap">
                <span className={`!text-[0.6rem] !font-bold !rounded-full !px-2.5 !py-[3px] !uppercase !tracking-[0.05em] ${sCls}`}>
                  {first.status}
                </span>
                <span className={`!text-[0.6rem] !font-bold !rounded-full !px-2.5 !py-[3px] !uppercase !tracking-[0.05em] ${pCls}`}>
                  {first.paymentStatus}
                </span>
                <span className="!text-[0.9rem] !font-extrabold !text-[#1a1a1a]">
                  ₹{total.toLocaleString("en-IN")}
                </span>
                <ChevronRight size={14} color="#ccc" strokeWidth={2.5} />
              </div>
            </div>

            {/* Line items */}
            {items.map((order, idx) => {
              const prod = order.product ?? {};
              const img = prod.images?.[0] ?? "";
              const addOns = order.addOns ?? [];
              return (
                <div
                  key={order._id}
                  className={`!flex !gap-3 !px-4 !py-3.5 !items-start${idx > 0 ? " !border-t !border-[#f3f1ee]" : ""}`}
                >
                  <div className="!w-[52px] !h-[52px] !rounded-xl !bg-[#f5f0eb] !shrink-0 !overflow-hidden !flex !items-center !justify-center">
                    {img
                      ? <img src={img} alt={prod.name} className="!w-full !h-full !object-contain !p-1.5" draggable={false} />
                      : <Package size={18} color="#ccc" strokeWidth={1.5} />
                    }
                  </div>
                  <div className="!flex-1 !min-w-0">
                    <p className="!text-[0.83rem] !font-semibold !text-[#1a1a1a] !truncate">{prod.name ?? "Product"}</p>
                    {order.variantName && (
                      <p className="!text-[0.67rem] !text-[#bbb]">{order.variantName}</p>
                    )}
                    <p className="!text-[0.71rem] !text-[#aaa] !mt-0.5">
                      Qty {order.quantity} · ₹{order.unitPrice}/pc
                    </p>
                    {addOns.length > 0 && (
                      <div className="!mt-1.5 !flex !flex-col !gap-1">
                        {addOns.map((a) => (
                          <span key={a._id} className="!text-[0.65rem] !text-[#5a7a00] !font-medium">
                            + {a.addOn?.name ?? a.name ?? "Add-on"}{a.quantity > 1 ? ` ×${a.quantity}` : ""} · ₹{((a.unitPrice ?? 0) * (a.quantity ?? 1)).toLocaleString("en-IN")}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="!text-[0.88rem] !font-extrabold !text-[#92A31F] !shrink-0">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </p>
                </div>
              );
            })}
          </div>
        );
      })}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="!flex !items-center !justify-between !pt-4 !border-t !border-[#f0ede9] !mt-1">
          <p className="!text-[0.7rem] !text-[#bbb] !font-medium">
            Page {page} of {totalPages}
          </p>
          <div className="!flex !items-center !gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="!w-8 !h-8 !rounded-lg !border !border-[#e8e4df] !bg-white !flex !items-center !justify-center !cursor-pointer !transition-colors hover:!bg-[#f5f3f0] disabled:!opacity-30 disabled:!cursor-not-allowed"
            >
              <ChevronLeft size={14} color="#555" strokeWidth={2.5} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`!w-8 !h-8 !rounded-lg !border !text-[0.72rem] !font-bold !cursor-pointer !transition-colors ${page === p
                    ? "!bg-[#92A31F] !border-[#92A31F] !text-white"
                    : "!border-[#e8e4df] !bg-white !text-[#555] hover:!bg-[#f5f3f0]"
                  }`}
              >
                {p}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="!w-8 !h-8 !rounded-lg !border !border-[#e8e4df] !bg-white !flex !items-center !justify-center !cursor-pointer !transition-colors hover:!bg-[#f5f3f0] disabled:!opacity-30 disabled:!cursor-not-allowed"
            >
              <ChevronRight size={14} color="#555" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

/* ─────────────────────── Wishlist ─────────────────────── */
function WishlistTab({ items, isLoading }) {
  if (isLoading) return <SkeletonGrid />;
  if (items.length === 0)
    return <EmptyState icon={<Heart size={42} strokeWidth={1} color="#d8d8d8" />} message="Your wishlist is empty." />;

  return (
    <div className="!grid !grid-cols-2 sm:!grid-cols-3 lg:!grid-cols-3 xl:!grid-cols-4 !gap-3">
      {items.map((item) => {
        const img = item.images?.[0] ?? "";
        return (
          <a
            key={item._id}
            href={`/details/${item._id}`}
            className="!no-underline !flex !flex-col cursor-pointer !rounded-2xl !border !border-[#edeae6] !bg-white !overflow-hidden hover:!shadow-[0_8px_28px_rgba(0,0,0,0.1)] hover:!-translate-y-1 !transition-all !duration-200"
          >
            <div className="!h-[130px] sm:!h-[150px] !bg-[#f7f3ee] !flex !items-center !justify-center">
              {img
                ? <img src={img} alt={item.name} className="!w-full !h-full !object-contain !p-3" draggable={false} />
                : <Heart size={26} strokeWidth={1.2} color="#ddd" />
              }
            </div>
            <div className="!p-3">
              <p className="!text-[0.75rem] sm:!text-[0.78rem] !font-semibold !text-[#1a1a1a] !truncate">
                {item.name}
              </p>
              <p className="!text-[0.88rem] !font-extrabold !text-[#92A31F] !mt-1">
                ₹{(item.basePrice ?? 0).toLocaleString("en-IN")}
              </p>
            </div>
          </a>
        );
      })}
    </div>
  );
}

/* ─────────────────────── Cart ─────────────────────── */
function CartTab({ items, isLoading, cart }) {
  if (isLoading) return <SkeletonList />;
  if (items.length === 0)
    return <EmptyState icon={<ShoppingBag size={42} strokeWidth={1} color="#d8d8d8" />} message="Your cart is empty." />;

  const total = cart?.totalAmount ?? 0;

  return (
    <div className="!flex !flex-col">
      {items.map((item, idx) => {
        const prod = item.product ?? {};
        const img = prod.images?.[0] ?? "";
        const name = prod.name ?? "Product";
        const price = item.unitPrice ?? prod.basePrice ?? 0;
        return (
          <div
            key={item._id}
            className={`!flex !gap-3.5 !py-4 !items-center${idx < items.length - 1 ? " !border-b !border-[#f3f1ee]" : ""}`}
          >
            <div className="!w-[54px] !h-[54px] sm:!w-[58px] sm:!h-[58px] !rounded-xl !bg-[#f7f3ee] !shrink-0 !overflow-hidden !flex !items-center !justify-center">
              {img
                ? <img src={img} alt={name} className="!w-full !h-full !object-contain !p-2" draggable={false} />
                : <ShoppingBag size={20} strokeWidth={1.2} color="#ddd" />
              }
            </div>
            <div className="!flex-1 !min-w-0">
              <p className="!text-[0.83rem] !font-semibold !text-[#1a1a1a] !truncate">{name}</p>
              {item.variantName && (
                <p className="!text-[0.67rem] !text-[#bbb]">{item.variantName}</p>
              )}
              <p className="!text-[0.71rem] !text-[#aaa] !mt-0.5">
                Qty {item.quantity} · ₹{price}/pc
              </p>
              {(item.addOns ?? []).length > 0 && (
                <div className="!mt-2 !bg-[#f4f9e5] !rounded-lg !px-2.5 !py-2 !border !border-[#d4e88a] !flex !flex-col !gap-1">
                  <p className="!text-[0.58rem] !font-bold !text-[#5a7a00] !uppercase !tracking-[0.08em] !mb-0.5">Add-ons</p>
                  {item.addOns.map((a) => {
                    const aName = a.addOn?.name ?? a.name ?? "Add-on";
                    const aTotal = (a.unitPrice ?? 0) * (a.quantity ?? 1);
                    return (
                      <div key={a._id} className="!flex !items-center !justify-between !gap-2">
                        <span className="!text-[0.68rem] !text-[#3d5a00] !font-medium !truncate">
                          {aName}{(a.quantity ?? 1) > 1 ? ` ×${a.quantity}` : ""}
                        </span>
                        <span className="!text-[0.68rem] !font-bold !text-[#5a7a00] !shrink-0">
                          +₹{aTotal.toLocaleString("en-IN")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <p className="!text-[0.88rem] !font-extrabold !text-[#1a1a1a] !shrink-0 !self-start">
              ₹{(price * item.quantity).toLocaleString("en-IN")}
            </p>
          </div>
        );
      })}

      <div className="!flex !items-center !justify-between !pt-4 !mt-2 !border-t !border-[#edeae6]">
        <span className="!text-[0.72rem] !text-[#bbb] !font-semibold !uppercase !tracking-[0.07em]">Total</span>
        <span className="!text-[1.1rem] !font-extrabold !text-[#1a1a1a]">
          ₹{total.toLocaleString("en-IN")}
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────── Skeletons ─────────────────────── */
function SkeletonList() {
  return (
    <div className="!flex !flex-col !gap-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="!rounded-2xl !h-[76px] !bg-[#f3f1ee] !animate-pulse" />
      ))}
    </div>
  );
}

function SkeletonGrid() {
  return (
    <div className="!grid !grid-cols-2 sm:!grid-cols-3 !gap-3">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="!rounded-2xl !bg-[#f3f1ee] !animate-pulse !aspect-[3/4]" />
      ))}
    </div>
  );
}

/* ─────────────────────── Change Password ─────────────────────── */
const EMPTY_PW = { currentPassword: "", newPassword: "", confirmPassword: "" };

function ChangePasswordTab({ user }) {
  const [form, setForm] = useState(EMPTY_PW);
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [success, setSuccess] = useState(false);
  const [changePassword, { isLoading, error: apiError }] = useChangePasswordMutation();

  const toggle = (f) => setShow((s) => ({ ...s, [f]: !s[f] }));

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    setSuccess(false);
  };

  const validate = () => {
    const e = {};
    if (!form.currentPassword) e.currentPassword = "Current password is required.";
    if (!form.newPassword) e.newPassword = "New password is required.";
    else if (form.newPassword.length < 6) e.newPassword = "Must be at least 6 characters.";
    if (!form.confirmPassword) e.confirmPassword = "Please confirm your new password.";
    else if (form.newPassword !== form.confirmPassword) e.confirmPassword = "Passwords do not match.";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    try {
      await changePassword({ email: user.email, currentPassword: form.currentPassword, newPassword: form.newPassword }).unwrap();
      setSuccess(true);
      setForm(EMPTY_PW);
    } catch { }
  };

  return (
    <div className="!max-w-lg">
      <div className="!flex !items-center !gap-3 !mb-6">
        <div className="!w-9 !h-9 !rounded-full !bg-[#f0f7e0] !flex !items-center !justify-center">
          <Lock size={16} color="#92A31F" strokeWidth={2} />
        </div>
        <div>
          <p className="!text-[0.92rem] !font-bold !text-[#1a1a1a]">Change Password</p>
          <p className="!text-[0.7rem] !text-[#bbb]">Verify your identity then set a new password</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="!flex !flex-col !gap-4">
        <PwField label="Current Password" name="currentPassword" type={show.current ? "text" : "password"} value={form.currentPassword} onChange={handleChange} error={errors.currentPassword} placeholder="Your current password" showToggle onToggle={() => toggle("current")} visible={show.current} />
        <PwField label="New Password" name="newPassword" type={show.next ? "text" : "password"} value={form.newPassword} onChange={handleChange} error={errors.newPassword} placeholder="At least 6 characters" showToggle onToggle={() => toggle("next")} visible={show.next} />
        <PwField label="Confirm New Password" name="confirmPassword" type={show.confirm ? "text" : "password"} value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="Repeat new password" showToggle onToggle={() => toggle("confirm")} visible={show.confirm} />

        {apiError && (
          <p className="!text-[0.75rem] !text-[#c43a3a] !bg-[#fff0f0] !rounded-xl !px-3 !py-2">
            {apiError?.data?.message || "Something went wrong. Please try again."}
          </p>
        )}
        {success && (
          <div className="!flex !items-center !gap-2 !text-[0.75rem] !text-[#1a8a3a] !bg-[#eafaf0] !rounded-xl !px-3 !py-2">
            <CheckCircle size={14} strokeWidth={2} />
            Password changed successfully.
          </div>
        )}

        <div className="!flex !justify-end !pt-1">
          <button
            type="submit"
            disabled={isLoading}
            className="!px-5 !py-[10px] !rounded-xl !border-0 !bg-[#92A31F] !text-white !text-[0.74rem] !font-bold !tracking-[0.05em] !uppercase !cursor-pointer !flex !items-center !gap-2 hover:!bg-[#7a8f10] !transition-colors disabled:!opacity-60"
          >
            {isLoading ? "Updating…" : "Update Password"}
          </button>
        </div>
      </form>
    </div>
  );
}

function PwField({ label, name, type, value, onChange, error, placeholder, showToggle, onToggle, visible }) {
  return (
    <div className="!flex !flex-col !gap-1">
      <label className="!text-[0.75rem] !font-semibold !text-[#555]">{label}</label>
      <div className="!relative">
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`!w-full !rounded-xl !border !px-3 !py-[10px] !text-[0.82rem] !text-[#1a1a1a] placeholder:!text-[#ccc] focus:!outline-none focus:!ring-2 focus:!ring-[#92A31F]/40 focus:!border-[#92A31F] !transition-colors ${showToggle ? "!pr-10" : ""} ${error ? "!border-[#e8533a] !bg-[#fff8f7]" : "!border-[#e8e6da] !bg-[#faf9f6]"}`}
        />
        {showToggle && (
          <button type="button" onClick={onToggle} tabIndex={-1}
            className="!absolute !inset-y-0 !right-3 !flex !items-center !text-[#bbb] hover:!text-[#666] !transition-colors !border-none !bg-transparent !cursor-pointer">
            {visible ? <EyeOff size={15} strokeWidth={2} /> : <Eye size={15} strokeWidth={2} />}
          </button>
        )}
      </div>
      {error && <p className="!text-[0.68rem] !text-[#c43a3a]">{error}</p>}
    </div>
  );
}

/* ─────────────────────── Reminders ─────────────────────── */
const OCCASIONS = ["Birthday", "Anniversary", "Valentine's Day", "Mother's Day", "Father's Day", "Christmas", "New Year", "Other"];
const OCCASION_META = {
  "Birthday": { emoji: "🎂", chip: "!bg-rose-50 !text-rose-600 !border-rose-200", dot: "!bg-rose-400", border: "!border-rose-300" },
  "Anniversary": { emoji: "💍", chip: "!bg-purple-50 !text-purple-600 !border-purple-200", dot: "!bg-purple-400", border: "!border-purple-300" },
  "Valentine's Day": { emoji: "❤️", chip: "!bg-red-50 !text-red-600 !border-red-200", dot: "!bg-red-400", border: "!border-red-300" },
  "Mother's Day": { emoji: "🌸", chip: "!bg-pink-50 !text-pink-600 !border-pink-200", dot: "!bg-pink-400", border: "!border-pink-300" },
  "Father's Day": { emoji: "👔", chip: "!bg-blue-50 !text-blue-600 !border-blue-200", dot: "!bg-blue-400", border: "!border-blue-300" },
  "Christmas": { emoji: "🎄", chip: "!bg-emerald-50 !text-emerald-700 !border-emerald-200", dot: "!bg-emerald-500", border: "!border-emerald-300" },
  "New Year": { emoji: "🎆", chip: "!bg-amber-50 !text-amber-600 !border-amber-200", dot: "!bg-amber-400", border: "!border-amber-300" },
  "Other": { emoji: "⭐", chip: "!bg-gray-100 !text-gray-600 !border-gray-200", dot: "!bg-gray-400", border: "!border-gray-300" },
};
const REMINDER_DAYS = [1, 3, 7, 14, 30];
const EMPTY_REMINDER = { title: "", occasion: "Birthday", recipientName: "", date: "", reminderDaysBefore: 7, note: "", isActive: true };

function toInputDate(iso) {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}
function formatReminderDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function RemindersTab() {
  const { data: items = [], isLoading, error } = useGetRemindersQuery();
  const [createReminder, { isLoading: isCreating }] = useCreateReminderMutation();
  const [updateReminder, { isLoading: isUpdating }] = useUpdateReminderMutation();
  const [deleteReminder] = useDeleteReminderMutation();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMounted, setSheetMounted] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_REMINDER);
  const [formError, setFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const saving = isCreating || isUpdating;

  useEffect(() => {
    if (sheetOpen) {
      setSheetMounted(true);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      const t = setTimeout(() => setSheetMounted(false), 340);
      return () => clearTimeout(t);
    }
    return () => { document.body.style.overflow = ""; };
  }, [sheetOpen]);

  function openCreate() {
    setEditTarget(null);
    setForm(EMPTY_REMINDER);
    setFormError("");
    setSheetOpen(true);
  }

  function openEdit(r) {
    setEditTarget(r);
    setForm({ title: r.title ?? "", occasion: r.occasion ?? "Birthday", recipientName: r.recipientName ?? "", date: toInputDate(r.date), reminderDaysBefore: r.reminderDaysBefore ?? 7, note: r.note ?? "", isActive: r.isActive ?? true });
    setFormError("");
    setSheetOpen(true);
  }

  function closeSheet() { setSheetOpen(false); }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) { setFormError("Title is required."); return; }
    if (!form.date) { setFormError("Date is required."); return; }
    try {
      if (editTarget) {
        await updateReminder({ id: editTarget._id, ...form }).unwrap();
      } else {
        await createReminder(form).unwrap();
      }
      setSheetOpen(false);
    } catch (err) {
      setFormError(err?.data?.message ?? "Something went wrong.");
    }
  }

  async function handleDelete(id) {
    setDeletingId(id);
    setConfirmDeleteId(null);
    try { await deleteReminder(id).unwrap(); } catch { }
    setDeletingId(null);
  }

  const active = items.filter(r => r.isActive);
  const inactive = items.filter(r => !r.isActive);

  return (
    <div>
      {/* Header */}
      <div className="!flex !items-center !justify-between !mb-5">
        <div className="!flex !items-center !gap-2">

          {inactive.length > 0 && (
            <span className="!flex !items-center !gap-1.5 !bg-[#f5f5f5] !border !border-[#e0e0e0] !rounded-full !px-3 !py-1 !text-[0.68rem] !font-semibold !text-[#888]">
              <span className="!w-1.5 !h-1.5 !rounded-full !bg-[#bbb] !inline-block" />
              {inactive.length} paused
            </span>
          )}
        </div>
        <button
          onClick={openCreate}
          className="!flex !items-center !gap-1.5 !px-3.5 !py-2 !rounded-[9px] !border-0 !bg-[#92A31F] !text-white !text-[0.72rem] !font-bold !cursor-pointer hover:!bg-[#7a8f10] !transition-colors"
        >
          <Plus size={12} strokeWidth={2.8} />
          Add Reminder
        </button>
      </div>

      {error && <p className="!text-[0.75rem] !text-[#c43a3a] !bg-[#fff0f0] !rounded-xl !px-3 !py-2 !mb-4">Failed to load reminders.</p>}

      {isLoading && (
        <div className="!grid !grid-cols-1 sm:!grid-cols-2 !gap-4">
          {[1, 2, 3].map(i => <div key={i} className="!h-52 !bg-[#f3f1ee] !rounded-2xl !animate-pulse" />)}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="!flex !flex-col !items-center !justify-center !py-16 !text-center">
          <div className="!w-14 !h-14 !rounded-2xl !bg-[#f0f7e0] !flex !items-center !justify-center !mb-4">
            <Sparkles size={24} color="#92A31F" strokeWidth={1.8} />
          </div>
          <p className="!text-[0.88rem] !font-semibold !text-[#555] !mb-1">No reminders yet</p>
          <p className="!text-[0.74rem] !text-[#bbb] !mb-5 !max-w-xs">Add reminders for birthdays, anniversaries, and special occasions so you never forget.</p>
          <button onClick={openCreate} className="!flex !items-center !gap-1.5 !px-4 !py-2.5 !rounded-[10px] !border-0 !bg-[#92A31F] !text-white !text-[0.74rem] !font-bold !cursor-pointer hover:!bg-[#7a8f10] !transition-colors">
            <Plus size={13} strokeWidth={2.5} /> Create your first reminder
          </button>
        </div>
      )}

      {!isLoading && items.length > 0 && (
        <div className="!grid !grid-cols-1 sm:!grid-cols-2 !gap-4">
          {items.map(r => (
            <ReminderCard
              key={r._id}
              reminder={r}
              onEdit={() => openEdit(r)}
              onDelete={() => setConfirmDeleteId(r._id)}
              deleting={deletingId === r._id}
              isConfirming={confirmDeleteId === r._id}
              onConfirmDelete={() => handleDelete(r._id)}
              onCancelDelete={() => setConfirmDeleteId(null)}
            />
          ))}
        </div>
      )}

      {/* Reminder sheet — overlay */}
      {sheetMounted && (
        <div
          onClick={closeSheet}
          style={{ display: "block", position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 499998, opacity: sheetOpen ? 1 : 0, pointerEvents: sheetOpen ? "auto" : "none", transition: "opacity 0.3s ease" }}
        />
      )}

      {/* Reminder sheet — panel */}
      {sheetMounted && (
        <div
          onWheel={e => e.stopPropagation()}
          onTouchMove={e => e.stopPropagation()}
          style={{
            position: "fixed", top: 0, right: 0, height: "100dvh",
            width: "min(440px, 100vw)", background: "#fff", zIndex: 499999,
            display: "flex", flexDirection: "column",
            transform: sheetOpen ? "translateX(0)" : "translateX(100%)",
            transition: "transform 0.4s cubic-bezier(0.32,0.72,0,1)",
            boxShadow: "-4px 0 40px rgba(0,0,0,0.12)",
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div style={{ flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px", borderBottom: "1px solid #e8e6da", background: "#fff" }}>
            <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "1rem", fontWeight: 700, color: "#1a1a1a" }}>
              {editTarget ? "Edit Reminder" : "New Reminder"}
            </span>
            <button onClick={closeSheet} style={{ width: 32, height: 32, borderRadius: "50%", border: "none", background: "#f7f6f0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#666" }}>
              <X size={16} strokeWidth={2.2} />
            </button>
          </div>

          {/* Scrollable body */}
          <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
            {formError && <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.74rem", color: "#c43a3a", background: "#fff0f0", borderRadius: 10, padding: "8px 12px", margin: 0 }}>{formError}</p>}

            {/* Title */}
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Title *</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Mom's Birthday" style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #e8e6da", borderRadius: 10, padding: "10px 13px", fontSize: "0.82rem", fontFamily: "Manrope, sans-serif", color: "#1a1a1a", background: "#f7f6f0", outline: "none" }} />
            </div>

            {/* Occasion */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Occasion *</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {OCCASIONS.map(occ => {
                  const meta = OCCASION_META[occ];
                  const sel = form.occasion === occ;
                  return (
                    <button key={occ} type="button" onClick={() => setForm(f => ({ ...f, occasion: occ }))}
                      style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", borderRadius: 99, fontSize: "0.68rem", fontFamily: "Manrope, sans-serif", fontWeight: 600, border: `1.5px solid ${sel ? "transparent" : "#e8e6da"}`, background: sel ? "#f0f7e0" : "#f7f6f0", color: sel ? "#3d5a00" : "#888", cursor: "pointer", transition: "all 0.15s" }}>
                      <span>{meta.emoji}</span>{occ}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recipient + Date */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Recipient</label>
                <input name="recipientName" value={form.recipientName} onChange={handleChange} placeholder="e.g. Mom" style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #e8e6da", borderRadius: 10, padding: "10px 13px", fontSize: "0.82rem", fontFamily: "Manrope, sans-serif", color: "#1a1a1a", background: "#f7f6f0", outline: "none" }} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Date *</label>
                <DatePickerCalendar
                  value={form.date}
                  onChange={(iso) => { setForm(f => ({ ...f, date: iso })); setFormError(""); }}
                  popoverFixed
                  fullWidth
                />
              </div>
            </div>

            {/* Remind days before */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Remind me</label>
              <div style={{ display: "flex", gap: 8 }}>
                {REMINDER_DAYS.map(d => (
                  <button key={d} type="button" onClick={() => setForm(f => ({ ...f, reminderDaysBefore: d }))}
                    style={{ flex: 1, padding: "8px 4px", borderRadius: 10, border: `1.5px solid ${form.reminderDaysBefore === d ? "#92A31F" : "#e8e6da"}`, background: form.reminderDaysBefore === d ? "#92A31F" : "#f7f6f0", color: form.reminderDaysBefore === d ? "#fff" : "#666", fontFamily: "Manrope, sans-serif", fontSize: "0.65rem", fontWeight: 700, cursor: "pointer", transition: "all 0.15s" }}>
                    {d === 1 ? "1 day" : `${d} days`}
                    <span style={{ display: "block", fontSize: "0.55rem", fontWeight: 400, opacity: 0.75 }}>before</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Note */}
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.6rem", fontWeight: 700, color: "#888", letterSpacing: "0.08em", textTransform: "uppercase" }}>Note <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
              <textarea name="note" value={form.note} onChange={handleChange} rows={3} placeholder="Add a personal note or gift idea…" style={{ width: "100%", boxSizing: "border-box", border: "1.5px solid #e8e6da", borderRadius: 10, padding: "10px 13px", fontSize: "0.82rem", fontFamily: "Manrope, sans-serif", color: "#1a1a1a", background: "#f7f6f0", outline: "none", resize: "none" }} />
            </div>

            {/* Active toggle */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}>
              <div style={{ position: "relative", width: 40, height: 22, borderRadius: 999, background: form.isActive ? "#92A31F" : "#ddd", transition: "background 0.2s", flexShrink: 0 }}>
                <span style={{ position: "absolute", top: 3, left: form.isActive ? 21 : 3, width: 16, height: 16, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.18)", transition: "left 0.2s" }} />
              </div>
              <span style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 600, color: "#555" }}>Active reminder</span>
            </div>
          </div>

          {/* Footer */}
          <div style={{ flexShrink: 0, borderTop: "1px solid #e8e6da", background: "#fff", padding: "14px 16px 28px", display: "flex", gap: 10 }}>
            <button type="button" onClick={closeSheet} style={{ flex: 1, padding: "13px 0", borderRadius: 10, border: "1.5px solid #e8e6da", background: "none", fontFamily: "Manrope, sans-serif", fontSize: "0.78rem", fontWeight: 600, color: "#888", cursor: "pointer" }}>
              Cancel
            </button>
            <button type="button" onClick={handleSubmit} disabled={saving} style={{ flex: 2, padding: "13px 0", borderRadius: 10, border: "none", background: saving ? "#b8c98a" : "#92A31F", color: "#fff", fontFamily: "Manrope, sans-serif", fontSize: "0.82rem", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", transition: "background 0.2s" }}>
              {saving ? "Saving…" : editTarget ? "Save Changes" : "Create Reminder"}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

function ReminderCard({ reminder, onEdit, onDelete, deleting, isConfirming, onConfirmDelete, onCancelDelete }) {
  const meta = OCCASION_META[reminder.occasion] ?? OCCASION_META["Other"];
  return (
    <div className="!bg-white !border !border-[#ece9dc] !rounded-2xl !overflow-hidden !shadow-[0_1px_6px_rgba(0,0,0,0.06)]">
      {/* Label bar */}
      <div className="!bg-[#f5f3e7] !border-b !border-[#ede9dc] !px-3 !py-2 !flex !items-center !justify-between !gap-2">
        <div className="!flex !items-center !gap-1.5 !min-w-0">
          <span className="!text-[0.88rem] !leading-none">{meta.emoji}</span>
          <span className="!text-[0.7rem] !font-bold !text-[#3d4a1a] !truncate">{reminder.occasion}</span>
          <span className={`!text-[0.52rem] !font-extrabold !uppercase !tracking-[0.05em] !rounded-full !px-2 !py-[2px] !shrink-0 ${reminder.isActive ? "!bg-[#92A31F] !text-white" : "!bg-[#ddd] !text-[#888]"}`}>
            {reminder.isActive ? "Active" : "Paused"}
          </span>
        </div>

        {isConfirming ? (
          <div className="!flex !items-center !gap-1.5 !shrink-0">
            <span className="!text-[0.65rem] !font-semibold !text-[#666]">Delete?</span>
            <button onClick={onConfirmDelete} className="!px-2.5 !py-1 !rounded-xl !border-0 !bg-[#e8533a] !text-white !text-[0.65rem] !font-bold !cursor-pointer">Yes</button>
            <button onClick={onCancelDelete} className="!px-2.5 !py-1 !rounded-xl !border !border-[#ddd] !bg-white !text-[#555] !text-[0.65rem] !font-semibold !cursor-pointer">No</button>
          </div>
        ) : (
          <div className="!flex !items-center !gap-1.5 !shrink-0">
            <button onClick={onEdit} className="!w-8 !h-8 !rounded-xl !border-0 !bg-white !flex !items-center !justify-center !cursor-pointer !shadow-[0_1px_3px_rgba(0,0,0,0.1)] hover:!bg-[#f0ede6] !transition-colors" title="Edit">
              <Pencil size={13} strokeWidth={2.2} color="#555" />
            </button>
            <button onClick={onDelete} disabled={deleting} className="!w-8 !h-8 !rounded-xl !border-0 !bg-white !flex !items-center !justify-center !cursor-pointer !shadow-[0_1px_3px_rgba(0,0,0,0.1)] hover:!bg-[#fff0ee] !transition-colors" title="Delete" style={{ opacity: deleting ? 0.5 : 1 }}>
              {deleting ? <AddrSpinner size={12} color="#e8533a" /> : <Trash2 size={13} strokeWidth={2.2} color="#e8533a" />}
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="!px-4 !py-3.5 !flex !flex-col !gap-2">
        <p className="!text-[0.88rem] !font-bold !text-[#1a1a1a]">{reminder.title}</p>
        {reminder.recipientName && (
          <div className="!flex !items-center !gap-2 !text-[0.73rem] !text-[#444] !font-medium">
            <User size={12} strokeWidth={1.8} color="#888" className="!shrink-0" />
            {reminder.recipientName}
          </div>
        )}
        <div className="!flex !items-center !gap-2 !text-[0.73rem] !text-[#444] !font-medium">
          <Calendar size={12} strokeWidth={1.8} color="#888" className="!shrink-0" />
          {formatReminderDate(reminder.date)}
        </div>
        <div className="!flex !items-center !gap-2 !text-[0.73rem] !text-[#444] !font-medium">
          <Clock size={12} strokeWidth={1.8} color="#888" className="!shrink-0" />
          Remind {reminder.reminderDaysBefore === 1 ? "1 day" : `${reminder.reminderDaysBefore} days`} before
        </div>
        {reminder.note && (
          <div className="!flex !items-start !gap-2 !bg-[#f7f5f2] !rounded-xl !px-3 !py-2">
            <FileText size={11} strokeWidth={1.8} color="#888" className="!shrink-0 !mt-0.5" />
            <p className="!text-[0.7rem] !text-[#555] !italic !line-clamp-2">{reminder.note}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────── Empty state ─────────────────────── */
function EmptyState({ icon, message }) {
  return (
    <div className="!flex !flex-col !items-center !justify-center !min-h-[300px] !gap-4">
      {icon}
      <p className="!text-[0.86rem] !text-[#ccc] !text-center !font-semibold">{message}</p>
    </div>
  );
}

/* ─────────────────────── Addresses ─────────────────────── */
function AddrSpinner({ size = 14, color = "#92A31F" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 50 50" style={{ animation: "addrTabSpin 0.9s linear infinite", flexShrink: 0 }}>
      <circle cx="25" cy="25" r="20" fill="none" stroke={color} strokeOpacity="0.2" strokeWidth="6" />
      <circle cx="25" cy="25" r="20" fill="none" stroke={color} strokeWidth="6" strokeDasharray="60 70" strokeLinecap="round" />
    </svg>
  );
}

function AddressesTab({ userId }) {
  const { data: addresses = [], isLoading } = useGetAddressesQuery(userId, { skip: !userId });
  const [deleteAddress] = useDeleteAddressMutation();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetEditAddr, setSheetEditAddr] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (addrId) => {
    setDeletingId(addrId);
    setConfirmDeleteId(null);
    try { await deleteAddress({ userId, addressId: addrId }).unwrap(); } catch { }
    setDeletingId(null);
  };

  if (isLoading) return <SkeletonList />;

  return (
    <div>
      <div className="!flex !items-center !justify-between !mb-4">
        <p className="!text-[0.72rem] !font-bold !text-[#bbb] !uppercase !tracking-[0.07em]">
          {addresses.length} {addresses.length === 1 ? "address" : "addresses"} saved
        </p>
        <button
          onClick={() => { setSheetEditAddr(null); setSheetOpen(true); }}
          className="!flex !items-center !gap-1.5 !px-3.5 !py-2 !rounded-[9px] !border-0 !bg-[#92A31F] !text-white !text-[0.72rem] !font-bold !cursor-pointer"
        >
          <Plus size={12} strokeWidth={2.8} />
          Add Address
        </button>
      </div>

      {addresses.length === 0 ? (
        <EmptyState icon={<MapPin size={42} strokeWidth={1} color="#d8d8d8" />} message="No saved addresses yet." />
      ) : (
        <div className="!grid !grid-cols-1 sm:!grid-cols-2 !gap-3">
          {addresses.map((addr) => {
            const isConfirming = confirmDeleteId === addr._id;
            const isDeleting = deletingId === addr._id;
            return (
              <div key={addr._id} className="!bg-white !border !border-[#ece9dc] !rounded-2xl !overflow-hidden !shadow-[0_1px_6px_rgba(0,0,0,0.06)]">
                {/* Label bar */}
                <div className="!bg-[#f5f3e7] !border-b !border-[#ede9dc] !px-3 !py-2 !flex !items-center !justify-between !gap-2">
                  <div className="!flex !items-center !gap-1.5 !min-w-0">
                    <MapPin size={12} strokeWidth={2.2} color="#6b7c2f" className="!shrink-0" />
                    <span className="!text-[0.7rem] !font-bold !text-[#3d4a1a] !truncate">{addr.label || "Home"}</span>
                    {addr.isDefault && (
                      <span className="!text-[0.52rem] !font-extrabold !uppercase !tracking-[0.05em] !bg-[#92A31F] !text-white !rounded-full !px-2 !py-[2px] !shrink-0">
                        Default
                      </span>
                    )}
                  </div>

                  {isConfirming ? (
                    /* Inline delete confirmation */
                    <div className="!flex !items-center !gap-1.5 !shrink-0">
                      <span className="!text-[0.65rem] !font-semibold !text-[#666]">Delete?</span>
                      <button
                        onClick={() => handleDelete(addr._id)}
                        className="!px-2.5 !py-1 !rounded-xl !border-0 !bg-[#e8533a] !text-white !text-[0.65rem] !font-bold !cursor-pointer"
                      >
                        Yes
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="!px-2.5 !py-1 !rounded-xl !border !border-[#ddd] !bg-white !text-[#555] !text-[0.65rem] !font-semibold !cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <div className="!flex !items-center !gap-1.5 !shrink-0">
                      <button
                        onClick={() => { setSheetEditAddr(addr); setSheetOpen(true); }}
                        className="!w-8 !h-8 !rounded-xl !border-0 !bg-white !flex !items-center !justify-center !cursor-pointer !shadow-[0_1px_3px_rgba(0,0,0,0.1)] hover:!bg-[#f0ede6] !transition-colors"
                        title="Edit"
                      >
                        <Pencil size={13} strokeWidth={2.2} color="#555" />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(addr._id)}
                        disabled={isDeleting}
                        className="!w-8 !h-8 !rounded-xl !border-0 !bg-white !flex !items-center !justify-center !cursor-pointer !shadow-[0_1px_3px_rgba(0,0,0,0.1)] hover:!bg-[#fff0ee] !transition-colors"
                        title="Delete"
                        style={{ opacity: isDeleting ? 0.5 : 1 }}
                      >
                        {isDeleting
                          ? <AddrSpinner size={12} color="#e8533a" />
                          : <Trash2 size={13} strokeWidth={2.2} color="#e8533a" />
                        }
                      </button>
                    </div>
                  )}
                </div>

                <div className="!px-4 !py-3.5">
                  <p className="!text-[0.88rem] !font-bold !text-[#1a1a1a] !mb-0.5">{addr.name}</p>
                  <p className="!text-[0.72rem] !text-[#888] !mb-2">{addr.phone}</p>
                  <p className="!text-[0.73rem] !text-[#666] !leading-[1.55]">
                    {addr.street}<br />{addr.city}, {addr.state} — {addr.zipCode}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AddressSheet
        isOpen={sheetOpen}
        onClose={() => { setSheetOpen(false); setSheetEditAddr(null); }}
        editAddr={sheetEditAddr}
        defaultView="form"
      />
      <style>{`@keyframes addrTabSpin { to { transform: rotate(360deg); } } @keyframes avatarSpin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
