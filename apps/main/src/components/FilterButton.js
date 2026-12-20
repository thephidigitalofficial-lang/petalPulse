import { useEffect, useRef } from "react";
import { TYPES } from "@/lib/products";
import gsap from "gsap";

export default function FilterButton({ activeType, onTypeFilter, style, closeRef, onOpen, onClose }) {
  const buttonRef = useRef(null);
  const linksRef = useRef(null);
  const linkItemsRef = useRef([]);
  const iconRef = useRef(null);
  const lineCenterRef = useRef(null);
  const lineTopRef = useRef(null);
  const lineBottomRef = useRef(null);
  const buttonTextRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const isOpenRef = useRef(false);
  const openTLRef = useRef(null);
  const closeTLRef = useRef(null);

  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 478px)").matches;
    const links = linksRef.current;
    const linkItems = linkItemsRef.current.filter(Boolean);
    const icon = iconRef.current;
    const lineCenter = lineCenterRef.current;
    const lineTop = lineTopRef.current;
    const lineBottom = lineBottomRef.current;
    const buttonText = buttonTextRef.current;

    if (isMobile) {
      gsap.set(links, { pointerEvents: "none" });
    } else {
      gsap.set(links, { width: 0 });
    }
    gsap.set(linkItems, { y: "8em" });
    gsap.set(lineCenter, { width: "1.25em" });
    gsap.set(buttonText, { y: 0 });
    gsap.set(icon, { x: 0 });

    const openTL = gsap.timeline({
      paused: true,
      onStart: () => { isAnimatingRef.current = true; if (isMobile) gsap.set(links, { pointerEvents: "auto" }); },
      onComplete: () => { isAnimatingRef.current = false; },
    });

    openTL
      .to(icon, { borderRadius: "3em", duration: 0.8, ease: "power2.out" }, 0)
      .to(lineCenter, { width: 0, duration: 0.6, ease: "back.out(1.7)" }, 0)
      .to(lineTop, { rotation: 45, y: 0, duration: 0.7, ease: "back.out(1.7)" }, 0)
      .to(lineBottom, { rotation: -45, y: 0, duration: 0.7, ease: "back.out(1.7)" }, 0)
      .to(buttonText, { y: "200%", duration: 0.6, ease: "back.out(1.7)" }, 0)
      .to(links, { ...(isMobile ? {} : { width: "auto" }), duration: 0.6, ease: "power2.out" }, 0)
      .to(linkItems, { y: 0, duration: isMobile ? 0.4 : 0.6, stagger: { amount: 0.3 }, ease: "back.out(1.7)" }, "<");

    if (isMobile) openTL.to(icon, { x: "2.5em", duration: 0.6, ease: "power2.out" }, 0);

    const closeTL = gsap.timeline({
      paused: true,
      onStart: () => { isAnimatingRef.current = true; },
      onComplete: () => { isAnimatingRef.current = false; if (isMobile) gsap.set(links, { pointerEvents: "none" }); },
    });

    closeTL
      .to(linkItems, { y: "8em", duration: isMobile ? 0.3 : 0.4, stagger: { amount: 0.2, from: "end" }, ease: "power2.in" }, 0)
      .to(links, { ...(isMobile ? {} : { width: 0 }), duration: 0.5, ease: "power2.in" }, "-=0.5")
      .to(buttonText, { y: 0, duration: 0.5, ease: "back.out(1.7)" }, 0.4)
      .to([lineBottom, lineTop, lineCenter], {
        rotation: (i) => 0,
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
        }
      };
    }

    const btn = buttonRef.current;
    const handleEnter = () => {
      if (!isOpenRef.current && !isAnimatingRef.current) gsap.to(lineCenter, { width: 0, duration: 0.3, ease: "power2.out" });
      if (isOpenRef.current && !isAnimatingRef.current) { gsap.to(lineTop, { rotation: 35, duration: 0.3 }); gsap.to(lineBottom, { rotation: -35, duration: 0.3 }); }
    };
    const handleLeave = () => {
      if (!isOpenRef.current && !isAnimatingRef.current) gsap.to(lineCenter, { width: "1.25em", duration: 0.3, ease: "power2.out" });
      if (isOpenRef.current && !isAnimatingRef.current) { gsap.to(lineTop, { rotation: 45, duration: 0.3 }); gsap.to(lineBottom, { rotation: -45, duration: 0.3 }); }
    };
    btn.addEventListener("mouseenter", handleEnter);
    btn.addEventListener("mouseleave", handleLeave);

    linkItems.forEach((item) => {
      item.addEventListener("mouseenter", () => gsap.to(item, { y: "-0.3em", duration: 0.3, ease: "power2.out" }));
      item.addEventListener("mouseleave", () => gsap.to(item, { y: 0, duration: 0.3, ease: "power2.out" }));
    });

    return () => {
      btn.removeEventListener("mouseenter", handleEnter);
      btn.removeEventListener("mouseleave", handleLeave);
      openTL.kill();
      closeTL.kill();
    };
  }, []);

  const handleClick = () => {
    if (isAnimatingRef.current) return;
    if (!isOpenRef.current) {
      openTLRef.current?.restart();
      onOpen?.();
    } else {
      closeTLRef.current?.restart();
      onClose?.();
    }
    isOpenRef.current = !isOpenRef.current;
  };

  return (
    <nav className={`menu${true ? "" : " filter-menu"}`} style={{

      ...style
    }}>
      <div
        ref={buttonRef}
        className="menu-button w-clearfix"
        onClick={handleClick}
        style={{ cursor: "pointer", }}
      >
        <div ref={iconRef} className="menu-button_icon" style={{ backgroundColor: 'white', border: '1px solid black' }}>
          <div ref={lineTopRef} className="menu-button_line is-top" style={{

            backgroundColor: 'black'
          }} />
          <div ref={lineCenterRef} className="menu-button_line is-center" style={{

            backgroundColor: 'black'
          }} />
          <div ref={lineBottomRef} className="menu-button_line is-bottom" style={{

            backgroundColor: 'black'
          }} />
        </div>
        <div className="menu-button_text" ref={buttonTextRef} style={{
          backgroundColor: 'white',
          border: '1px solid black',
          color: 'black'
        }}>
          <div className="text-wrap">
            <div className="menu-button_txt text-weight-medium">filter</div>
          </div>
        </div>
      </div>

      <div ref={linksRef} className="menu-links div-block">
        {TYPES.map((type, i) => (
          <div
            key={type}
            ref={(el) => { linkItemsRef.current[i] = el; }}
            className={`menu-link w-inline-block${activeType === type ? " w--current" : ""}`}
            onClick={() => onTypeFilter(activeType === type ? null : type)}
            style={{ cursor: "pointer" }}
          >
            <div className="menu-link_dot" />
            <div className="text-wrap">
              <div className="text-weight-medium">{type}</div>
            </div>
          </div>
        ))}
      </div>
    </nav >
  );
}
