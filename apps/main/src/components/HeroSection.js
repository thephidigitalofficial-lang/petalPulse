"use client";
import { useRef, useEffect, useCallback } from "react";
import { Search, ArrowLeft, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const PetalSVG = () => (
  <svg viewBox="0 0 40 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="!w-full !h-full">
    <path d="M20 2C20 2 36 14 36 30C36 46 28 58 20 58C12 58 4 46 4 30C4 14 20 2 20 2Z" fill="currentColor" opacity="0.6" />
  </svg>
);

export default function HeroSection({ searchQuery, onSearchChange, searchOpen, onSearchOpen, onSearchClose }) {
  const inputRef = useCallback((node) => {
    if (node) setTimeout(() => node.focus(), 50);
  }, []);

  const handleClose = () => {
    onSearchClose?.();
    onSearchChange("");
  };

  return (
    <motion.div
      layout
      className="!relative !bg-[#fdfaf6] !border-b !border-black/[0.07] !overflow-hidden"
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
    >
      <AnimatePresence initial={false} mode="wait">

        {/* ── Search panel ── */}
        {searchOpen && (
          <motion.div
            key="search"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="!flex !flex-col !gap-4 !px-4 !py-3"
          >
            <div className="!flex !items-center !gap-3">
              <button
                onClick={handleClose}
                className="!shrink-0 !w-10 !h-10 !rounded-full !bg-white !border !border-black/10 !shadow-sm !flex !items-center !justify-center !cursor-pointer !text-[#3d2b1f]"
              >
                <ArrowLeft size={18} />
              </button>

              <div className="!flex-1 !flex !items-center !gap-3 !bg-white !rounded-2xl !shadow-[0_4px_24px_rgba(0,0,0,0.10)] !border !border-black/[0.08] !px-4 !py-[14px]">
                <Search size={18} className="!text-[#b8a095] !shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="roses, tulips, orchids…"
                  className="!flex-1 !min-w-0 !border-none !bg-transparent !outline-none !text-[1rem] !text-[#1a1a2e] placeholder:!text-[#c4b0a4] ![font-family:'Manrope',sans-serif] !font-medium"
                />
                <AnimatePresence>
                  {searchQuery && (
                    <motion.button
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 22 }}
                      onClick={() => onSearchChange("")}
                      className="!shrink-0 !w-6 !h-6 !rounded-full !bg-[#ede8e3] !border-none !flex !items-center !justify-center !cursor-pointer !text-[#9c7b68]"
                    >
                      <X size={12} strokeWidth={2.5} />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Hero ── */}
        {!searchOpen && (
          <motion.div
            key="hero"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          >
            {/* Floating petals */}
            <div className="petal-bg" aria-hidden="true">
              <div className="petal-float !text-pink-300    [--delay:0s]   [--x:7%]  [--size:26px]"><PetalSVG /></div>
              <div className="petal-float !text-green-300   [--delay:1.4s] [--x:21%] [--size:17px]"><PetalSVG /></div>
              <div className="petal-float !text-yellow-200  [--delay:2.8s] [--x:39%] [--size:22px]"><PetalSVG /></div>
              <div className="petal-float !text-violet-300  [--delay:0.7s] [--x:59%] [--size:30px]"><PetalSVG /></div>
              <div className="petal-float !text-red-300     [--delay:3.5s] [--x:74%] [--size:19px]"><PetalSVG /></div>
              <div className="petal-float !text-cyan-300    [--delay:1.9s] [--x:87%] [--size:24px]"><PetalSVG /></div>
              <div className="petal-float !text-fuchsia-300 [--delay:4.2s] [--x:14%] [--size:15px]"><PetalSVG /></div>
              <div className="petal-float !text-lime-400    [--delay:0.3s] [--x:51%] [--size:21px]"><PetalSVG /></div>
            </div>

            {/* Search icon — top right */}


            {/* Marquee */}
            <div className="!relative !z-[2] !bg-[#1a1a2e] !text-[#e8d5c4] !overflow-hidden !py-[0.45rem]" aria-hidden="true">
              <div className="hero-marquee-track">
                {[...Array(3)].map((_, i) => (
                  <span key={i} className="![font-family:'Manrope',sans-serif] !text-[0.65rem] !font-semibold !tracking-[0.12em] !uppercase !whitespace-nowrap !pr-16">
                    Fresh Blooms &nbsp;·&nbsp; Same-Day Delivery &nbsp;·&nbsp; Seasonal Bouquets &nbsp;·&nbsp; Rare Exotics &nbsp;·&nbsp; Hand-Tied Arrangements &nbsp;·&nbsp; Gift Flowers &nbsp;·&nbsp;
                  </span>
                ))}
              </div>
            </div>



            {/* Main content */}
            <div className="!relative !z-[1] !px-6 md:!px-12 lg:!px-20">
              <div className="!flex !flex-col !gap-3 md:!gap-4 !py-6 md:!py-8 !max-w-screen-xl !mx-auto">

                {/* Label */}
                <div className="![font-family:'Manrope',sans-serif] !flex !items-center !gap-2.5 !text-[0.62rem] !font-bold !tracking-[0.16em] !uppercase !text-[#7c5c3e] !opacity-[0.85]">
                  <span className="!inline-block !w-[4px] !h-[4px] !rounded-full !bg-[#e8856a] !shrink-0" />
                  <span>Premium Floral E-Commerce</span>
                  <span className="!inline-block !w-[4px] !h-[4px] !rounded-full !bg-[#e8856a] !shrink-0" />
                  <span>Est. 2024</span>
                </div>

                {/* Headline + stats side by side on desktop */}
                <div className="!flex !flex-col lg:!flex-row lg:!items-end lg:!justify-between !gap-6 max-lg:!gap-2">
                  <h1 className="!m-0 !p-0 !flex !flex-col !leading-[1.15] !shrink-0">
                    <span className="!block !tracking-[-0.02em] !text-[#1a1a2e] ![font-family:'Burgundia',serif] !text-[clamp(2rem,4vw,5rem)]">
                      Where Every{" "}
                      <span className="!pb-1 !bg-[linear-gradient(135deg,#e8856a_0%,#d4587b_35%,#9b5de5_70%,#0096c7_100%)] ![background-size:200%_200%] !bg-clip-text !text-transparent ![animation:gradShift_5s_ease_infinite] !inline">Petal</span>
                    </span>
                    <span className="!block !tracking-[-0.02em] !text-[#1a1a2e] ![font-family:'Burgundia',serif] !text-[clamp(2rem,4vw,5rem)]">Tells a Story</span>
                  </h1>


                  <div className="flex flex-col gap-4">
                    {/* Description */}
                    <p className="![font-family:'Manrope',sans-serif] !m-0 !text-[0.88rem] md:!text-[0.95rem] !leading-[1.6]  !text-[#3d2b1f] !max-w-[480px] !opacity-80">
                      Curated blooms delivered fresh to your door. From lush seasonal bouquets to rare exotic arrangements — discover flowers that move you.
                    </p>

                    {/* Stats — desktop only */}
                    <div className=" !flex !flex-row !items-center !bg-[#1a1a2e] !rounded-2xl !py-3 !px-3 !shrink-0 !w-fit">
                      {[{ num: "500+", label: "Varieties" }, { num: "24h", label: "Delivery" }, { num: "100%", label: "Fresh" }, { num: "4.9", label: "Rated" }].map((s) => (
                        <div key={s.label} className="!flex !items-center">
                          <div className="!flex !flex-col !items-center !gap-[0.15rem] !px-4">
                            <span className="!text-white !text-[1.05rem] !font-bold">{s.num}</span>
                            <span className="![font-family:'Manrope',sans-serif] !text-[0.6rem] !font-semibold !tracking-[0.1em] !uppercase !text-[#8899aa]">{s.label}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>



              </div>
            </div>
          </motion.div>
        )}

      </AnimatePresence>
    </motion.div>
  );
}
