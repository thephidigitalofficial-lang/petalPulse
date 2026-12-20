import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useMemo, useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { openCart } from "@/store/slices/uiSlice";
import { mapApiProduct } from "@/lib/products";
import { useGetProductByIdQuery, useGetProductsQuery } from "@/store/services/productsApi";
import { useAddCartItemMutation, useAddCartItemAddOnMutation } from "@/store/services/cartApi";
import { useGetWishlistQuery, useToggleWishlistItemMutation } from "@/store/services/wishlistApi";
import { useGetActiveAddOnsQuery, useGetAddOnCategoriesQuery } from "@/store/services/addOnsApi";
import CollectionGrid from "@/components/CollectionGrid";
import CircularSpinner from "@/components/CircularSpinner";
import Navbar from "@/components/Navbar";
import BottomBar from "@/components/BottomBar";
import DatePickerCalendar from "@/components/DatePickerCalendar";
import PinCodeDropdown from "@/components/PinCodeDropdown";

const colorBgMap = {
  Earth: "#ede4d9", Blue: "#e6edf5", Green: "#e4ede5",
  Pink: "#f5e8ea", Creme: "#f5ede2", Grey: "#ebebeb", White: "#f5f5f0",
};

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
      const bookBefore = s.bookBefore ?? 0;
      const deadline = new Date(shiftStart.getTime() - bookBefore * 60_000);
      const available = now <= deadline;
      const reason = available ? '' : bookBefore > 0
        ? `Book ${bookBefore}m before ${fmt12(s.startTime)}`
        : 'Slot has passed';
      return { ...s, available, reason };
    });
}

function HeartIcon({ filled, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "#e8533a" : "none"} stroke={filled ? "#e8533a" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function StarRating({ rating = 4.5 }) {
  return (
    <span className="!inline-flex !gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} width="14" height="14" viewBox="0 0 24 24" fill={n <= Math.round(rating) ? "#F5A623" : "none"} stroke="#F5A623" strokeWidth="1.5">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </span>
  );
}

function AddOnPopup({ addOns, categories, onDone, onSkip, isSaving }) {
  const [qtys, setQtys] = useState(new Map());
  const [activeCategoryId, setActiveCategoryId] = useState("all");

  const filtered = addOns.filter(a => {
    if (activeCategoryId === "all") return true;
    return (a.category?._id ?? a.category)?.toString() === activeCategoryId;
  });

  const getQty = (id) => qtys.get(id) ?? 0;
  const setQty = (id, qty) => setQtys(prev => {
    const next = new Map(prev);
    if (qty <= 0) next.delete(id); else next.set(id, qty);
    return next;
  });

  const totalQty = [...qtys.values()].reduce((s, q) => s + q, 0);

  return (
    <div className="!fixed !inset-0 ![z-index:500000] !flex !items-center !justify-center !p-4">
      {/* Backdrop */}
      <div onClick={onSkip} className="!absolute !inset-0 !bg-black/50" />

      {/* Dialog */}
      <div className="!relative !w-full !max-w-[640px] !bg-white !rounded-2xl ![box-shadow:0_8px_60px_rgba(0,0,0,0.22)] !flex !flex-col !overflow-hidden !max-h-[90dvh]">

        {/* Header */}
        <div className="!flex !items-center !justify-between !pt-[18px] !px-5 !pb-[14px]">
          <p className="![font-family:Manrope,sans-serif] !text-[1.05rem] !font-extrabold !text-[#1a1a1a] !m-0">
            Make It Extra Special !
          </p>
        </div>

        {/* Category tabs */}
        {categories.length > 0 && (
          <div className="!flex !gap-2 !px-4 !pb-3 !overflow-x-auto !min-h-12">
            {[{ _id: "all", name: "All" }].concat(categories).map(cat => {
              const active = activeCategoryId === cat._id;
              return (
                <div
                  key={cat._id}
                  onClick={() => setActiveCategoryId(cat._id)}
                  className={` flex items-center justify-center !py-2 !px-3  !rounded-full !border !text-xs !p-2 !text-center !font-${active ? "700" : "500"} !cursor-pointer !transition-colors`}
                  style={{
                    border: `1.5px solid ${active ? "#92A31F" : "#e0e0e0"}`,
                    background: active ? "#f0f7e0" : "#fff",
                    color: active ? "#3d5a00" : "#666",
                    fontFamily: "Manrope, sans-serif",
                  }}
                >
                  <p>{cat.name}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Divider */}
        <div className="!h-px !bg-[#f0f0f0] !shrink-0" />

        {/* Addon grid — scrollable */}
        <div data-lenis-prevent className="!flex-1 !min-h-0 !overflow-y-auto !p-4 !pb-2 !max-h-!00">
          <div className="!grid !max-lg:grid-cols-2 ![grid-template-columns:repeat(auto-fill,minmax(120px,1fr))] !gap-3">
            {filtered.map(addon => {
              const qty = getQty(addon._id);
              const fakeOrig = Math.round(addon.price * 1.15);
              return (
                <div
                  key={addon._id}
                  className={`!rounded-xl !bg-white !overflow-hidden !flex !flex-col ${qty > 0 ? '!border-2 !border-[#92A31F]' : '!border-[1.5px] !border-[#e8e8e8]'}`}
                >
                  <div className="!w-full !aspect-square  !flex !items-center !justify-center !overflow-hidden">
                    {addon.image
                      ? <img src={addon.image} alt={addon.name} className="!w-full h-full !object-contain" />
                      : <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /></svg>
                    }
                  </div>

                  <div className="!px-[10px] !pt-2 !pb-[10px] !flex-1 !flex !flex-col !gap-0.5">
                    <p className="![font-family:Manrope,sans-serif] !text-[0.75rem] !font-semibold !text-[#1a1a1a] !leading-[1.3] !m-0">
                      {addon.name}
                    </p>
                    <div className="!flex !items-baseline !gap-1 !mt-0.5">
                      <span className="![font-family:Manrope,sans-serif] !text-[0.82rem] !font-extrabold !text-[#1a1a1a]">
                        &#8377;{addon.price.toLocaleString("en-IN")}
                      </span>
                      <span className="![font-family:Manrope,sans-serif] !text-[0.68rem] !text-[#aaa] !line-through">
                        &#8377;{fakeOrig.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="!mt-1.5">
                      {qty === 0 ? (
                        <button
                          onClick={() => setQty(addon._id, 1)}
                          className="!w-full !py-[5px] !px-0 !rounded-md !border-[1.5px] !border-[#92A31F] !bg-white ![font-family:Manrope,sans-serif] !text-[0.75rem] !font-bold !text-[#92A31F] !cursor-pointer !tracking-[0.05em]"
                        >
                          ADD
                        </button>
                      ) : (
                        <div className="!flex !items-center !justify-between !bg-[#92A31F] !rounded-md !overflow-hidden">
                          <button
                            onClick={() => setQty(addon._id, qty - 1)}
                            className="!flex-1 !h-7 !border-0 !bg-transparent !cursor-pointer !text-white !flex !items-center !justify-center !font-bold !text-base"
                          >
                            −
                          </button>
                          <span className="![font-family:Manrope,sans-serif] !text-[0.82rem] !font-bold !text-white !min-w-6 !text-center">
                            {qty}
                          </span>
                          <button
                            onClick={() => setQty(addon._id, qty + 1)}
                            className="!flex-1 !h-7 !border-0 !bg-transparent !cursor-pointer !text-white !flex !items-center !justify-center !font-bold !text-base"
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="!flex !items-center !justify-between !pt-[14px] !px-5 !pb-5 !border-t !border-[#f0f0f0] !gap-3 !shrink-0">
          <button
            onClick={onSkip}
            disabled={isSaving}
            className="![font-family:Manrope,sans-serif] !text-[0.78rem] !font-semibold !text-[#888] !bg-transparent !border-[1.5px] !border-[#e0e0e0] !rounded-lg !py-[10px] !px-[18px] !cursor-pointer !whitespace-nowrap"
          >
            Skip &amp; Continue
          </button>
          <button
            onClick={() => onDone(qtys)}
            disabled={isSaving}
            className={`!flex-1 !py-[11px] !px-5 !rounded-lg !border-0 !bg-[#92A31F] !text-white ![font-family:Manrope,sans-serif] !text-[0.82rem] !font-bold !tracking-[0.04em] ${isSaving ? '!cursor-not-allowed !opacity-70' : '!cursor-pointer'}`}
          >
            {isSaving ? "Adding…" : totalQty > 0
              ? `Add ${totalQty} item${totalQty > 1 ? "s" : ""}`
              : "View Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

const TABS = ["Description", "Product Info", "More Info"];

function ProductInfoTabs({ product, rawProduct }) {
  const [activeTab, setActiveTab] = useState("Description");
  const tags = rawProduct?.tags ?? [];
  const description = rawProduct?.description || product?.collectionInfo || "";

  return (
    <div className="!mb-6">
      {/* Tab bar */}
      <div className="!flex !border-b !border-[#e8e8e8]">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`!px-4 !py-3 !text-[0.78rem] !font-semibold ![font-family:Manrope,sans-serif] !border-0 !bg-transparent !cursor-pointer !transition-all !relative ${activeTab === tab
              ? "!text-[#1a1a1a]"
              : "!text-[#aaa]"
              }`}
          >
            {tab}
            {activeTab === tab && (
              <span className="!absolute !bottom-0 !left-0 !right-0 !h-[2px] !bg-[#1a1a1a] !rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="!pt-4 !text-[0.82rem] ![font-family:Manrope,sans-serif] !text-[#444] !leading-[1.7]">
        {activeTab === "Description" && (
          <div>
            {description ? (
              <p className="!m-0 !mb-3">{description}</p>
            ) : (
              <p className="!m-0 !mb-3 !text-[#aaa]">No description available.</p>
            )}
            {tags.length > 0 && (
              <div>
                <p className="!m-0 !mb-1 !font-semibold !text-[#1a1a1a]">Includes:</p>
                <ul className="!m-0 !p-0 !list-none !flex !flex-col !gap-0.5">
                  {tags.map((tag, i) => (
                    <li key={i} className="!m-0">- {tag}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {activeTab === "Product Info" && (
          <div className="!flex !flex-col !gap-3">
            {[
              { label: "Type", value: product.type || product.collection },
              { label: "Collection", value: product.collection },
              { label: "Freshness", value: "Guaranteed fresh — arranged and dispatched same day" },
              { label: "Vase", value: "Not included" },
              { label: "Care", value: "Trim stems at an angle, change water every 2 days, keep away from direct sunlight" },
            ].map(({ label, value }) => (
              <div key={label} className="!flex !gap-3 !border-b !border-[#f5f5f5] !pb-3 last:!border-0 last:!pb-0">
                <span className="!min-w-[100px] !text-[0.72rem] !font-bold !text-[#888] !uppercase !tracking-[0.06em]">{label}</span>
                <span className="!text-[0.82rem] !text-[#333]">{value}</span>
              </div>
            ))}
          </div>
        )}
        {activeTab === "More Info" && (
          <div className="!flex !flex-col !gap-4">
            <div className="!flex !gap-3 !items-start">
              <svg className="!shrink-0 !mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <div>
                <p className="!m-0 !font-semibold !text-[#1a1a1a] !text-[0.8rem]">100% Fresh Guarantee</p>
                <p className="!m-0 !mt-0.5 !text-[#666]">All our flowers are sourced fresh daily. If you're not satisfied, we'll make it right.</p>
              </div>
            </div>
            <div className="!flex !gap-3 !items-start">
              <svg className="!shrink-0 !mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" rx="1" />
                <path d="M16 8h4l3 5v3h-7V8z" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              <div>
                <p className="!m-0 !font-semibold !text-[#1a1a1a] !text-[0.8rem]">Same-Day Delivery</p>
                <p className="!m-0 !mt-0.5 !text-[#666]">Order before the slot cutoff and we'll deliver your arrangement the same day.</p>
              </div>
            </div>
            <div className="!flex !gap-3 !items-start">
              <svg className="!shrink-0 !mt-0.5" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <div>
                <p className="!m-0 !font-semibold !text-[#1a1a1a] !text-[0.8rem]">Gift-Ready Packaging</p>
                <p className="!m-0 !mt-0.5 !text-[#666]">Every order is beautifully wrapped and ready to gift. Add a personalised message at checkout.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const { data: rawProduct, isLoading } = useGetProductByIdQuery(id, { skip: !id });
  const product = useMemo(() => rawProduct ? mapApiProduct(rawProduct, 0) : null, [rawProduct]);

  const { data: similarResponse } = useGetProductsQuery(
    { page: 1, limit: 20 },
    { skip: !product }
  );
  const similarProducts = useMemo(() => {
    if (!product) return [];
    const all = (similarResponse?.data ?? []).map((p, i) => mapApiProduct(p, i));
    let similar = all.filter((p) => p.collection === product.collection && p._id !== product._id);
    if (similar.length < 3) {
      const colorPad = all.filter(
        (p) => p.color === product.color && p.collection !== product.collection && !similar.find((s) => s._id === p._id)
      );
      similar = [...similar, ...colorPad];
    }
    if (similar.length < 3) {
      const anyPad = all.filter((p) => p._id !== product._id && !similar.find((s) => s._id === p._id));
      similar = [...similar, ...anyPad];
    }
    return similar.slice(0, 9);
  }, [product, similarResponse]);

  const dates = useMemo(() => buildDateStrip(3), []);
  const todayValue = dates[0]?.value ?? "";
  const [selectedDate, setSelectedDate] = useState(todayValue);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [customDate, setCustomDate] = useState(null);
  const [selectedPinCode, setSelectedPinCode] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  useEffect(() => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 0.1 });
    else window.scrollTo(0, 0);
    setSelectedImageIdx(0);
  }, [selectedVariant, router.pathname, id]);

  const maxDate = useMemo(() => {
    const d = new Date(todayValue);
    d.setMonth(d.getMonth() + 3);
    return d.toISOString().split("T")[0];
  }, [todayValue]);

  const todayShifts = useMemo(
    () => computeShifts(product?.shifts ?? [], todayValue, todayValue),
    [product?.shifts, todayValue]
  );
  const todayBlocked = todayShifts.length > 0 && todayShifts.every(s => !s.available);

  useEffect(() => {
    if (todayBlocked && selectedDate === todayValue) {
      setSelectedDate(dates[1]?.value ?? todayValue);
    }
  }, [todayBlocked]);

  const shiftRows = useMemo(
    () => computeShifts(product?.shifts ?? [], selectedDate, todayValue),
    [product?.shifts, selectedDate, todayValue]
  );

  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [addCartItem, { isLoading: isAdding }] = useAddCartItemMutation();
  const [addCartItemAddOn, { isLoading: isSavingAddOns }] = useAddCartItemAddOnMutation();
  const { data: activeAddOns = [] } = useGetActiveAddOnsQuery(undefined, { skip: !user?._id });
  const { data: addOnCategories = [] } = useGetAddOnCategoriesQuery(undefined, { skip: !user?._id });
  const [addonPopup, setAddonPopup] = useState(null);

  const { data: wishlistData } = useGetWishlistQuery(user?._id, { skip: !user?._id });
  const [toggleWishlistItem, { isLoading: isToggling }] = useToggleWishlistItemMutation();

  const hasShifts = shiftRows.length > 0;
  const hasVariants = (product?.variants ?? []).length > 0;
  const canAddToCart = !!(selectedPinCode && selectedDate && (!hasShifts || selectedSlot !== null));

  const handleAddToCart = async () => {
    if (!user) { router.push("/auth/login"); return; }
    if (!product?._id || !canAddToCart) return;
    const result = await addCartItem({
      userId: user._id,
      productId: product._id,
      quantity: 1,
      unitPrice: selectedVariant?.price ?? product.size,
      variantId: selectedVariant?._id,
      variantName: selectedVariant?.name ?? '',
      pincode: selectedPinCode?.pincode ?? '',
      pincodeArea: selectedPinCode?.officename ?? '',
      slot: {
        date: selectedDate,
        shiftName: selectedSlot?.label ?? '',
        startTime: selectedSlot?.startTime ?? '',
        endTime: selectedSlot?.endTime ?? '',
      },
    });
    if (!result.error) {
      if (activeAddOns.length > 0) {
        const cartItems = result.data?.items ?? [];
        const match = cartItems.find(i => {
          const pid = (i.product?._id ?? i.product)?.toString();
          return pid === product._id && (i.pincode ?? '') === (selectedPinCode?.pincode ?? '');
        });
        setAddonPopup({ itemId: match?._id ?? null });
      } else {
        dispatch(openCart());
      }
    }
  };

  const handleAddonDone = async (selectedMap) => {
    if (addonPopup?.itemId && selectedMap.size > 0) {
      for (const [addonId, quantity] of selectedMap) {
        await addCartItemAddOn({ userId: user._id, itemId: addonPopup.itemId, addOnId: addonId, quantity });
      }
    }
    setAddonPopup(null);
    dispatch(openCart());
  };

  const handleAddonSkip = () => {
    setAddonPopup(null);
    dispatch(openCart());
  };

  const isWishlisted = !!wishlistData?.products?.some(
    (p) => (p._id ?? p)?.toString() === product?._id?.toString()
  );

  const handleWishlist = async () => {
    if (!user) { router.push("/auth/login"); return; }
    if (!product?._id) return;
    await toggleWishlistItem({ userId: user._id, productId: product._id });
  };

  if (!id || isLoading) {
    return (
      <>
        <Navbar />
        <div className="!flex !items-center !justify-center !min-h-[80vh]">
          <p className="!text-sm !opacity-40 ![font-family:Manrope,sans-serif]">Loading…</p>
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="!flex !flex-col !items-center !justify-center !min-h-[80vh] !gap-4">
          <p className="!text-base !opacity-50 ![font-family:Manrope,sans-serif]">Product not found.</p>
          <Link href="/" className="!text-sm !underline ![font-family:Manrope,sans-serif]">Back to home</Link>
        </div>
      </>
    );
  }

  const bgColor = colorBgMap[product.color] || "#f5f0eb";
  const baseImages = rawProduct?.images?.length > 0 ? rawProduct.images : [product.src].filter(Boolean);
  const displayImages = selectedVariant?.images?.length > 0 ? selectedVariant.images : baseImages;
  const displayPrice = selectedVariant ? selectedVariant.price : product.size;
  const fakeOriginalPrice = Math.round(displayPrice * 1.12);
  const discount = Math.round(((fakeOriginalPrice - displayPrice) / fakeOriginalPrice) * 100);

  const cartLabel = isAdding
    ? "Adding…"
    : canAddToCart
      ? "Add to Cart"
      : !selectedPinCode
        ? "Select pincode first"
        : !selectedDate
          ? "Select a date"
          : "Select a time slot";

  return (
    <>
      <Head>
        <title>{product.name} — PetalPulse</title>
      </Head>

      {/* Add-on upsell popup */}
      {addonPopup && (
        <AddOnPopup
          addOns={activeAddOns}
          categories={addOnCategories}
          onDone={handleAddonDone}
          onSkip={handleAddonSkip}
          isSaving={isSavingAddOns}
        />
      )}

      {/* Sticky Add to Cart bar — mobile only */}
      <div className="!fixed !bottom-0 !left-0 !right-0 ![z-index:200] md:!hidden !bg-white !border-t !border-[#f0f0f0] !px-4 !pt-3 !pb-[max(12px,env(safe-area-inset-bottom))] !flex !gap-3 !items-center ![box-shadow:0_-4px_20px_rgba(0,0,0,0.08)]">
        <button
          onClick={handleWishlist}
          disabled={isToggling}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`!w-[50px] !h-[50px] !rounded-xl !border !flex !items-center !justify-center !shrink-0 !transition-all ${isWishlisted ? '!border-[#e8533a] !bg-[#fff5f5] !text-[#e8533a]' : '!border-[#e8e8e8] !bg-[#fafafa] !text-[#bbb]'} ${isToggling ? '!cursor-not-allowed' : '!cursor-pointer'}`}
        >
          {isToggling ? <CircularSpinner size={18} color={isWishlisted ? "#e8533a" : "#bbb"} /> : <HeartIcon filled={isWishlisted} />}
        </button>
        <button
          onClick={handleAddToCart}
          disabled={isAdding || !canAddToCart}
          className={`!flex-1 !py-3.5 !px-5 !rounded-xl !border-2 !text-[0.82rem] !font-bold !tracking-[0.06em] !uppercase !text-center !transition-all ![font-family:Manrope,sans-serif] ${canAddToCart
            ? '!border-[#92A31F] !text-white !bg-[#92A31F] !cursor-pointer'
            : '!border-[#e8e8e8] !text-[#bbb] !bg-[#fafafa] !cursor-not-allowed'
            } ${isAdding ? '!opacity-70' : ''}`}
        >
          {cartLabel}
        </button>
      </div>

      <div className="!bg-white !min-h-screen !pb-[80px] md:!pb-0">
        <Navbar />

        {/* Breadcrumb */}
        <div className="!px-4 md:!px-8 !py-3 !border-b !border-[#f0f0f0] !flex !gap-2 !items-center !text-[0.72rem] !text-[#888] ![font-family:Manrope,sans-serif] !overflow-x-auto !whitespace-nowrap">
          <Link href="/" className="!text-[#888] !shrink-0">Home</Link>
          <span className="!shrink-0">/</span>
          <Link href="/" className="!text-[#888] !shrink-0">{product.collection}</Link>
          <span className="!shrink-0">/</span>
          <span className="!text-[#333] !truncate">{product.name}</span>
        </div>

        {/* Two-column hero → single column on mobile */}
        <div className="!flex !flex-col md:!flex-row !items-start !max-w-[1200px] !mx-auto !px-4 md:!px-6 !py-5 md:!py-8 !gap-6 md:!gap-12">

          {/* LEFT — image panel (sticky only on desktop) */}
          <div className="!w-full md:!w-[44%] !shrink-0 md:!sticky md:!top-20 md:!self-start !overflow-hidden">
            {/* Main image */}
            <div
              className="!rounded-2xl !overflow-hidden !aspect-square !flex !items-center !justify-center !p-6 md:!p-10"
              style={{ background: bgColor }}
            >
              <img
                src={displayImages[selectedImageIdx] || product.src}
                alt={product.name}
                className="!w-full !h-full !object-contain !transition-opacity !duration-200"
                draggable={false}
              />
            </div>

            {/* Thumbnail strip */}
            {displayImages.length > 1 && (
              <div className="!flex !gap-2 !mt-3 !overflow-x-auto !pb-1">
                {displayImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImageIdx(i)}
                    className={`!shrink-0 !w-14 !h-14 md:!w-16 md:!h-16 !rounded-xl !overflow-hidden !border-2 !p-1 !transition-all ${selectedImageIdx === i ? '!border-[#92A31F]' : '!border-[#e8e8e8]'}`}
                    style={{ background: selectedImageIdx === i ? '#f0f7e0' : bgColor }}
                  >
                    <img src={img} alt="" className="!w-full !h-full !object-contain" draggable={false} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT — info panel */}
          <div className="!flex-1 !min-w-0 !w-full">

            {/* Collection tag */}
            <p className="!text-[0.65rem] !font-bold !tracking-[0.18em] !uppercase !text-[#92A31F] !mb-2 ![font-family:Manrope,sans-serif]">
              {product.collection}
            </p>

            {/* Product name */}
            <h1 className="!font-normal !leading-[1.15] !text-[#1a1a1a] !mt-2 !mb-3 ![font-family:Burgundia,serif] !text-[clamp(1.6rem,5vw,3.2rem)]">
              {product.name}
            </h1>

            {/* Rating row */}
            <div className="!flex !items-center !gap-2 !mb-3">
              <StarRating rating={4.5} />
              <span className="!text-sm !text-[#555] ![font-family:Manrope,sans-serif]">4.5</span>
              <span className="!text-sm !text-[#aaa] ![font-family:Manrope,sans-serif]">·</span>
            </div>

            {/* Price row */}
            <div className="!flex !items-baseline !gap-2 md:!gap-3 !mb-2 !flex-wrap">
              <span className="!text-[1.5rem] md:!text-[1.75rem] !font-bold !text-[#1a1a1a] ![font-family:Manrope,sans-serif]">₹{displayPrice.toLocaleString("en-IN")}</span>
              <span className="!text-base !text-[#aaa] !line-through ![font-family:Manrope,sans-serif]">₹{fakeOriginalPrice.toLocaleString("en-IN")}</span>
              <span className="!text-[0.78rem] !font-bold !text-[#e8533a] !bg-[#fef0ed] !px-2 !py-0.5 !rounded ![font-family:Manrope,sans-serif]">{discount}% OFF</span>
            </div>

            {/* Free delivery badge */}
            <div className="!inline-flex !items-center !gap-1.5 !bg-[#f0f7e0] !rounded-md !px-3 !py-1 !mb-5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              <span className="!text-[0.72rem] !font-semibold !text-[#5a7a00] !tracking-[0.04em] ![font-family:Manrope,sans-serif]">FREE DELIVERY</span>
            </div>

            {/* Variant selector */}
            {hasVariants && (
              <div className="!mb-5">
                <p className="!text-[0.78rem] !font-bold !text-[#1a1a1a] !mb-3 !tracking-[0.04em] !uppercase ![font-family:Manrope,sans-serif]">
                  SELECT VARIANT
                </p>
                <div className="!flex !flex-wrap !gap-2">
                  {(() => {
                    const active = selectedVariant === null;
                    return (
                      <button
                        onClick={() => setSelectedVariant(null)}
                        className={`!px-3 md:!px-4 !py-2 md:!py-2.5 !rounded-xl !border-2 !flex !flex-col !items-start !gap-0.5 !transition-all ${active ? '!border-[#92A31F] !bg-[#f0f7e0]' : '!border-[#e8e8e8] !bg-[#fafafa]'}`}
                      >
                        <span className={`!text-sm !font-bold ![font-family:Manrope,sans-serif] ${active ? '!text-[#3d5a00]' : '!text-[#333]'}`}>
                          {product.name}
                        </span>
                        <span className={`!text-[0.72rem] ![font-family:Manrope,sans-serif] ${active ? '!text-[#5a7a00]' : '!text-[#888]'}`}>
                          ₹{product.size.toLocaleString("en-IN")}
                        </span>
                      </button>
                    );
                  })()}
                  {product.variants.map((v) => {
                    const active = selectedVariant?._id === v._id;
                    return (
                      <button
                        key={v._id}
                        onClick={() => setSelectedVariant(v)}
                        className={`!px-3 md:!px-4 !py-2 md:!py-2.5 !rounded-xl !border-2 !flex !flex-col !items-start !gap-0.5 !transition-all ${active ? '!border-[#92A31F] !bg-[#f0f7e0]' : '!border-[#e8e8e8] !bg-[#fafafa]'}`}
                      >
                        <span className={`!text-sm !font-bold ![font-family:Manrope,sans-serif] ${active ? '!text-[#3d5a00]' : '!text-[#333]'}`}>
                          {v.name}
                        </span>
                        <span className={`!text-[0.72rem] ![font-family:Manrope,sans-serif] ${active ? '!text-[#5a7a00]' : '!text-[#888]'}`}>
                          ₹{v.price.toLocaleString("en-IN")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="!border-t !border-[#f0f0f0] !mb-5" />

            {/* Pincode selector */}
            <div className="!mb-5">
              <p className="!text-[0.78rem] !font-bold !text-[#1a1a1a] !mb-3 !tracking-[0.04em] ![font-family:Manrope,sans-serif]">
                SELECT DELIVERY PINCODE
                <span className="!ml-1.5 !font-normal !text-[#e8533a] !text-[0.68rem]">* required</span>
              </p>
              <PinCodeDropdown value={selectedPinCode} onChange={setSelectedPinCode} />
              {!selectedPinCode && (
                <p className="!text-[0.68rem] !text-[#aaa] !mt-1.5 ![font-family:Manrope,sans-serif]">
                  Choose your delivery area to check availability and add to cart.
                </p>
              )}
            </div>

            {/* Date picker */}
            <div className="!mb-5">
              <p className="!text-[0.78rem] !font-bold !text-[#1a1a1a] !mb-3 !tracking-[0.04em] ![font-family:Manrope,sans-serif]">
                SELECT DELIVERY DATE
              </p>
              <div className="!flex !gap-2 !items-stretch !flex-wrap">
                {dates.map((d) => {
                  const active = d.value === selectedDate;
                  const disabled = d.value === todayValue && todayBlocked;
                  return (
                    <button
                      key={d.value}
                      onClick={() => { if (!disabled) { setSelectedDate(d.value); setSelectedSlot(null); } }}
                      disabled={disabled}
                      className={`!shrink-0 !min-w-[58px] !px-2 !py-2.5 !rounded-xl !border !flex !flex-col !items-center !gap-0.5 !transition-all ${active ? '!border-gray-200 !bg-[#A7B545]' : '!border-[#e8e8e8] !bg-white'} ${disabled ? '!opacity-40 !cursor-not-allowed' : '!cursor-pointer'}`}
                    >
                      <span className={`!text-[0.62rem] !font-bold !uppercase !tracking-[0.06em] ![font-family:Manrope,sans-serif] ${active ? '!text-white' : '!text-[#888]'}`}>
                        {d.label}
                      </span>
                      <span className={`!text-[0.75rem] !font-semibold ![font-family:Manrope,sans-serif] ${active ? '!text-white' : '!text-[#333]'}`}>
                        {d.sub}
                      </span>
                      {disabled && (
                        <span className="!text-[0.5rem] !text-[#e8533a] !font-bold ![font-family:Manrope,sans-serif]">Full</span>
                      )}
                    </button>
                  );
                })}
                <DatePickerCalendar
                  value={customDate && selectedDate === customDate ? customDate : null}
                  onChange={(iso) => {
                    setCustomDate(iso);
                    setSelectedDate(iso);
                    setSelectedSlot(null);
                  }}
                  minIso={todayBlocked ? (dates[1]?.value ?? todayValue) : todayValue}
                  maxIso={maxDate}
                />
              </div>
            </div>

            {/* Time slot picker */}
            {shiftRows.length > 0 && (
              <div className="!mb-6">
                <p className="!text-[0.78rem] !font-bold !text-[#1a1a1a] !mb-3 !tracking-[0.04em] ![font-family:Manrope,sans-serif]">
                  SELECT TIME SLOT
                </p>
                <div className="!flex !flex-wrap !gap-2">
                  {shiftRows.map((slot) => {
                    const active = slot.label === selectedSlot?.label;
                    const disabled = !slot.available;
                    return (
                      <button
                        key={slot.label}
                        onClick={() => { if (!disabled) setSelectedSlot(active ? null : slot); }}
                        title={disabled ? slot.reason : ''}
                        className={`!px-2.5 !py-3 !rounded-xl !border-2 !flex !flex-col !items-center !gap-1 !transition-all ${active
                          ? '!border-[#92A31F] !bg-[#f0f7e0]'
                          : disabled
                            ? '!border-[#f0f0f0] !bg-[#fafafa] !opacity-50 !cursor-not-allowed'
                            : '!border-[#e8e8e8] !bg-[#fafafa] !cursor-pointer'
                          }`}
                      >
                        <span className={`!text-[0.7rem] !font-bold ![font-family:Manrope,sans-serif] ${active ? '!text-[#3d5a00]' : disabled ? '!text-[#bbb]' : '!text-[#333]'}`}>
                          {slot.label}
                        </span>
                        <span className={`!text-[0.6rem] ![font-family:Manrope,sans-serif] ${active ? '!text-[#5a7a00]' : disabled ? '!text-[#ccc]' : '!text-[#888]'}`}>
                          {fmt12(slot.startTime)} – {fmt12(slot.endTime)}
                        </span>
                        {disabled && slot.reason && (
                          <span className="!text-[0.55rem] !text-[#e8533a] !text-center !leading-tight !mt-0.5 ![font-family:Manrope,sans-serif]">
                            {slot.reason}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add to Cart + Wishlist — desktop only */}
            <div className="!hidden md:!flex !gap-3 !mb-7 !items-center">
              <button
                onClick={handleAddToCart}
                disabled={isAdding || !canAddToCart}
                className={`!flex-1 !py-3.5 !px-5 !rounded-xl !border-2 !text-[0.82rem] !font-bold !tracking-[0.06em] !uppercase !text-center !transition-all ![font-family:Manrope,sans-serif] ${canAddToCart
                  ? '!border-[#92A31F] !text-[#92A31F] !bg-white !cursor-pointer'
                  : '!border-[#e8e8e8] !text-[#bbb] !bg-[#fafafa] !cursor-not-allowed'
                  } ${isAdding ? '!opacity-70' : ''}`}
              >
                {cartLabel}
              </button>
              <button
                onClick={handleWishlist}
                disabled={isToggling}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                className={`!w-[50px] !h-[50px] !rounded-xl !border !flex !items-center !justify-center !shrink-0 !transition-all ${isWishlisted ? '!border-[#e8533a] !bg-[#fff5f5] !text-[#e8533a]' : '!border-[#e8e8e8] !bg-[#fafafa] !text-[#bbb]'} ${isToggling ? '!cursor-not-allowed' : '!cursor-pointer'}`}
              >
                {isToggling ? <CircularSpinner size={18} color={isWishlisted ? "#e8533a" : "#bbb"} /> : <HeartIcon filled={isWishlisted} />}
              </button>
            </div>

            {/* Delivery assurance strip */}
            <div className="!flex !rounded-xl !border !border-[#f0f0f0] !overflow-hidden !mb-6">
              {[
                {
                  svg: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="1" y="3" width="15" height="13" rx="1" />
                      <path d="M16 8h4l3 5v3h-7V8z" />
                      <circle cx="5.5" cy="18.5" r="2.5" />
                      <circle cx="18.5" cy="18.5" r="2.5" />
                    </svg>
                  ),
                  label: "Free Delivery", sub: "On all orders",
                },
                {
                  svg: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0110 0v4" />
                    </svg>
                  ),
                  label: "Secure Payment", sub: "100% protected",
                },
                {
                  svg: (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#92A31F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                      <path d="M12 6v6l4 2" />
                    </svg>
                  ),
                  label: "Fresh Guarantee", sub: "Farm to door",
                },
              ].map((item, i) => (
                <div key={i} className={`!flex-1 !py-3 !px-1.5 md:!px-2.5 !flex !flex-col !items-center !gap-1 !bg-[#fafafa] ${i < 2 ? '!border-r !border-[#f0f0f0]' : ''}`}>
                  {item.svg}
                  <span className="!text-[0.63rem] md:!text-[0.68rem] !font-bold !text-[#333] !text-center ![font-family:Manrope,sans-serif]">{item.label}</span>
                  <span className="!text-[0.57rem] md:!text-[0.6rem] !text-[#888] !text-center ![font-family:Manrope,sans-serif]">{item.sub}</span>
                </div>
              ))}
            </div>

            {/* Info tabs */}
            <ProductInfoTabs product={product} rawProduct={rawProduct} />
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <section className="!bg-[#fff]   !border-t !border-[#f0f0f0]">
            <div className="!max-w-[1200px] !mx-auto !px-4 md:!px-6 !pt-10 md:!pt-12 !pb-6">
              <p className="!text-[0.65rem] !tracking-[0.18em] !uppercase !text-[#92A31F] !mb-2 !font-bold ![font-family:Manrope,sans-serif]">
                {product.collection}
              </p>
              <h2 className="!font-normal !text-[#1a1a1a] !mt-3 !mb-6 md:!my-8 ![font-family:Burgundia,serif] !text-[clamp(1.6rem,5vw,3rem)]">
                You May Also Like
              </h2>
              <CollectionGrid products={similarProducts} onExplore={() => { }} />
            </div>
          </section>
        )}
      </div>

      <BottomBar showOnlyCart cartBottomOffset={isMobile ? 88 : 20} />
    </>
  );
}
