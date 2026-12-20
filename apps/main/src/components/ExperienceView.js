import { useRef, useEffect, useMemo } from "react";
import { useInView } from "framer-motion";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import useIsMobile from "@/hooks/useIsMobile";

gsap.registerPlugin(Draggable, InertiaPlugin);

const SCALES = [0.3, 0.55, 1.0];
const EASE_FACTOR = 0.1;
const ITEM_GAP = "4vw";

function calcCols(n) {
  if (typeof window === "undefined") return 6;
  const ratio = window.innerWidth / window.innerHeight;
  return Math.max(2, Math.round(Math.sqrt(n * ratio)));
}

// Per-item component — each image observes its own viewport intersection.
// Items visible at mount stagger in (120 ms apart); items dragged into view
// later animate immediately with no delay.
function XPItem({ product, pi, focusOpen, onClick, batchRef }) {
  const itemRef = useRef(null);
  const imgRef = useRef(null);
  const hasAnimated = useRef(false);
  const tapRef = useRef(null);

  // margin: "100px" pre-fires 100 px before the item enters the viewport so the
  // scale-up is already in progress by the time the item becomes visible.
  const isInView = useInView(itemRef, { once: true, margin: "100px" });

  useEffect(() => {
    if (!isInView || hasAnimated.current || !imgRef.current) return;
    hasAnimated.current = true;

    const batch = batchRef.current;
    const now = Date.now();
    let delay = 0;


    if (!batch.startTime) {

      // First item to reveal — start the stagger clock and trigger canvas zoom
      batch.startTime = now;
      batch.count = 0;
      // postRenderZoom()
      batch.onBatchStart?.();
    }

    // Items appearing within 600 ms of the first reveal are the "initial batch"
    // and receive an increasing stagger delay (120 ms each).
    // Items that appear later (dragged into view) get delay 0.
    if (now - batch.startTime < 600) {
      delay = Math.random() * 1.2;
    }

    gsap.to(imgRef.current, { scale: 1, duration: 0.65, ease: "back.out(1.3)", delay });
  }, [isInView]);

  return (
    <div
      ref={itemRef}
      className="xp_products-collection_item"
      data-cursor={product.name}
      onPointerDown={(e) => { tapRef.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        if (!tapRef.current) return;
        const dist = Math.hypot(e.clientX - tapRef.current.x, e.clientY - tapRef.current.y);
        tapRef.current = null;
        if (dist < 8) onClick(product, e);
      }}
      style={{
        cursor: focusOpen ? "default" : "pointer",
        width: pi % 3 ? "34vw" : "18vw",
        height: pi % 3 ? "34vw" : "18vw",
      }}
    >
      <img

        ref={imgRef}
        src={product.src}
        srcSet={product.srcset || undefined}
        sizes="50vw"
        className="drop-shadow-2xl"
        alt={product.name}
        draggable={false}
      />
    </div>
  );
}

export default function ExperienceView({ products, xpZoomLevel, visible, focusOpen, onProductClick }) {
  const wrapperRef = useRef(null);
  const gridRef = useRef(null);
  const dragRef = useRef(null);
  const boundsRef = useRef({ minX: -9999, maxX: 160, minY: -9999, maxY: 160 });
  const lerpRef = useRef({ currentX: 0, currentY: 0, targetX: 0, targetY: 0, rafId: null });
  const revealedRef = useRef(false);
  const scaleRef = useRef(SCALES[xpZoomLevel ?? 1]);
  const didDragRef = useRef(false);
  const clickedImgRef = useRef(null);
  const batchRef = useRef({ startTime: null, count: 0 });
  const isMobile = useIsMobile()

  const cols = useMemo(() => {
    const n = products.length;
    if (n === 0) return [];
    const numCols = calcCols(n);
    const columns = Array.from({ length: numCols }, () => []);
    products.forEach((p, i) => columns[i % numCols].push(p));
    return columns;
  }, [products]);

  // Reset stagger batch whenever the product list changes (e.g. filter applied)
  useEffect(() => {
    batchRef.current = { startTime: null, count: 0 };
  }, [products]);

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const computeBounds = () => {
    const grid = gridRef.current;
    const wrapper = wrapperRef.current;
    if (!grid || !wrapper) return;
    const scale = scaleRef.current;
    const PAD = 160;
    boundsRef.current = {
      minX: Math.min(0, wrapper.offsetWidth - grid.scrollWidth * scale) - PAD,
      maxX: PAD,
      minY: Math.min(0, wrapper.offsetHeight - grid.scrollHeight * scale) - PAD,
      maxY: PAD,
    };
  };

  const startLerpLoop = () => {
    const l = lerpRef.current;
    const grid = gridRef.current;
    if (!grid) return;
    cancelAnimationFrame(l.rafId);

    const tick = () => {
      const dx = l.targetX - l.currentX;
      const dy = l.targetY - l.currentY;
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        l.currentX += dx * EASE_FACTOR;
        l.currentY += dy * EASE_FACTOR;
        gsap.set(grid, { x: l.currentX, y: l.currentY });
        dragRef.current?.update(true);
      }
      l.rafId = requestAnimationFrame(tick);
    };
    l.rafId = requestAnimationFrame(tick);
  };

  const initDrag = () => {
    const grid = gridRef.current;
    const wrapper = wrapperRef.current;
    if (!grid || !wrapper) return;

    dragRef.current?.kill();
    computeBounds();

    const scale = scaleRef.current;
    const gridW = grid.scrollWidth * scale;
    const gridH = grid.scrollHeight * scale;
    const startX = Math.min(0, (wrapper.offsetWidth - gridW) / 2);
    const startY = Math.min(0, (wrapper.offsetHeight - gridH) / 2);

    const l = lerpRef.current;
    l.currentX = startX; l.targetX = startX;
    l.currentY = startY; l.targetY = startY;
    gsap.set(grid, { x: startX, y: startY });

    const b = boundsRef.current;
    const [drag] = Draggable.create(grid, {
      type: "x,y",
      inertia: true,
      minimumMovement: 6,
      throwResistance: 5000,
      edgeResistance: 0.85,
      bounds: { minX: b.minX, maxX: b.maxX, minY: b.minY, maxY: b.maxY },
      onDragStart() { didDragRef.current = false; },
      onDrag() {
        didDragRef.current = true;
        const l = lerpRef.current;
        l.currentX = this.x; l.targetX = this.x;
        l.currentY = this.y; l.targetY = this.y;
      },
      onDragEnd() { if (!this.isThrowing) didDragRef.current = false; },
      onThrowUpdate() {
        const l = lerpRef.current;
        l.currentX = this.x; l.targetX = this.x;
        l.currentY = this.y; l.targetY = this.y;
      },
      onThrowComplete() { didDragRef.current = false; },
    });
    dragRef.current = drag;
  };

  function postRenderZoom() {
    const mobile = window.innerWidth <= 767;

    gsap.to(wrapperRef.current, {
      scale: mobile ? 2 : 1.3,
      transformOrigin: "center center",
      duration: 1.2,
      ease: "expo.out",
      delay: 1.85,
    });
  }
  // Init drag + lerp on mount / product changes
  useEffect(() => {
    if (!visible || !gridRef.current) return;

    const raf = requestAnimationFrame(() => {
      initDrag();
      startLerpLoop();

      if (!revealedRef.current) {
        revealedRef.current = true;

        gsap.fromTo(
          wrapperRef.current,
          { scale: 0.7, transformOrigin: "center center" },
          { scale: 1, transformOrigin: "center center", duration: 1.4, ease: "expo.out", delay: 0.1 }
        );


        setTimeout(() => {
          postRenderZoom()
        }, 500);
        batchRef.current.onBatchStart = () => {

        };
      }
    });

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(lerpRef.current.rafId);
      dragRef.current?.kill();
    };
  }, [visible, cols,]);

  // Wheel → lerp pan
  useEffect(() => {
    if (!visible) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const onWheel = (e) => {
      if (focusOpen) return;
      e.preventDefault();
      const l = lerpRef.current;
      const b = boundsRef.current;
      l.targetX = clamp(l.targetX - e.deltaX * 0.7, b.minX, b.maxX);
      l.targetY = clamp(l.targetY - e.deltaY * 0.7, b.minY, b.maxY);
    };

    wrapper.addEventListener("wheel", onWheel, { passive: false });
    return () => wrapper.removeEventListener("wheel", onWheel);
  }, [visible, focusOpen]);

  // Slide canvas right when focus opens, back when it closes
  useEffect(() => {
    if (!visible || !wrapperRef.current) return;
    gsap.to(wrapperRef.current, {
      xPercent: focusOpen ? 60 : 0,
      duration: 1.5,
      ease: "expo.inOut",
    });

    if (!focusOpen && clickedImgRef.current) {
      gsap.to(clickedImgRef.current, { opacity: 1, duration: 0.4, delay: 0.3 });
      clickedImgRef.current = null;
    }
  }, [focusOpen, visible]);

  // Zoom
  useEffect(() => {
    if (!visible || !gridRef.current) return;
    const scale = SCALES[Math.max(0, Math.min(2, xpZoomLevel))];
    scaleRef.current = scale;

    gsap.to(gridRef.current, {
      scale,
      transformOrigin: "top left",
      duration: 1.2,
      ease: "expo.inOut",
      onComplete: () => {
        computeBounds();
        dragRef.current?.applyBounds(boundsRef.current);
      },
    });
  }, [xpZoomLevel, visible]);

  // Mouse proximity scale-up (lazy reveal is now handled per-item via useInView)
  useEffect(() => {
    if (!visible) return;
    const THRESHOLD = 320;
    const BOOST = 0.18;
    let mouseX = 0, mouseY = 0, rafId;

    const onMove = (e) => { mouseX = e.clientX; mouseY = e.clientY; };

    const tick = () => {
      if (!focusOpen) {
        document.querySelectorAll(".xp_products-collection_item").forEach((item) => {
          const r = item.getBoundingClientRect();
          const dist = Math.hypot(r.left + r.width / 2 - mouseX, r.top + r.height / 2 - mouseY);
          const s = dist < THRESHOLD ? 1 + (1 - dist / THRESHOLD) * BOOST : 1;
          gsap.to(item, { scale: s, duration: 0.5, ease: "power2.out", overwrite: "auto" });
        });
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove);
    rafId = requestAnimationFrame(tick);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(rafId); };
  }, [visible, focusOpen]);

  const handleItemClick = (product, e) => {
    const imgEl = e.currentTarget.querySelector("img");
    const rect = imgEl ? imgEl.getBoundingClientRect() : null;

    if (imgEl) {
      gsap.set(imgEl, { opacity: 0 });
      clickedImgRef.current = imgEl;
    }

    onProductClick?.(product, rect);
  };

  return (
    <div
      ref={wrapperRef}
      className="xp-wrapper !bg-white"
      style={{ display: visible ? "block" : "none" }}
    >



      <div
        ref={gridRef}
        className="xp_section_collection"
        style={{ transform: `scale(${SCALES[xpZoomLevel ?? 1]})`, gap: ITEM_GAP }}
      >
        {/* <button onClick={() => alert("hi")} className="absolute z-50 !text-8xl !mt-40">hi</button> */}


        {cols.map((col, ci) => (
          <div key={ci} className="column" style={{ gap: ITEM_GAP }}>
            {col.map((product, pi) => (
              <XPItem
                key={`${product.name}-${pi}`}
                product={product}
                pi={pi}
                focusOpen={focusOpen}
                onClick={handleItemClick}
                batchRef={batchRef}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
