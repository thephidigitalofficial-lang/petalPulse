import { useRef, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import gsap from "gsap";
import { useGetWishlistQuery, useToggleWishlistItemMutation } from "@/store/services/wishlistApi";
import CircularSpinner from "@/components/CircularSpinner";

export default function WishlistSheet({ open, onClose }) {
  const sheetRef = useRef(null);
  const overlayRef = useRef(null);
  const user = useSelector((state) => state.auth.user);

  const { data: wishlist, isLoading } = useGetWishlistQuery(user?._id, {
    skip: !user?._id,
  });
  const [toggleWishlistItem] = useToggleWishlistItemMutation();
  const [removingId, setRemovingId] = useState(null);

  const items = wishlist?.products ?? [];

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
        opacity: 0,
        duration: 0.3,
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

  const handleRemove = async (productId) => {
    if (!user) return;
    setRemovingId(productId);
    await toggleWishlistItem({ userId: user._id, productId });
    setRemovingId(null);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        ref={overlayRef}
        onClick={onClose}
        style={{
          display: "none",
          opacity: 0,
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.45)",
          zIndex: 400000,
        }}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          height: "100dvh",
          width: "min(420px, 100vw)",
          background: "#fff",
          zIndex: 400001,
          display: "flex",
          flexDirection: "column",
          transform: "translateX(100%)",
          boxShadow: "-4px 0 40px rgba(0,0,0,0.12)",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px",
            borderBottom: "1px solid #f0f0f0",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                fontFamily: "Manrope, sans-serif",
                fontSize: "1rem",
                fontWeight: 700,
                color: "#1a1a1a",
                letterSpacing: "0.02em",
              }}
            >
              Wishlist
            </span>
            {items.length > 0 && (
              <span
                style={{
                  background: "#e8533a",
                  color: "#fff",
                  fontFamily: "Manrope, sans-serif",
                  fontSize: "0.65rem",
                  fontWeight: 700,
                  borderRadius: 99,
                  padding: "2px 8px",
                }}
              >
                {items.length}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#666",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch", padding: "16px 24px" }}>
          {!user ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                gap: 12,
                paddingBottom: 80,
              }}
            >
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.88rem", color: "#aaa", textAlign: "center" }}>
                Please log in to view your wishlist
              </p>
            </div>
          ) : isLoading ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", paddingBottom: 80 }}>
              <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.85rem", color: "#bbb" }}>Loading…</p>
            </div>
          ) : items.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: "100%",
                gap: 14,
                paddingBottom: 80,
              }}
            >
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#d8d8d8" strokeWidth="1.2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.9rem", color: "#bbb", textAlign: "center" }}>
                Your wishlist is empty
              </p>
              <button
                onClick={onClose}
                style={{
                  background: "none",
                  border: "1.5px solid #92A31F",
                  color: "#92A31F",
                  fontFamily: "Manrope, sans-serif",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  padding: "10px 22px",
                  borderRadius: 8,
                  cursor: "pointer",
                }}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {items.map((item, idx) => {
                const img = item.images?.[0] ?? "";
                const name = item.name ?? "Product";
                const price = item.basePrice ?? 0;
                const productId = item._id;

                return (
                  <div
                    key={item._id}
                    style={{
                      display: "flex",
                      gap: 14,
                      padding: "16px 0",
                      borderBottom: idx < items.length - 1 ? "1px solid #f5f5f5" : "none",
                      alignItems: "flex-start",
                    }}
                  >
                    {/* Image */}
                    <a
                      href={`/details/${productId}`}
                      onClick={onClose}
                      style={{ textDecoration: "none", flexShrink: 0 }}
                    >
                      <div
                        style={{
                          width: 80,
                          height: 80,
                          borderRadius: 10,
                          background: "#f5f0eb",
                          overflow: "hidden",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {img ? (
                          <img
                            src={img}
                            alt={name}
                            style={{ width: "100%", height: "100%", objectFit: "contain", padding: 8 }}
                            draggable={false}
                          />
                        ) : (
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="1.5">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <path d="M3 9l4-4 4 4 4-4 4 4" />
                          </svg>
                        )}
                      </div>
                    </a>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <a
                        href={`/details/${productId}`}
                        onClick={onClose}
                        style={{ textDecoration: "none" }}
                      >
                        <p
                          style={{
                            fontFamily: "Manrope, sans-serif",
                            fontSize: "0.82rem",
                            fontWeight: 600,
                            color: "#1a1a1a",
                            marginBottom: 4,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {name}
                        </p>
                      </a>
                      <p
                        style={{
                          fontFamily: "Manrope, sans-serif",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                          color: "#1a1a1a",
                          marginBottom: 12,
                        }}
                      >
                        ₹{price.toLocaleString("en-IN")}
                      </p>

                      {/* Actions */}
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <a
                          href={`/details/${productId}`}
                          onClick={onClose}
                          style={{
                            flex: 1,
                            padding: "8px 12px",
                            borderRadius: 8,
                            border: "1.5px solid #92A31F",
                            background: "#fff",
                            color: "#92A31F",
                            fontFamily: "Manrope, sans-serif",
                            fontSize: "0.68rem",
                            fontWeight: 700,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            textDecoration: "none",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 5,
                            transition: "all 0.15s",
                          }}
                        >
                          View Product
                          <svg width="11" height="8" viewBox="0 0 16 10" fill="none">
                            <path d="M1 5h14M11 9l4-4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </a>

                        <button
                          onClick={() => handleRemove(item._id)}
                          disabled={removingId === item._id}
                          aria-label="Remove from wishlist"
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 8,
                            border: "1.5px solid #fde8e4",
                            background: "#fff5f5",
                            cursor: removingId === item._id ? "not-allowed" : "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#e8533a",
                            flexShrink: 0,
                            transition: "all 0.15s",
                          }}
                        >
                          {removingId === item._id ? (
                            <CircularSpinner size={14} color="#e8533a" />
                          ) : (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="#e8533a" stroke="#e8533a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer — shown when items exist */}
        {items.length > 0 && (
          <div
            style={{
              padding: "14px 24px 24px",
              borderTop: "1px solid #f0f0f0",
              flexShrink: 0,
              background: "#fff",
            }}
          >
            <button
              onClick={onClose}
              style={{
                width: "100%",
                padding: "12px 20px",
                borderRadius: 10,
                border: "1.5px solid #e8e8e8",
                background: "none",
                color: "#888",
                fontFamily: "Manrope, sans-serif",
                fontSize: "0.78rem",
                fontWeight: 600,
                letterSpacing: "0.04em",
                cursor: "pointer",
              }}
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
