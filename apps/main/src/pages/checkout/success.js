import Head from "next/head";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { useSelector, useDispatch } from "react-redux";
import gsap from "gsap";
import { cartApi } from "@/store/services/cartApi";

export default function CheckoutSuccess() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const isHydrated = useSelector((state) => state.auth.isHydrated);
  const circleRef = useRef(null);
  const checkRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    if (!isHydrated) return;
    if (!user) { router.replace("/auth/login"); return; }
    dispatch(cartApi.util.invalidateTags(['Cart']));
    // Entrance animation
    const tl = gsap.timeline();
    tl.fromTo(circleRef.current, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.7)" })
      .fromTo(checkRef.current, { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, "-=0.1")
      .fromTo(contentRef.current, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" }, "-=0.1");
  }, [user, isHydrated]);

  return (
    <>
      <Head><title>Order Placed — PetalPulse</title></Head>
      <div style={{ minHeight: "100vh", background: "#f7f6f3", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", fontFamily: "Manrope, sans-serif" }}>

        {/* Check circle */}
        <div ref={circleRef} style={{ width: 96, height: 96, borderRadius: "50%", background: "#f0f7e0", border: "3px solid #92A31F", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 28 }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
            <polyline
              ref={checkRef}
              points="20 6 9 17 4 12"
              stroke="#92A31F"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ strokeDasharray: 40, strokeDashoffset: 40 }}
            />
          </svg>
        </div>

        <div ref={contentRef} style={{ textAlign: "center", maxWidth: 420 }}>
          <h1 style={{ fontSize: "1.6rem", fontWeight: 900, color: "#1a1a1a", margin: "0 0 12px", letterSpacing: "-0.02em" }}>
            Order Placed!
          </h1>
          <p style={{ fontSize: "0.9rem", color: "#666", lineHeight: 1.6, margin: "0 0 36px" }}>
            Your order has been placed successfully. We'll send you a confirmation and deliver to each address on your chosen date.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Link href="/" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px 28px", borderRadius: 12, background: "#92A31F", color: "#fff", textDecoration: "none", fontWeight: 800, fontSize: "0.85rem", letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Continue Shopping
              <svg width="13" height="9" viewBox="0 0 16 10" fill="none">
                <path d="M1 5h14M11 9l4-4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
