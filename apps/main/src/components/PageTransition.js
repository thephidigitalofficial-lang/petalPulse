import { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import gsap from "gsap";

export default function PageTransition() {
  const columnRef = useRef(null);
  const wrapperRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const column = columnRef.current;
    const wrapper = wrapperRef.current;

    // Fade out on mount (page entered)
    const tl = gsap.timeline();
    tl.to(column, { opacity: 0, duration: 0.5, ease: "power2.out" });
    tl.set(wrapper, { display: "none" });

    const handleClick = (e) => {
      const anchor = e.target.closest("a");
      if (!anchor) return;
      if (anchor.hasAttribute("page-transition-ignore")) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      if (href.includes("#") || anchor.target === "_blank") return;
      try {
        const url = new URL(href, window.location.href);
        if (url.hostname !== window.location.hostname) return;
      } catch { return; }

      e.preventDefault();
      const bgColor = anchor.dataset.bgColor;

      const exitTL = gsap.timeline({
        onComplete: () => { router.push(href); },
      });
      exitTL.set(wrapper, { display: "flex" });
      if (bgColor) exitTL.set(column, { backgroundColor: bgColor });
      exitTL.fromTo(column, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.in" });
    };

    document.addEventListener("click", handleClick);

    const handlePageShow = (e) => { if (e.persisted) window.location.reload(); };
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [router]);

  return (
    <div ref={wrapperRef} className="page-transition">
      <div ref={columnRef} className="page-transition_column" />
    </div>
  );
}
