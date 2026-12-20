import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import gsap from "gsap";

export default function Menu({ style, label = 'Menu', closeRef, onOpen, onClose }) {
  const router = useRouter();
  const menuButtonRef = useRef(null);
  const menuLinksRef = useRef(null);
  const menuLinkItemsRef = useRef([]);
  const menuButtonIconRef = useRef(null);
  const menuButtonLineCenterRef = useRef(null);
  const menuButtonLineTopRef = useRef(null);
  const menuButtonLineBottomRef = useRef(null);
  const menuButtonTextRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const isOpenRef = useRef(false);
  const openTLRef = useRef(null);
  const closeTLRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {

    const isMobile = window.matchMedia("(max-width: 478px)").matches;
    const menuLinks = menuLinksRef.current;
    const menuLinkItems = menuLinkItemsRef.current;
    const icon = menuButtonIconRef.current;
    const lineCenter = menuButtonLineCenterRef.current;
    const lineTop = menuButtonLineTopRef.current;
    const lineBottom = menuButtonLineBottomRef.current;
    const buttonText = menuButtonTextRef.current;

    // Initial setup
    if (isMobile) {
      gsap.set(menuLinks, { pointerEvents: "none" });
    } else {
      gsap.set(menuLinks, { width: 0 });
    }
    gsap.set(menuLinkItems, { y: "8em" });
    gsap.set(lineCenter, { width: "1.25em" });
    gsap.set(buttonText, { y: 0 });
    gsap.set(icon, { x: 0 });

    const openTL = gsap.timeline({
      paused: true,
      onStart: () => { isAnimatingRef.current = true; if (isMobile) gsap.set(menuLinks, { pointerEvents: "auto" }); },
      onComplete: () => { isAnimatingRef.current = false; },
    });

    openTL
      .to(icon, { borderRadius: "3em", duration: 0.8, ease: "power2.out" }, 0)
      .to(lineCenter, { width: 0, duration: 0.6, ease: "back.out(1.7)" }, 0)
      .to(lineTop, { rotation: 45, y: 0, duration: 0.7, ease: "back.out(1.7)" }, 0)
      .to(lineBottom, { rotation: -45, y: 0, duration: 0.7, ease: "back.out(1.7)" }, 0)
      .to(buttonText, { y: "200%", duration: 0.6, ease: "back.out(1.7)" }, 0)
      .to(menuLinks, { ...(isMobile ? {} : { width: "auto" }), duration: 0.6, ease: "power2.out" }, 0)
      .to(menuLinkItems, { y: 0, duration: isMobile ? 0.4 : 0.6, stagger: { amount: 0.3 }, ease: "back.out(1.7)" }, "<");

    if (isMobile) openTL.to(icon, { x: "2.5em", duration: 0.6, ease: "power2.out" }, 0);

    const closeTL = gsap.timeline({
      paused: true,
      onStart: () => { isAnimatingRef.current = true; },
      onComplete: () => { isAnimatingRef.current = false; if (isMobile) gsap.set(menuLinks, { pointerEvents: "none" }); },
    });

    closeTL
      .to(menuLinkItems, { y: "8em", duration: isMobile ? 0.3 : 0.4, stagger: { amount: 0.2, from: "end" }, ease: "power2.in" }, 0)
      .to(menuLinks, { ...(isMobile ? {} : { width: 0 }), duration: 0.5, ease: "power2.in" }, "-=0.5")
      .to(buttonText, { y: 0, duration: 0.5, ease: "back.out(1.7)" }, 0.4)
      .to([lineBottom, lineTop, lineCenter], {
        rotation: (i) => i === 0 ? 0 : i === 1 ? 0 : 0,
        y: (i) => i === 0 ? "0.3em" : i === 1 ? "-0.3em" : 0,
        width: (i) => i === 2 ? "1.25em" : undefined,
        duration: 0.6, ease: "back.out(1.7)",
      }, 0.2)
      .to(icon, { borderRadius: "0.25em", duration: 0.5, ease: "power2.in" }, 0);

    if (isMobile) closeTL.to(icon, { x: 0, duration: 0.5, ease: "power2.inOut" }, 0.2);

    openTLRef.current = openTL;
    closeTLRef.current = closeTL;

    if (closeRef) {
      closeRef.current = () => {
        if (isOpenRef.current && !isAnimatingRef.current) {
          closeTLRef.current?.restart();
          isOpenRef.current = false;
          setIsOpen(false);
        }
      };
    }

    // Hover on center line
    const btn = menuButtonRef.current;
    const handleBtnEnter = () => {
      if (!isOpenRef.current && !isAnimatingRef.current) gsap.to(lineCenter, { width: 0, duration: 0.3, ease: "power2.out" });
      if (isOpenRef.current && !isAnimatingRef.current) { gsap.to(lineTop, { rotation: 35, duration: 0.3, ease: "power2.out" }); gsap.to(lineBottom, { rotation: -35, duration: 0.3, ease: "power2.out" }); }
    };
    const handleBtnLeave = () => {
      if (!isOpenRef.current && !isAnimatingRef.current) gsap.to(lineCenter, { width: "1.25em", duration: 0.3, ease: "power2.out" });
      if (isOpenRef.current && !isAnimatingRef.current) { gsap.to(lineTop, { rotation: 45, duration: 0.3, ease: "power2.out" }); gsap.to(lineBottom, { rotation: -45, duration: 0.3, ease: "power2.out" }); }
    };
    btn.addEventListener("mouseenter", handleBtnEnter);
    btn.addEventListener("mouseleave", handleBtnLeave);

    // Hover on link items
    menuLinkItems.forEach((item) => {
      item.addEventListener("mouseenter", () => gsap.to(item, { y: "-0.3em", duration: 0.3, ease: "power2.out" }));
      item.addEventListener("mouseleave", () => gsap.to(item, { y: 0, duration: 0.3, ease: "power2.out" }));
    });

    return () => {
      btn.removeEventListener("mouseenter", handleBtnEnter);
      btn.removeEventListener("mouseleave", handleBtnLeave);
      openTL.kill();
      closeTL.kill();
    };
  }, []);

  const handleMenuClick = () => {
    if (isAnimatingRef.current) return;
    if (!isOpenRef.current) {
      openTLRef.current?.restart();
      onOpen?.();
    } else {
      closeTLRef.current?.restart();
      onClose?.();
    }
    isOpenRef.current = !isOpenRef.current;
    setIsOpen((v) => !v);
  };

  const links = [
    { href: "/", label: "collections" },
    { href: "/about", label: "about" },
    { href: "/contact", label: "contact" },
  ];

  return (
    <nav className="menu" style={style}>
      <div
        ref={menuButtonRef}
        className="menu-button w-clearfix"
        onClick={handleMenuClick}
        style={{ cursor: "pointer" }}
      >
        <div ref={menuButtonIconRef} className="menu-button_icon">
          <div ref={menuButtonLineTopRef} className="menu-button_line is-top" />
          <div ref={menuButtonLineCenterRef} className="menu-button_line is-center" />
          <div ref={menuButtonLineBottomRef} className="menu-button_line is-bottom" />
        </div>
        <div className="menu-button_text" ref={menuButtonTextRef}>
          <div className="text-wrap">
            <div className="menu-button_txt text-weight-medium">{label}</div>
          </div>
        </div>
      </div>

      <div ref={menuLinksRef} className="menu-links div-block">
        {links.map((link, i) => (
          <Link
            key={link.href}
            href={link.href}
            ref={(el) => { menuLinkItemsRef.current[i] = el; }}
            className={`menu-link w-inline-block${router.pathname === link.href ? " w--current" : ""}`}
          >
            <div className="menu-link_dot" />
            <div className="text-wrap">
              <div className="text-weight-medium">{link.label}</div>
            </div>
          </Link>
        ))}
      </div>
    </nav>
  );
}
