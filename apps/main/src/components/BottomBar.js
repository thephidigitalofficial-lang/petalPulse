import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/router";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Home, LayoutGrid, ShoppingBag, User, X, Grid2X2, Sparkles, Search, ArrowUp } from "lucide-react";
import { useGetCartQuery } from "@/store/services/cartApi";
import { openCart } from "@/store/slices/uiSlice";

/* ── tooltip ── */
function Tooltip({ label, children }) {
  const [show, setShow] = useState(false);
  return (
    <div
      className="!relative !flex !items-center !justify-center"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            key="tip"
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.85 }}
            transition={{ type: "spring", stiffness: 480, damping: 26 }}
            className="!absolute !bottom-[calc(100%+10px)] !left-1/2 !-translate-x-1/2 !pointer-events-none !z-[10001]"
          >
            <span className="!whitespace-nowrap !bg-neutral-900 !text-white !text-[0.62rem] !font-semibold !px-[10px] !py-[5px] !rounded-full !shadow-lg !tracking-wide">
              {label}
            </span>
            <span className="!absolute !top-full !left-1/2 !-translate-x-1/2 !block !w-0 !h-0" style={{ borderLeft: "5px solid transparent", borderRight: "5px solid transparent", borderTop: "5px solid #171717" }} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── badge ── */
function Badge({ children, bg = "#e8533a" }) {
  return (
    <span
      style={{ background: bg }}
      className="!absolute !-top-[5px] !-right-[6px] !text-white !text-[0.48rem] !font-black !w-[14px] !h-[14px] !rounded-full !flex !items-center !justify-center !leading-none !pointer-events-none !z-10"
    >
      {children}
    </span>
  );
}

/* ── shared indicator that slides between tabs ── */
const INDICATOR = (
  <motion.div
    layoutId="tab-indicator"
    className="!absolute !inset-y-[7px] !inset-x-[4px] !rounded-full !bg-[#92A31F]/[0.12]"
    transition={{ type: "spring", stiffness: 460, damping: 36 }}
  />
);

/* ── category icon tile ── */
function CatTile({ selected, emoji, image, label, onClick, dot }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      className="!flex !flex-col !items-center !bg-transparent !border-none !cursor-pointer  !relative"
    >
      <motion.div
        animate={selected ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={`!w-[72px] !h-[72px] !rounded-2xl !overflow-hidden !flex !items-center !justify-center !transition-all !duration-200 !border-2 ${selected ? "!bg-[#92A31F]/10 !border-[#92A31F]" : "!bg-neutral-100 !border-transparent"}`}
      >
        {image ? (
          <img src={image} alt={label} className="!w-full !h-full !object-cover" />
        ) : (
          <span className="!text-[2rem] !leading-none">{emoji}</span>
        )}
        {dot && (
          <span className={`!absolute !bottom-[3px] !right-[3px] !w-[7px] !h-[7px] !rounded-full !border !border-white !transition-colors !duration-200 ${selected ? "!bg-[#92A31F]" : "!bg-neutral-300"}`} />
        )}
      </motion.div>
      <span className={`!text-[0.75rem] !font-semibold !text-center !mt-[7px] !leading-tight !transition-colors !duration-150 ${selected ? "!text-[#92A31F]" : "!text-neutral-500"}`}>
        {label}
      </span>
    </motion.button>
  );
}

/* ── sub-category tile ── */
function SubTile({ selected, emoji, image, label, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      className="!flex !flex-col !items-center !bg-transparent !border-none !cursor-pointer !p-[0.35rem]"
    >
      <div className={`!w-[64px] !h-[64px] !rounded-xl !overflow-hidden !flex !items-center !justify-center !transition-all !duration-200 !border-2 ${selected ? "!bg-[#92A31F]/10 !border-[#92A31F]" : "!bg-neutral-100 !border-transparent"}`}>
        {image ? (
          <img src={image} alt={label} className="!w-full !h-full !object-cover" />
        ) : (
          <span className="!text-[1.6rem] !leading-none">{emoji}</span>
        )}
      </div>
      <span className={`!text-[0.72rem] !font-semibold !text-center !mt-1 !leading-tight !transition-colors !duration-150 ${selected ? "!text-[#92A31F]" : "!text-neutral-500"}`}>
        {label}
      </span>
    </motion.button>
  );
}

/* ── floating cart strip ── */
const CART_STRIP_COLOR = "var(--cart-strip-color, #D39DAB)";

function CartStrip({ cart, itemCount, onViewCart, aboveNav, fixedBottom, showScrollTop }) {
  const firstItem = cart?.items?.[0];
  const productImage = firstItem?.product?.images?.[0];
  const productName = firstItem?.product?.name;
  const total = cart?.totalAmount ?? 0;

  const bottomValue = fixedBottom !== undefined ? fixedBottom : (aboveNav ? 88 : 16);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, bottom: bottomValue }}
      exit={{ opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 38 }}
      style={{ bottom: bottomValue }}
      className="!fixed !left-1/2 !-translate-x-1/2 !w-[calc(100%-2rem)] !max-w-sm !z-[9997] !flex !items-center !gap-2"
    >
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={onViewCart}
        style={{ background: CART_STRIP_COLOR }}
        className="!flex-1 !min-w-0 !rounded-2xl !shadow-[0_8px_36px_rgba(0,0,0,0.16)] !flex !items-center !gap-3 !px-3 !py-[10px] !border-none !cursor-pointer"
      >
        {/* product thumbnail */}
        <div className="!shrink-0 !w-[46px] !h-[46px] !rounded-xl !overflow-hidden !bg-white/20 !flex !items-center !justify-center">
          {productImage ? (
            <img src={productImage} alt={productName} className="!w-full !h-full !object-cover" />
          ) : (
            <ShoppingBag size={20} className="!text-white" />
          )}
        </div>

        {/* info */}
        <div className="!flex-1 !min-w-0 !text-left">
          <p className="!text-[0.78rem] !font-bold !text-white !truncate !leading-tight">
            {productName ?? "Your Cart"}
          </p>
          <p className="!text-[0.65rem] !text-white/75 !font-medium !mt-[2px] !leading-none">
            {itemCount} {itemCount === 1 ? "item" : "items"} &middot; ₹{total.toFixed(0)}
          </p>
        </div>

        {/* CTA label */}
        <div className="!shrink-0 !flex !flex-col !items-end !gap-[2px]">
          <span className="!text-[0.72rem] !font-black !text-white !leading-none !whitespace-nowrap">View Cart</span>
          <span className="!text-[0.58rem] !font-semibold !text-white/75 !leading-none">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        </div>
      </motion.button>

      {/* Scroll-to-top circle — right of cart strip */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            key="scroll-top-cart"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            whileTap={{ scale: 0.82 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className="!shrink-0 !w-[54px] !h-[54px] !rounded-full !bg-[#D39DAB] !border-none !shadow-[0_8px_32px_rgba(211,157,171,0.35)] !flex !items-center !justify-center !cursor-pointer !text-white hover:!bg-[#c4849a] !transition-colors !duration-150"
          >
            <ArrowUp size={20} strokeWidth={1.9} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function BottomBar({
  categories = [],
  childrenMap = {},
  selectedParentIds = [],
  focusedParentId,
  activeCategories = [],
  onParentSelect,
  onChildSelect,
  onReset,
  isXPView = false,
  onToggleView,
  showViewToggle = false,
  showOnlyCart = false,
  cartBottomOffset,
  onSearchClick,
}) {
  const dispatch = useDispatch();
  const router = useRouter();
  const shouldReduce = useReducedMotion();
  const [catOpen, setCatOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      const delta = current - lastScrollY.current;
      if (Math.abs(delta) < 4) return;
      setNavVisible(delta < 0);
      setShowScrollTop(current > 320);
      lastScrollY.current = current;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const user = useSelector((state) => state.auth.user);
  const { data: cart } = useGetCartQuery(user?._id, { skip: !user?._id });
  const itemCount = cart?.items?.reduce((s, i) => s + i.quantity, 0) ?? 0;
  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : null;

  const activeChildren = focusedParentId ? (childrenMap[focusedParentId] || []) : [];
  const selectionCount = selectedParentIds.length + activeCategories.length;

  const activeTab =
    catOpen ? "categories"
      : router.pathname === "/profile" ? "profile"
        : router.pathname === "/" ? "home"
          : null;

  const handleParentClick = (catId) => { onParentSelect?.(catId); };
  const handleChildClick = (childId) => { onChildSelect?.(childId); };
  const handleAllClick = () => { onReset?.(); setCatOpen(false); };

  const containerVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
  };
  const iconVariants = {
    hidden: shouldReduce ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.7 },
    show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 420, damping: 22 } },
  };
  const panelVariants = {
    hidden: { y: "110%", opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 340, damping: 32 } },
    exit: { y: "110%", opacity: 0, transition: { duration: 0.22, ease: "easeIn" } },
  };

  const tabCls = (tab) =>
    `!relative !flex !flex-col !items-center !justify-center !flex-1 !h-full !bg-transparent !border-none !cursor-pointer !gap-[3px] !transition-colors !duration-150 ${activeTab === tab ? "!text-[#92A31F]" : "!text-neutral-600"}`;

  /* ── showOnlyCart mode: just the floating strip, nothing else ── */
  if (showOnlyCart) {
    return (
      <AnimatePresence>
        {itemCount > 0 && (
          <CartStrip
            key="cart-strip-only"
            cart={cart}
            itemCount={itemCount}
            onViewCart={() => dispatch(openCart())}
            aboveNav={false}
            fixedBottom={cartBottomOffset}
            showScrollTop={showScrollTop}
          />
        )}
      </AnimatePresence>
    );
  }

  return (
    <>
      {/* Overlay */}
      <AnimatePresence>
        {catOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCatOpen(false)}
            className="!fixed !inset-0 !bg-black/30 !z-[9996] !backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      {/* Category panel */}
      <AnimatePresence>
        {catOpen && (
          <motion.div
            key="catpanel"
            variants={panelVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            className="!fixed !bottom-[88px] !left-1/2 !-translate-x-1/2 !w-[calc(100%-2rem)] !max-w-lg !bg-white !rounded-3xl !shadow-[0_-2px_40px_rgba(0,0,0,0.13)] !z-[9998] !p-4 !max-h-[72vh] !overflow-y-auto"
          >
            <div className="!flex !items-center !justify-between !mb-5 p-2">
              <span className="!font-bold !text-[1.1rem] !text-neutral-800 !tracking-tight">Browse Categories</span>
              <motion.button
                whileTap={{ scale: 0.85, rotate: 90 }}
                transition={{ duration: 0.18 }}
                onClick={() => setCatOpen(false)}
                className="!bg-neutral-100 !border-none !cursor-pointer !text-neutral-400 !rounded-full !w-9 !h-9 !flex !items-center !justify-center hover:!bg-neutral-200 !transition-colors"
                aria-label="Close"
              >
                <X size={16} strokeWidth={2.5} />
              </motion.button>
            </div>

            <div className="!grid !grid-cols-3 !gap-y-3 !gap-x-2">
              <CatTile
                selected={selectedParentIds.length === 0 && activeCategories.length === 0}
                emoji="🌸"
                label="All"
                onClick={handleAllClick}
              />
              {categories.map((cat) => (
                <CatTile
                  key={cat._id}
                  selected={selectedParentIds.includes(cat._id)}
                  image={cat.image}
                  emoji="🌿"
                  label={cat.name}
                  dot={(childrenMap[cat._id] || []).length > 0}
                  onClick={() => handleParentClick(cat._id)}
                />
              ))}
            </div>

            <AnimatePresence>
              {activeChildren.length > 0 && (
                <motion.div
                  key="subcats"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: "easeInOut" }}
                  className="!overflow-hidden"
                >
                  <div className="!border-t !border-neutral-100 !mt-3 !pt-3">
                    <p className="!text-[0.72rem] !font-bold !text-neutral-400 !mb-2 !ml-[0.4rem] !uppercase !tracking-widest">
                      Subcategories
                    </p>
                    <div className="!grid !grid-cols-3 !gap-y-3 !gap-x-2">
                      <SubTile selected={activeCategories.length === 0} emoji="✦" label="All" onClick={() => onChildSelect?.(null)} />
                      {activeChildren.map((child) => (
                        <SubTile
                          key={child._id}
                          selected={activeCategories.includes(child._id)}
                          image={child.image}
                          emoji="🌿"
                          label={child.name}
                          onClick={() => handleChildClick(child._id)}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating cart strip — appears above nav when cart has items */}
      <AnimatePresence>
        {itemCount > 0 && (
          <CartStrip
            key="cart-strip"
            cart={cart}
            itemCount={itemCount}
            onViewCart={() => { setCatOpen(false); dispatch(openCart()); }}
            aboveNav={navVisible}
            showScrollTop={showScrollTop}
          />
        )}
      </AnimatePresence>

      {/* Standalone scroll-to-top — shown when cart is empty */}
      <AnimatePresence>
        {itemCount === 0 && showScrollTop && (
          <motion.button
            key="scroll-top-solo"
            initial={{ opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 10 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            whileTap={{ scale: 0.82 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll to top"
            className="!fixed !right-4 !z-[9997] !w-[54px] !h-[54px] !rounded-full !bg-[#D39DAB] !border-none !shadow-[0_8px_32px_rgba(211,157,171,0.35)] !flex !items-center !justify-center !cursor-pointer !text-white hover:!bg-[#c4849a] !transition-colors !duration-150"
            style={{ bottom: navVisible ? 88 : 16 }}
          >
            <ArrowUp size={20} strokeWidth={1.9} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Bottom bar row: [nav pill]  [view-toggle pill] */}
      <motion.div
        animate={{ y: navVisible ? 0 : 100, opacity: navVisible ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 38 }}
        className="!fixed !bottom-4 !left-1/2 !-translate-x-1/2 !z-[9999] !flex !items-center !gap-2 !w-[calc(100%-2rem)] !max-w-sm"
      >

        {/* ── Main nav pill ── */}
        <motion.nav
          initial="hidden"
          key={showViewToggle}
          animate="show"
          variants={containerVariants}
          style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          className="!relative !flex-1 !bg-white !rounded-full !shadow-[0_8px_40px_rgba(0,0,0,0.13)] !flex !items-center !px-1 !h-[62px] !border !border-neutral-100/80"
        >
          {/* Home — hidden on home page only when XP view is active (Categories takes its slot) */}
          {!(router.pathname === "/" && isXPView) && (
            <motion.button
              variants={iconVariants}
              whileTap={{ scale: 0.88 }}
              onClick={() => { setCatOpen(false); router.push("/"); }}
              aria-label="Home"
              className={tabCls("home")}
            >
              <motion.div
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, ease: "backOut" }}
              >
                <Home size={21} strokeWidth={1.9} fill="none" />
              </motion.div>
              <span className="!text-[0.56rem] !font-semibold !leading-none">Home</span>
            </motion.button>
          )}


          {/* Categories — hidden off home page */}
          {isXPView && router.pathname === "/" && (
            <motion.button
              variants={iconVariants}
              whileTap={{ scale: 0.88 }}
              onClick={() => setCatOpen((v) => !v)}
              aria-label="Categories"
              className={tabCls("categories")}
            >
              {activeTab === "categories" && INDICATOR}
              <motion.div
                className="!relative"
                animate={catOpen ? { rotate: [0, -10, 10, 0], scale: [1, 1.18, 1] } : { rotate: 0, scale: 1 }}
                transition={{ duration: 0.38, ease: "easeOut" }}
              >
                <LayoutGrid size={21} strokeWidth={1.9} fill={activeTab === "categories" ? "currentColor" : "none"} fillOpacity={activeTab === "categories" ? 0.18 : 0} />
                {selectionCount > 0 && <Badge bg="#92A31F">{selectionCount > 9 ? "9+" : selectionCount}</Badge>}
              </motion.div>
              <span className="!text-[0.56rem] !font-semibold !leading-none">Categories</span>
            </motion.button>
          )}

          {/* Search */}
          <motion.button
            variants={iconVariants}
            whileTap={{ scale: 0.88 }}
            onClick={() => {
              setCatOpen(false);
              if (onSearchClick) {
                onSearchClick();
              } else {
                router.push("/?focusSearch=1");
              }
            }}
            aria-label="Search"
            className={tabCls(null)}
          >
            <Search size={21} strokeWidth={1.9} />
            <span className="!text-[0.56rem] !font-semibold !leading-none">Search</span>
          </motion.button>

          {/* Profile */}
          <motion.button
            variants={iconVariants}
            whileTap={{ scale: 0.88 }}
            onClick={() => { setCatOpen(false); router.push("/profile"); }}
            aria-label="Profile"
            className={tabCls("profile")}
          >
            {activeTab === "profile" && INDICATOR}
            <motion.div
              animate={activeTab === "profile" ? { scale: [1, 1.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.3, ease: "backOut" }}
            >
              {initials ? (
                <span className={`!w-[23px] !h-[23px] !rounded-full !text-white !text-[0.48rem] !font-black !flex !items-center !justify-center !tracking-wide !leading-none !shadow-sm !transition-colors !duration-150 ${activeTab === "profile" ? "!bg-[#92A31F]" : "!bg-neutral-500"}`}>
                  {initials}
                </span>
              ) : (
                <User size={21} strokeWidth={1.9} fill={activeTab === "profile" ? "currentColor" : "none"} fillOpacity={activeTab === "profile" ? 0.18 : 0} />
              )}
            </motion.div>
            <span className="!text-[0.56rem] !font-semibold !leading-none">Profile</span>
          </motion.button>
        </motion.nav>

        {/* ── View-toggle pill (right of nav) ── */}
        <AnimatePresence>
          {showViewToggle && (
            <Tooltip label={isXPView ? "Grid View" : "Experience View"}>
              <motion.button
                key="view-toggle"
                initial={{ opacity: 0, scale: 0.6, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.6, y: 16 }}
                transition={{ type: "spring", stiffness: 420, damping: 24, delay: 0.4 }}
                whileTap={{ scale: 0.82 }}
                onClick={onToggleView}
                aria-label={isXPView ? "Switch to grid view" : "Switch to experience view"}
                className="!shrink-0 !w-[54px] !h-[54px] !rounded-full !bg-[#D39DAB] !border !border-[#D39DAB] !shadow-[0_8px_32px_rgba(211,157,171,0.35)] !flex !items-center !justify-center !cursor-pointer !text-white hover:!bg-[#c4849a] !transition-colors !duration-150"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isXPView ? "xp" : "grid"}
                    initial={{ rotate: -70, opacity: 0, scale: 0.3 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 70, opacity: 0, scale: 0.3 }}
                    transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  >
                    {isXPView ? <Grid2X2 size={20} strokeWidth={1.9} /> : <Sparkles size={20} strokeWidth={1.9} />}
                  </motion.div>
                </AnimatePresence>
              </motion.button>
            </Tooltip>
          )}
        </AnimatePresence>

      </motion.div>
    </>
  );
}
