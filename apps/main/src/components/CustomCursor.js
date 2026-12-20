import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor) return;
    if (window.innerWidth < 992) { cursor.style.display = "none"; return; }

    const paragraph = cursor.querySelector("p");
    let currentTarget = null;
    let lastText = "";
    const xOffset = 6;
    const yOffset = 140;

    cursor.style.display = "none";

    const timer = setTimeout(() => {
      cursor.style.display = "flex";
      gsap.set(cursor, { xPercent: xOffset, yPercent: yOffset, opacity: 0 });

      const xTo = gsap.quickTo(cursor, "x", { ease: "power3" });
      const yTo = gsap.quickTo(cursor, "y", { ease: "power3" });

      const onMouseMove = (e) => {
        const scrollY = window.scrollY;
        const cursorX = e.clientX;
        const cursorY = e.clientY + scrollY;
        let xPercent = xOffset;
        let yPercent = yOffset;

        const edgeThreshold = cursor.offsetWidth + 16;
        if (cursorX > window.innerWidth - edgeThreshold) xPercent = -100;
        if (cursorY > scrollY + window.innerHeight * 0.9) yPercent = -120;

        if (currentTarget) {
          const newText = currentTarget.getAttribute("data-cursor");
          if (newText !== lastText) { paragraph.innerHTML = newText; lastText = newText; }
        }

        gsap.to(cursor, { xPercent, yPercent, duration: 0.9, ease: "power3" });
        xTo(cursorX);
        yTo(e.clientY);
      };

      window.addEventListener("mousemove", onMouseMove);

      const targets = document.querySelectorAll("[data-cursor]");
      targets.forEach((target) => {
        target.addEventListener("mouseenter", () => {
          currentTarget = target;
          const newText = target.getAttribute("data-cursor");
          if (newText !== lastText) { paragraph.innerHTML = newText; lastText = newText; }
          cursor.style.opacity = "1";
        });
        target.addEventListener("mouseleave", () => { currentTarget = null; cursor.style.opacity = "0"; });
      });

      return () => window.removeEventListener("mousemove", onMouseMove);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div ref={cursorRef} className="cursor">
      <svg xmlns="http://www.w3.org/2000/svg" height="100%" viewBox="0 0 22 22" fill="none" className="icon-12px">
        <path d="M11.0002 1.30249V20.6974M1.30273 11H20.6977" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p className="cursor-paragraph">collection</p>
    </div>
  );
}
