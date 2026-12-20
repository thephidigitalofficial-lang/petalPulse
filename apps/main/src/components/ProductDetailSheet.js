import { useRef, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import gsap from "gsap";
import { motion, useAnimation } from "framer-motion";
import useIsMobile from "@/hooks/useIsMobile";
import { useGetWishlistQuery, useToggleWishlistItemMutation } from "@/store/services/wishlistApi";
import CircularSpinner from "@/components/CircularSpinner";

function HeartIcon({ filled, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "#e8533a" : "none"} stroke={filled ? "#e8533a" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

const customEase = (t) => gsap.parseEase("expo.inOut")(Math.max(0, t + 0.1) / 1.1);
const LERP = 0.1;
const WHEEL_MULT = 0.7;
const SNAP_DELAY = 300; // ms after wheel stops to snap to nearest item

export default function ProductDetailSheet({
  products: allProducts,
  product, sourceRect, onClose }) {
  const wrapperRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const carouselRef = useRef(null);
  const trackRef = useRef(null);
  const markeeRef = useRef(null);
  const indicatorRef = useRef(null);
  const titleRef = useRef(null);
  const ctxInfoRef = useRef(null);
  const ctasRef = useRef(null);
  const flyRef = useRef(null);
  const openedRef = useRef(false);
  const pendingRef = useRef(false);

  // Lerp scroll state (avoids React re-renders in RAF loop)
  const lerpRef = useRef({ current: 0, target: 0, rafId: null });
  const activeIdxRef = useRef(0);
  const collLenRef = useRef(0);
  const snapTimerRef = useRef(null);
  const slideHeightRef = useRef(typeof window !== "undefined" ? window.innerHeight : 800);

  const [activeIdx, setActiveIdx] = useState(0);
  const [collection, setCollection] = useState([]);
  const [current, setCurrent] = useState(null);
  const titleControls = useAnimation();
  const isMobile = useIsMobile();

  const router = useRouter();
  const user = useSelector((state) => state.auth.user);
  const { data: wishlistData } = useGetWishlistQuery(user?._id, { skip: !user?._id });
  const [toggleWishlistItem, { isLoading: isToggling }] = useToggleWishlistItemMutation();

  const killFly = () => {
    if (flyRef.current) { flyRef.current.remove(); flyRef.current = null; }
  };

  const thumbPx = () =>
    parseFloat(getComputedStyle(document.documentElement).fontSize) * 7;

  const moveIndicator = (idx) => {
    if (!indicatorRef.current) return;
    gsap.to(indicatorRef.current, {
      y: idx * (thumbPx() + 12),
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const computeSlideHeight = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const h = carousel.offsetHeight;
    slideHeightRef.current = h;
    carousel.querySelectorAll(".focus-carousel-item").forEach((el) => {
      el.style.height = h + "px";
    });
  };

  // ── Lerp scroll loop ──────────────────────────────────────────
  const startScrollLoop = () => {
    const l = lerpRef.current;
    cancelAnimationFrame(l.rafId);
    const tick = () => {
      const diff = l.target - l.current;
      if (Math.abs(diff) > 0.05 && trackRef.current) {
        l.current += diff * LERP;
        gsap.set(trackRef.current, { y: -l.current });
        const idx = Math.max(
          0,
          Math.min(Math.round(l.current / slideHeightRef.current), collLenRef.current - 1)
        );
        if (idx !== activeIdxRef.current) {
          activeIdxRef.current = idx;
          setActiveIdx(idx);
          moveIndicator(idx);
        }
      }
      l.rafId = requestAnimationFrame(tick);
    };
    l.rafId = requestAnimationFrame(tick);
  };

  const stopScrollLoop = () => cancelAnimationFrame(lerpRef.current.rafId);

  // ── Effect 1: load data when product changes ─────────────────
  useEffect(() => {
    if (!product) return;

    const list = (product?.images ?? []).map((src) => ({
      name: product.name,
      src,
      _id: product._id,
    }));

    collLenRef.current = list.length;
    activeIdxRef.current = 0;
    lerpRef.current.current = 0;
    lerpRef.current.target = 0;

    setCollection(list);
    setActiveIdx(0);
    setCurrent(product);
    openedRef.current = false;
    pendingRef.current = true;
  }, [product?.name]);

  // ── Effect 2: open animation (fires after collection renders) ─
  useEffect(() => {
    if (!pendingRef.current || !collection.length || !product || !panelRef.current) return;
    if (openedRef.current) return;
    openedRef.current = true;
    pendingRef.current = false;

    const panel = panelRef.current;
    const closeBtn = closeBtnRef.current;
    const wrapper = wrapperRef.current;

    // Set panel to final position instantly so we can measure
    gsap.set(panel, { x: "0%" });
    gsap.set(closeBtn, { opacity: 1, pointerEvents: "auto" });
    if (ctasRef.current) gsap.set(ctasRef.current, { opacity: 1, pointerEvents: "auto" });
    gsap.set(wrapper, { pointerEvents: "auto" });
    computeSlideHeight();

    // Apply initial track position for clicked item
    const startY = activeIdxRef.current * slideHeightRef.current;
    if (trackRef.current) gsap.set(trackRef.current, { y: -startY });
    if (activeIdxRef.current > 0) {
      gsap.set(indicatorRef.current, { y: activeIdxRef.current * (thumbPx() + 12) });
    }

    startScrollLoop();

    // Compute fly destination from clicked item's container
    let destRect = null;
    const allItems = carouselRef.current?.querySelectorAll(".focus-carousel-item");
    const container = allItems?.[activeIdxRef.current] ?? allItems?.[0];
    if (container && sourceRect) {
      const cr = container.getBoundingClientRect();
      const PADT = window.innerHeight * 0.08;
      const PADB = window.innerHeight * 0.12;
      const PADX = window.innerWidth * 0.02;
      const w = Math.min(window.innerWidth * 0.4, cr.width - PADX * 2);
      const h = Math.min(w, cr.height - PADT - PADB);
      destRect = {
        left: cr.left + PADX + (cr.width - PADX * 2 - w) / 2,
        top: cr.top + PADT + (cr.height - PADT - PADB - h) / 2,
        width: w,
        height: h,
      };
    }

    const tl = gsap.timeline();
    tl.from(panel, { x: "-100%", duration: 1.4, ease: customEase }, 0);
    tl.from(closeBtn, { opacity: 0, duration: 0.4 }, 0.9);
    tl.call(() => titleControls.start("visible"), [], 0.85);

    const infoEls = [ctxInfoRef.current, ctasRef.current].filter(Boolean);
    tl.from(infoEls, { y: 20, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" }, 0.9);
    if (markeeRef.current) tl.fromTo(markeeRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.0);

    if (sourceRect && destRect) {
      const flyImg = document.createElement("img");
      flyImg.src = product.src;
      if (product.srcset) flyImg.srcset = product.srcset;
      Object.assign(flyImg.style, {
        position: "fixed",
        top: sourceRect.top + "px",
        left: sourceRect.left + "px",
        width: sourceRect.width + "px",
        height: sourceRect.height + "px",
        objectFit: "contain",
        zIndex: "200002",
        pointerEvents: "none",
        willChange: "top,left,width,height",
      });
      document.body.appendChild(flyImg);
      flyRef.current = flyImg;

      const allImgs = carouselRef.current?.querySelectorAll(".focus-carousel-img");
      const realImg = allImgs?.[activeIdxRef.current] ?? allImgs?.[0];
      if (realImg) gsap.set(realImg, { opacity: 0 });

      const FLY_DUR = 1.1;
      const FADE_DUR = 0.18;
      const flyStart = 0.1;
      const fadeStart = flyStart + FLY_DUR - FADE_DUR; // overlap at the end

      // Fly to destination
      tl.to(flyImg, {
        top: destRect.top,
        left: destRect.left,
        width: destRect.width,
        height: destRect.height,
        duration: FLY_DUR,
        ease: "power4.inOut",
      }, flyStart);

      // Crossfade: real image fades in while clone fades out simultaneously
      if (realImg) tl.to(realImg, { opacity: 1, duration: FADE_DUR, ease: "none" }, fadeStart);
      tl.to(flyImg, { opacity: 0, duration: FADE_DUR, ease: "none", onComplete: killFly }, fadeStart);
    }

    return () => { tl.kill(); killFly(); };
  }, [collection]);

  // ── Effect 3: wheel → lerp (prevents Lenis from touching it) ─
  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel || !collection.length) return;

    const onWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const l = lerpRef.current;
      const max = (collLenRef.current - 1) * slideHeightRef.current;
      l.target = Math.max(0, Math.min(l.target + e.deltaY * WHEEL_MULT, max));

      // After wheel settles, snap to nearest item
      clearTimeout(snapTimerRef.current);
      snapTimerRef.current = setTimeout(() => {
        const nearest = Math.max(
          0,
          Math.min(Math.round(l.target / slideHeightRef.current), collLenRef.current - 1)
        );
        l.target = nearest * slideHeightRef.current;
      }, SNAP_DELAY);
    };

    let touchStartY = 0, touchStartTime = 0, touchStartIdx = 0;

    const onTouchStart = (e) => {
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
      touchStartIdx = activeIdxRef.current;
    };

    const onTouchMove = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const totalDelta = touchStartY - e.touches[0].clientY;
      const l = lerpRef.current;
      const max = (collLenRef.current - 1) * slideHeightRef.current;
      l.target = Math.max(0, Math.min(touchStartIdx * slideHeightRef.current + totalDelta * 1.3, max));
    };

    const onTouchEnd = (e) => {
      const totalDelta = touchStartY - e.changedTouches[0].clientY;
      const velocity = totalDelta / Math.max(1, Date.now() - touchStartTime);
      let targetIdx = touchStartIdx;
      if (totalDelta > 40 || velocity > 0.4) targetIdx = Math.min(touchStartIdx + 1, collLenRef.current - 1);
      else if (totalDelta < -40 || velocity < -0.4) targetIdx = Math.max(touchStartIdx - 1, 0);
      lerpRef.current.target = targetIdx * slideHeightRef.current;
    };

    carousel.addEventListener("wheel", onWheel, { passive: false });
    carousel.addEventListener("touchstart", onTouchStart, { passive: true });
    carousel.addEventListener("touchmove", onTouchMove, { passive: false });
    carousel.addEventListener("touchend", onTouchEnd);
    return () => {
      carousel.removeEventListener("wheel", onWheel);
      carousel.removeEventListener("touchstart", onTouchStart);
      carousel.removeEventListener("touchmove", onTouchMove);
      carousel.removeEventListener("touchend", onTouchEnd);
    };
  }, [collection]);

  // ── Effect 4: close animation ─────────────────────────────────
  useEffect(() => {
    if (product) return;
    openedRef.current = false;
    pendingRef.current = false;
    killFly();
    stopScrollLoop();
    clearTimeout(snapTimerRef.current);

    const panel = panelRef.current;
    const closeBtn = closeBtnRef.current;
    const wrapper = wrapperRef.current;
    if (!panel) return;

    gsap.set(closeBtn, { pointerEvents: "none" });
    if (ctasRef.current) gsap.set(ctasRef.current, { pointerEvents: "none" });
    gsap.to(closeBtn, { opacity: 0, duration: 0.3 });
    if (ctasRef.current) gsap.to(ctasRef.current, { opacity: 0, duration: 0.3 });
    if (markeeRef.current) gsap.to(markeeRef.current, { opacity: 0, duration: 0.25 });
    gsap.to(panel, {
      x: "-100%",
      duration: 1.0,
      ease: "expo.inOut",
      onComplete: () => gsap.set(wrapper, { pointerEvents: "none" }),
    });
  }, [product]);

  // Recompute slide height on resize (e.g. device rotation)
  useEffect(() => {
    const onResize = () => {
      computeSlideHeight();
      const idx = activeIdxRef.current;
      const l = lerpRef.current;
      l.current = idx * slideHeightRef.current;
      l.target = idx * slideHeightRef.current;
      if (trackRef.current) gsap.set(trackRef.current, { y: -l.current });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Cleanup on unmount
  useEffect(() => () => { stopScrollLoop(); clearTimeout(snapTimerRef.current); }, []);

  // Thumbnail click → lerp to that item
  const scrollToIdx = (idx) => {
    lerpRef.current.target = idx * slideHeightRef.current;
    activeIdxRef.current = idx;
    setActiveIdx(idx);
    moveIndicator(idx);
  };

  if (!current && !product) return <></>;
  const displayed = collection[activeIdx] ?? current;

  const isWishlisted = !!wishlistData?.products?.some(
    (p) => (p._id ?? p)?.toString() === displayed?._id?.toString()
  );

  const handleWishlist = async () => {
    if (!user) { router.push("/auth/login"); return; }
    if (!displayed?._id) return;
    await toggleWishlistItem({ userId: user._id, productId: displayed._id });
  };
  return (
    <>
      <div ref={wrapperRef} className="focus-wrapper  " style={{ pointerEvents: "none" }}>

        {/* ── Panel ── */}
        <div ref={panelRef} className="focus-panel !bg-white" style={{ width: isMobile ? "100%" : "75%", borderRight: isMobile ? "none" : "1px solid black" }}>

          <div className="focus-infos lg:max-w-150 max-w-80">
            <motion.h2
              key={current?.name}
              className="font-[Burgundia] leading-16 break-all !text-5xl max-lg:!text-4xl !font-semibold max-lg:pt-4 py-4"
              initial="hidden"
              animate={titleControls}
              variants={{ visible: { transition: { staggerChildren: 0.09 } }, hidden: {} }}
            >
              {current?.name?.split(" ").map((word, i) => (
                <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", marginRight: "0.25em", paddingTop: "0.2em", marginTop: "-0.2em", paddingBottom: "0.15em", marginBottom: "-0.15em" }}>
                  <motion.span
                    style={{ display: "inline-block" }}
                    variants={{
                      hidden: { y: "110%" },
                      visible: { y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </motion.h2>
          </div>


          {/* Lerp-scrolled carousel */}
          <div ref={carouselRef} className="focusCarousel">
            <div ref={trackRef} className="focus-carousel-track">
              {collection.map((p, i) => (
                <div key={p.src ?? i} className="lg:mt-14 focus-carousel-item">
                  <img
                    src={p.src}
                    alt={p.name}
                    className="focus-carousel-img"
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          </div>


          {/* CTA — desktop only inside panel */}
          {!isMobile && (
            <div ref={ctasRef} className="focusCTAs" style={{ display: "flex", flexDirection: "row", gap: "10px", alignItems: "center" }}>
              <a
                className="rounded-lg"
                href={displayed ? `/details/${displayed._id}` : "#"}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "#92A31F",
                  color: "#fff",
                  border: "none",
                  fontFamily: "'Manrope', sans-serif",
                  fontSize: "0.7rem",
                  fontWeight: "600",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  padding: "10px 20px",
                  borderRadius: "0.5rem",
                  pointerEvents: "all",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  cursor: "pointer",
                }}
              >
                explore product
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="8" viewBox="0 0 16 10" fill="none">
                  <path d="M1.00195 4.99999H15.002M11 8.99999L15 4.99999L11 1.00055" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <button
                onClick={handleWishlist}
                disabled={isToggling}
                aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "0.5rem",
                  border: `1.5px solid ${isWishlisted ? "#e8533a" : "rgba(0,0,0,0.15)"}`,
                  background: isWishlisted ? "#fff5f5" : "rgba(255,255,255,0.9)",
                  cursor: isToggling ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  color: isWishlisted ? "#e8533a" : "#999",
                  pointerEvents: "all",
                  transition: "all 0.15s",
                }}
              >
                {isToggling ? <CircularSpinner size={16} color={isWishlisted ? "#e8533a" : "#999"} /> : <HeartIcon filled={isWishlisted} />}
              </button>
            </div>
          )}
        </div>

        {/* ── Thumbnail strip ── */}


        {!isMobile && <div ref={markeeRef} className="focusMarkeeWrapper">
          <div className="focusMarkee">
            <div ref={indicatorRef} className="focusMarkeeIndicator" />
            {collection.map((p, i) => (
              <img
                key={p.src ?? i}
                src={p.src}
                srcSet={p.srcset || undefined}
                alt={p.name}
                className="focusMarkeeImg"
                draggable={false}
                onClick={() => scrollToIdx(i)}
              />
            ))}
          </div>
        </div>}


        {/* Right-half click-to-close overlay — hidden on mobile (panel is full-width) */}
        {!isMobile && <div
          onClick={onClose}
          style={{
            position: "absolute",
            top: 0,
            left: "75%",
            width: "25%",
            height: "100%",
            cursor: "pointer",
            zIndex: 1,
          }}
        />}

      </div>

      {/* ── Close button — outside wrapper so mobile Safari overflow:hidden doesn't block taps ── */}
      <button
        ref={closeBtnRef}
        className="buttonCloseFocus"
        onClick={onClose}
        aria-label="Close"
        style={{
          opacity: 0,
          background: isMobile ? 'white' : null,
          pointerEvents: "none",
          position: "fixed",
          top: isMobile ? "1rem" : "calc(50% - 24px)",
          left: isMobile ? "auto" : "calc(75% - 24px)",
          right: isMobile ? "1rem" : "auto",
          zIndex: 200001,
        }}
      />

      {/* ── Mobile CTA — fixed at bottom, outside wrapper to escape overflow:hidden ── */}
      {isMobile && (
        <div
          ref={ctasRef}
          style={{
            opacity: 0,
            pointerEvents: "none",
            position: "fixed",
            bottom: "1.5rem",
            left: "1rem",
            right: "1rem",
            zIndex: 200001,
            display: "flex",
            gap: "10px",
            alignItems: "center",
          }}
        >
          <a
            href={displayed ? `/details/${displayed._id}` : "#"}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              background: "#92A31F",
              color: "#fff",
              border: "none",
              fontFamily: "'Manrope', sans-serif",
              fontSize: "0.85rem",
              fontWeight: "600",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              textDecoration: "none",
              padding: "14px 20px",
              borderRadius: "0.5rem",
              cursor: "pointer",
              boxSizing: "border-box",
              pointerEvents: "all",
            }}
          >
            explore product
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="8" viewBox="0 0 16 10" fill="none">
              <path d="M1.00195 4.99999H15.002M11 8.99999L15 4.99999L11 1.00055" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <button
            onClick={handleWishlist}
            disabled={isToggling}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            style={{
              width: 52,
              height: 52,
              borderRadius: "0.5rem",
              border: `2px solid ${isWishlisted ? "#e8533a" : "#e8e8e8"}`,
              background: isWishlisted ? "#fff5f5" : "#fff",
              cursor: isToggling ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              color: isWishlisted ? "#e8533a" : "#aaa",
              pointerEvents: "all",
              transition: "all 0.15s",
            }}
          >
            {isToggling ? <CircularSpinner size={20} color={isWishlisted ? "#e8533a" : "#aaa"} /> : <HeartIcon filled={isWishlisted} size={20} />}
          </button>
        </div>
      )}
    </>
  );
}
