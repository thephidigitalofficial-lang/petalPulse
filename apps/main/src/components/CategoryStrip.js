import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";

const BRAND = "#92A31F";
const BRAND_BG = "#92A31F1a"; // 10% opacity

function ParentChip({ cat, selected, hasChildren, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.93 }}
      className="!flex-shrink-0 !flex !items-center !gap-[7px] !border-none !cursor-pointer !rounded-full !px-4 !py-[10px] !transition-all !duration-200"
      style={{
        background: selected ? BRAND_BG : "#f4f0eb",
        border: `1.5px solid ${selected ? BRAND : "transparent"}`,
        color: selected ? BRAND : "#5a4a3a",
      }}
    >
      {cat.image ? (
        <span className="!w-[26px] !h-[26px] !rounded-full !overflow-hidden !shrink-0 !block">
          <img src={cat.image} alt={cat.name} className="!w-full !h-full !object-cover" />
        </span>
      ) : (
        <span className="!text-[0.9rem] !leading-none">🌿</span>
      )}
      <span
        className="!text-[0.85rem] !font-bold !leading-none !whitespace-nowrap ![font-family:'Manrope',sans-serif]"
        style={{ color: selected ? BRAND : "#5a4a3a" }}
      >
        {cat.name}
      </span>
      {hasChildren && (
        <span
          className="!w-[5px] !h-[5px] !rounded-full !shrink-0"
          style={{ background: selected ? BRAND : "#c5b8a8" }}
        />
      )}
    </motion.button>
  );
}

function SubChip({ label, image, selected, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.93 }}
      className="!flex-shrink-0 !flex !items-center !gap-[6px] !border-none !cursor-pointer !rounded-full !px-4 !py-[9px] !transition-all !duration-200"
      style={{
        background: selected ? "#e8f0c8" : "#fff",
        border: `1.5px solid ${selected ? BRAND : "#e8e0d6"}`,
        color: selected ? BRAND : "#7a6a5a",
      }}
    >
      {image ? (
        <span className="!w-[22px] !h-[22px] !rounded-full !overflow-hidden !shrink-0 !block">
          <img src={image} alt={label} className="!w-full !h-full !object-cover" />
        </span>
      ) : (
        <span className="!text-[0.75rem] !leading-none">✦</span>
      )}
      <span
        className="!text-[0.78rem] !font-semibold !leading-none !whitespace-nowrap ![font-family:'Manrope',sans-serif]"
      >
        {label}
      </span>
    </motion.button>
  );
}

export default function CategoryStrip({
  categories = [],
  childrenMap = {},
  selectedParentIds = [],
  focusedParentId,
  activeCategories = [],
  onParentSelect,
  onChildSelect,
  onReset,
}) {
  const parentScrollRef = useRef(null);
  const subScrollRef = useRef(null);
  const sentinelRef = useRef(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const check = () => {
      if (!sentinelRef.current) return;
      setIsStuck(sentinelRef.current.getBoundingClientRect().bottom <= 0);
    };

    let off = null;
    const attach = () => {
      if (window.__lenis && !off) {
        window.__lenis.on('scroll', check);
        off = () => window.__lenis?.off('scroll', check);
      }
    };

    attach();
    // Lenis loads async — retry once it's ready
    const t = setTimeout(attach, 600);
    // native scroll fallback (mobile / before Lenis attaches)
    window.addEventListener('scroll', check, { passive: true });

    return () => {
      clearTimeout(t);
      off?.();
      window.removeEventListener('scroll', check);
    };
  }, []);

  const activeChildren = focusedParentId ? (childrenMap[focusedParentId] || []) : [];
  const hasSelections = selectedParentIds.length > 0 || activeCategories.length > 0;
  const totalSelections = selectedParentIds.length + activeCategories.length;

  if (!categories.length) return null;

  return (
    <>
      <div ref={sentinelRef} style={{ height: 1, pointerEvents: "none" }} />
      <div
        className="!sticky !top-0 !z-40 !bg-[#fdfaf6]/95 !backdrop-blur-md !border-b !border-black/[0.06]"
        style={{ paddingTop: isStuck ? 'var(--navbar-h, 0px)' : 0, WebkitBackdropFilter: "blur(12px)" }}
      >
      {/* ── Parent row ── */}
      <div className="!relative">
        {/* fade edges */}
        <div className="!absolute !left-0 !top-0 !bottom-0 !w-8 !bg-gradient-to-r !from-[#fdfaf6] !to-transparent !z-10 !pointer-events-none" />
        <div className="!absolute !right-0 !top-0 !bottom-0 !w-8 !bg-gradient-to-l !from-[#fdfaf6] !to-transparent !z-10 !pointer-events-none" />

        <div
          ref={parentScrollRef}
          className="!flex !items-center !gap-[8px] !px-4 !py-[11px] !overflow-x-auto"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {/* All / Reset chip */}
          <motion.button
            onClick={onReset}
            whileTap={{ scale: 0.93 }}
            className="!flex-shrink-0 !flex !items-center !gap-[7px] !border-none !cursor-pointer !rounded-full !px-4 !py-[10px] !transition-all !duration-200"
            style={{
              background: !hasSelections ? BRAND_BG : "#f4f0eb",
              border: `1.5px solid ${!hasSelections ? BRAND : "transparent"}`,
            }}
          >
            <span className="!text-[1rem] !leading-none">🌸</span>
            <span
              className="!text-[0.85rem] !font-bold !leading-none !whitespace-nowrap ![font-family:'Manrope',sans-serif]"
              style={{ color: !hasSelections ? BRAND : "#5a4a3a" }}
            >
              All
            </span>
          </motion.button>

          {/* Divider */}
          <span className="!w-px !h-5 !shrink-0 !bg-black/10" />

          {categories.map((cat) => (
            <ParentChip
              key={cat._id}
              cat={cat}
              selected={selectedParentIds.includes(cat._id)}
              hasChildren={(childrenMap[cat._id] || []).length > 0}
              onClick={() => onParentSelect?.(cat._id)}
            />
          ))}

          {/* Filter count badge */}
          <AnimatePresence>
            {hasSelections && (
              <motion.button
                key="reset-badge"
                initial={{ opacity: 0, scale: 0.7, x: 8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.7, x: 8 }}
                transition={{ type: "spring", stiffness: 400, damping: 26 }}
                onClick={onReset}
                whileTap={{ scale: 0.88 }}
                className="!flex-shrink-0 !flex !items-center !gap-[5px] !border-none !cursor-pointer !rounded-full !px-3 !py-[7px]"
                style={{ background: "#e8533a", color: "#fff" }}
              >
                <SlidersHorizontal size={13} strokeWidth={2.5} />
                <span className="!text-[0.72rem] !font-black ![font-family:'Manrope',sans-serif] !leading-none">
                  {totalSelections}
                </span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Sub-category row ── */}
      <AnimatePresence>
        {activeChildren.length > 0 && (
          <motion.div
            key="subrow"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            className="!overflow-hidden !border-t !border-black/[0.05]"
          >
            <div className="!relative">
              <div className="!absolute !left-0 !top-0 !bottom-0 !w-6 !bg-gradient-to-r !from-[#fdfaf6] !to-transparent !z-10 !pointer-events-none" />
              <div className="!absolute !right-0 !top-0 !bottom-0 !w-6 !bg-gradient-to-l !from-[#fdfaf6] !to-transparent !z-10 !pointer-events-none" />

              <div
                ref={subScrollRef}
                className="!flex !items-center !gap-[6px] !px-4 !py-[10px] !overflow-x-auto"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                <span className="!text-[0.7rem] !font-bold !tracking-widest !uppercase ![font-family:'Manrope',sans-serif] !text-[#b8a095] !shrink-0 !mr-1">
                  Sub
                </span>

                <SubChip
                  label="All"
                  selected={activeCategories.length === 0}
                  onClick={() => onChildSelect?.(null)}
                />

                {activeChildren.map((child) => (
                  <SubChip
                    key={child._id}
                    label={child.name}
                    image={child.image}
                    selected={activeCategories.includes(child._id)}
                    onClick={() => onChildSelect?.(child._id)}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </>
  );
}
