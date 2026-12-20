import "@/styles/globals.css";

import { useEffect } from "react";
import { Provider, useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/router';
import { store } from '@/store/store';
import { hydrateAuth } from '@/store/slices/authSlice';
import { closeCart, closeWishlist } from '@/store/slices/uiSlice';
import CartSheet from '@/components/CartSheet';
import WishlistSheet from '@/components/WishlistSheet';
import Footer from '@/components/Footer';
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";
import { Flip } from "gsap/Flip";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";

gsap.registerPlugin(ScrollTrigger, Observer, Flip, ScrollToPlugin, Draggable, InertiaPlugin);

function GlobalSheets() {
  const dispatch = useDispatch();
  const cartOpen = useSelector((state) => state.ui.cartOpen);
  const wishlistOpen = useSelector((state) => state.ui.wishlistOpen);
  return (
    <>
      <CartSheet open={cartOpen} onClose={() => dispatch(closeCart())} />
      <WishlistSheet open={wishlistOpen} onClose={() => dispatch(closeWishlist())} />
    </>
  );
}

const FOOTER_EXCLUDED = [
  "/",
  "/auth/login",
  "/auth/signup",
  "/auth/verify-otp",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/checkout/delivery-address",
  "/checkout/success",
];

function AppContent({ Component, pageProps }) {
  const router = useRouter();
  const showFooter = !FOOTER_EXCLUDED.includes(router.pathname);

  useEffect(() => {
    console.log("helo world")
    // Rehydrate auth from localStorage on first mount
    store.dispatch(hydrateAuth());

    // Lenis smooth scroll
    let lenis;
    const initLenis = async () => {
      const { default: Lenis } = await import("lenis");
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.7, gestureOrientation: "vertical", normalizeWheel: false, smoothTouch: false });
      window.__lenis = lenis;

      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    };

    initLenis();

    // Safari text-wrap fix
    const isSafari = navigator.userAgent.includes("Safari") && !navigator.userAgent.includes("Chrome");
    document.querySelectorAll("h1,h2,h3,h4,h5,h6,p").forEach((el) => {
      el.style.textWrap = isSafari ? "normal" : "balance";
    });

    // Accordion
    document.querySelectorAll("[data-accordion-css-init]").forEach((accordion) => {
      const closeSiblings = accordion.getAttribute("data-accordion-close-siblings") === "true";
      accordion.addEventListener("click", (event) => {
        const toggle = event.target.closest("[data-accordion-toggle]");
        if (!toggle) return;
        const item = toggle.closest("[data-accordion-status]");
        if (!item) return;
        const isActive = item.getAttribute("data-accordion-status") === "active";
        item.setAttribute("data-accordion-status", isActive ? "not-active" : "active");
        if (closeSiblings && !isActive) {
          accordion.querySelectorAll('[data-accordion-status="active"]').forEach((sibling) => {
            if (sibling !== item) sibling.setAttribute("data-accordion-status", "not-active");
          });
        }
      });
    });

    // Disable image dragging
    document.querySelectorAll("img").forEach((img) => img.setAttribute("draggable", false));

    return () => { if (lenis) { lenis.destroy(); window.__lenis = null; } };
  }, []);

  return (
    <>
      <GlobalSheets />
      <Component {...pageProps} />
      {showFooter && <Footer />}
    </>
  );
}

export default function App({ Component, pageProps }) {
  return (
    <Provider store={store}>
      <AppContent Component={Component} pageProps={pageProps} />
    </Provider>
  );
}
