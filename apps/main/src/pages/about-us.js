import Head from "next/head";
import { useRouter } from "next/router";
import Navbar from "@/components/Navbar";
import BottomBar from "@/components/BottomBar";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  ChevronLeft,
  Leaf,
  Heart,
  Sparkles,
  Clock,
  Award,
  Users,
  Truck,
  Scissors,
  Sun,
  Recycle,
  MapPin,
  Star,
  Quote,
  ArrowRight,
} from "lucide-react";

/* ── Shared motion variants ─────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = { show: { transition: { staggerChildren: 0.12 } } };
const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.8, ease: "easeOut" } },
};

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function RevealGroup({ children, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      variants={stagger}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── Data ───────────────────────────────────── */
const VALUES = [
  { Icon: Leaf, color: "#92A31F", bg: "#92A31F18", title: "Farm Fresh, Always", body: "We skip the middlemen. Every bloom is sourced directly from trusted local farms who share our obsession with quality. When you unbox a PetalPulse arrangement, you're holding flowers that were still in the soil days ago." },
  { Icon: Heart, color: "#e8533a", bg: "#e8533a18", title: "Crafted with Intention", body: "Our florists don't just assemble flowers — they design emotions. Each arrangement is a conversation between texture, color, and fragrance, handbuilt to carry exactly the feeling you want to send." },
  { Icon: Clock, color: "#D39DAB", bg: "#D39DAB18", title: "Reliable, Every Time", body: "A late birthday bouquet misses the moment entirely. We've built our logistics around one promise: your flowers arrive when you need them. Same-day, next-day, or scheduled — we show up." },
  { Icon: Award, color: "#f0a500", bg: "#f0a50018", title: "Uncompromising Quality", body: "Every stem passes a hands-on quality check before it leaves our studio. We cull more than most shops would ever admit to — because a wilted petal has no place in something meant to express love." },
  { Icon: Recycle, color: "#4CAF50", bg: "#4CAF5018", title: "Sustainably Conscious", body: "We use minimal plastic packaging, compostable wraps, and seasonal blooms wherever possible. Growing beautiful flowers shouldn't come at the cost of the planet they grow on." },
  { Icon: MapPin, color: "#9C27B0", bg: "#9C27B018", title: "Rooted Locally", body: "We are proudly Bengaluru-born. We work with local flower markets, employ neighborhood florists, and deliver within the city we love." },
];

const PROCESS = [
  { Icon: Sun, step: "01", title: "Sourced at Dawn", body: "Our buyers are at the market before 5am, handpicking stems that are at peak bloom — not those that merely look good under fluorescent lights." },
  { Icon: Scissors, step: "02", title: "Designed with Care", body: "Back in our Bengaluru studio, our florists condition, arrange, and style each piece from scratch. No templates. No shortcuts. Just craft." },
  { Icon: Truck, step: "03", title: "Delivered with Intention", body: "Our delivery partners handle every order like it's going to someone they love — because someone they love probably ordered from us too." },
];

const TESTIMONIALS = [
  { name: "Priya S.", location: "Indiranagar", text: "I've ordered from PetalPulse for every anniversary for three years. The flowers are always jaw-dropping, but what keeps me coming back is how it feels like they actually care.", stars: 5 },
  { name: "Rahul M.", location: "Koramangala", text: "I ordered an emergency bouquet at 7am on a Monday. It arrived at 10am, perfectly arranged. I don't know how they do it, but I'm never going anywhere else.", stars: 5 },
  { name: "Ananya K.", location: "HSR Layout", text: "The white orchid arrangement I sent my mother made her cry happy tears. She said it looked like something from a five-star hotel. That's PetalPulse.", stars: 5 },
];

/* ── Page ───────────────────────────────────── */
export default function AboutUsPage() {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>About Us — PetalPulse</title>
        <meta name="description" content="The PetalPulse story — how a kitchen table, a bucket of roses, and one obsession became Bengaluru's favourite flower studio." />
      </Head>

      <div className="!min-h-screen !bg-[#f5f3f0] !font-[Manrope,sans-serif] !overflow-x-hidden">
        <Navbar />

        {/* ── BACK ───────────────────────────────── */}
        <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8 !pt-5">
          <button
            onClick={() => router.back()}
            className="!flex !items-center !gap-1.5 !text-[#999] !text-[0.78rem] !font-semibold !bg-transparent !border-none !cursor-pointer !p-0 hover:!text-[#555] !transition-colors"
          >
            <ChevronLeft size={15} strokeWidth={2.5} />
            Back
          </button>
        </div>

        {/* ════════════════════════════════════════
            CHAPTER 0 — CINEMATIC HERO
        ════════════════════════════════════════ */}
        <section className="!relative !bg-[#121212] !overflow-hidden !mt-4 !mx-3 sm:!mx-6 !rounded-3xl" style={{ minHeight: "88vh" }}>
          {/* Gradient orbs */}
          <div className="!absolute !inset-0 !pointer-events-none">
            <div className="!absolute !top-[-10%] !left-[-5%] !w-[55%] !h-[70%] !rounded-full !opacity-[0.18]" style={{ background: "radial-gradient(circle, #92A31F 0%, transparent 70%)", filter: "blur(60px)" }} />
            <div className="!absolute !bottom-[-10%] !right-[-5%] !w-[50%] !h-[60%] !rounded-full !opacity-[0.15]" style={{ background: "radial-gradient(circle, #D39DAB 0%, transparent 70%)", filter: "blur(70px)" }} />
            <div className="!absolute !top-[40%] !right-[20%] !w-[25%] !h-[30%] !rounded-full !opacity-[0.1]" style={{ background: "radial-gradient(circle, #f0a500 0%, transparent 70%)", filter: "blur(50px)" }} />
          </div>

          {/* Grid texture overlay */}
          <div className="!absolute !inset-0 !pointer-events-none !opacity-[0.025]"
            style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "60px 60px" }} />

          <div className="!relative !z-10 !px-6 sm:!px-12 !pt-16 !pb-20 !flex !flex-col !justify-between" style={{ minHeight: "88vh" }}>
            {/* Label */}
            <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="!flex !items-center !gap-2">
              <Sparkles size={11} className="!text-[#92A31F]" />
              <span className="!text-[0.6rem] !font-bold !uppercase !tracking-[0.2em] !text-[#92A31F]">Est. 2019 &bull; Bengaluru</span>
            </motion.div>

            {/* Main title */}
            <div className="!flex-1 !flex !flex-col !justify-center !py-10">
              <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}>
                <h1 style={{ fontFamily: "Burgundia, serif", lineHeight: 1.0, letterSpacing: "-0.01em" }}
                  className="!text-white !text-[clamp(3rem,9vw,7.5rem)]">
                  A Love Letter
                  <br />
                  <span className="!text-[#92A31F]">to Flowers.</span>
                </h1>
              </motion.div>

              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.75 }}
                className="!text-neutral-400 !text-[0.95rem] sm:!text-[1.05rem] !leading-relaxed !max-w-[480px] !mt-6 !font-[Manrope,sans-serif]">
                PetalPulse was born from one stubborn belief — that flowers aren't just for grand gestures. They're for any moment worth making beautiful. Even a Tuesday.
              </motion.p>
            </div>

            {/* Bottom row */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 1 }}
              className="!flex !flex-wrap !items-end !justify-between !gap-6">
              <div className="!flex !gap-6 sm:!gap-10">
                {[["50K+", "Customers"], ["200+", "Varieties"], ["5+", "Years"], ["98%", "On Time"]].map(([v, l]) => (
                  <div key={l}>
                    <p style={{}} className="!text-white !text-[clamp(1.5rem,4vw,2.4rem)] !leading-none">{v}</p>
                    <p className="!text-neutral-500 !text-[0.65rem] !font-semibold !uppercase !tracking-wider !mt-1">{l}</p>
                  </div>
                ))}
              </div>
              {/* Scroll hint */}
              <div className="!flex !items-center !gap-2 !text-neutral-600 !text-[0.65rem] !uppercase !tracking-widest !font-semibold">
                <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  className="!w-px !h-8 !bg-neutral-600" />
                Scroll to explore
              </div>
            </motion.div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CHAPTER 1 — HOW IT BEGAN
        ════════════════════════════════════════ */}
        <section className="!relative !bg-[#f5f3f0] !overflow-hidden !py-20 sm:!py-28">
          {/* Ghost chapter number */}
          <div className="!absolute !top-4 !right-[-2%] !select-none !pointer-events-none !leading-none !text-[#1a1a1a04]"
            style={{ fontFamily: "Burgundia, serif", fontSize: "clamp(8rem,22vw,20rem)", fontWeight: 900 }}>01</div>

          <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8">
            <Reveal>
              <p className="!text-[0.6rem] !font-bold !uppercase !tracking-[0.2em] !text-[#D39DAB] !mb-3">Chapter One</p>
              <h2 style={{ fontWeight: 500 }} className="!text-[#1a1a1a] !text-[clamp(2rem,5vw,3.8rem)] !leading-[1.1] !mb-10 !max-w-[700px]">
                A Kitchen Table, a Bucket of Roses,&nbsp;and a Dream
              </h2>
            </Reveal>

            <div className="!grid sm:!grid-cols-2 !gap-10 sm:!gap-16">
              {/* Story text */}
              <RevealGroup className="!space-y-5">
                {[
                  "Our founder, Meera, spent years watching people settle for wilted grocery-store bouquets for the moments that mattered most. She was a self-taught florist who spent every weekend studying arrangement techniques, haunting flower markets at 4am, and gifting arrangements to neighbors just to get better.",
                  "In 2019, with a rented cold storage unit and a second-hand delivery bike, she launched PetalPulse from her apartment in Koramangala.",
                  "Word spread fast — not through ads, but through people who received a PetalPulse arrangement and couldn't stop talking about it. Within a year, the apartment gave way to a proper studio. The single bike became a fleet. The solo florist became a team of twelve.",
                ].map((text, i) => (
                  <motion.p key={i} variants={fadeUp} className="!text-[#555] !text-[0.9rem] sm:!text-[0.975rem] !leading-relaxed">{text}</motion.p>
                ))}
              </RevealGroup>

              {/* Pull quote side */}
              <div className="!flex !flex-col !justify-center">
                <Reveal delay={0.2}>
                  <div className="!relative !pl-7" style={{ borderLeft: "3px solid #D39DAB" }}>
                    <Quote size={24} className="!text-[#D39DAB] !mb-4 !opacity-60" />
                    <p style={{}} className="!text-[#1a1a1a] !text-[clamp(1.4rem,3.5vw,2.2rem)] !leading-[1.25] !italic">
                      Flowers pulse. They open and close, breathe, and age beautifully. They deserve a name that's alive.
                    </p>
                    <p className="!text-[#D39DAB] !text-[0.72rem] !font-bold !uppercase !tracking-widest !mt-5">— Meera, Founder</p>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CHAPTER 2 — THE MISSION (dark break)
        ════════════════════════════════════════ */}
        <section className="!relative !bg-[#1a1a1a] !overflow-hidden !py-20 sm:!py-28">
          <div className="!absolute !inset-0 !pointer-events-none">
            <div className="!absolute !top-0 !left-[30%] !w-[40%] !h-full !opacity-[0.06]"
              style={{ background: "radial-gradient(ellipse, #92A31F 0%, transparent 70%)" }} />
          </div>

          {/* Ghost number */}
          <div className="!absolute !top-2 !left-[-2%] !select-none !pointer-events-none !leading-none"
            style={{ fontFamily: "Burgundia, serif", fontSize: "clamp(8rem,22vw,20rem)", fontWeight: 900, color: "#ffffff03" }}>02</div>

          <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8 !relative !z-10">
            <Reveal>
              <p className="!text-[0.6rem] !font-bold !uppercase !tracking-[0.2em] !text-[#92A31F] !mb-4">Chapter Two</p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 style={{}} className="!text-white !text-[clamp(2rem,5vw,3.8rem)] !leading-[1.1] !mb-8 !max-w-[700px]">
                Make Every Occasion<br />
                <span className="!text-[#92A31F]">Worth Remembering</span>
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="!text-neutral-400 !text-[0.95rem] sm:!text-[1.05rem] !leading-relaxed !max-w-[560px]">
                We believe no occasion is too small to celebrate with flowers. A grand wedding. A heartfelt apology. A job promotion. Or simply Tuesday — PetalPulse is here to help you say it beautifully, faster, fresher, and more thoughtfully arranged than you'd expect at any price point.
              </p>
            </Reveal>

            {/* Big stat strip */}
            <div className="!mt-16 !grid !grid-cols-2 sm:!grid-cols-4 !gap-px !bg-white/[0.06] !rounded-2xl !overflow-hidden">
              {[["50K+", "Happy Customers"], ["200+", "Flower Varieties"], ["5+", "Years of Blooming"], ["98%", "On-Time Delivery"]].map(([val, label]) => (
                <Reveal key={label}>
                  <div className="!bg-[#1a1a1a] !px-6 !py-8 !text-center">
                    <p style={{}} className="!text-white !text-[clamp(2rem,5vw,3.2rem)] !leading-none !mb-2">{val}</p>
                    <p className="!text-neutral-500 !text-[0.65rem] !font-bold !uppercase !tracking-wider">{label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CHAPTER 3 — FROM FIELD TO DOOR
        ════════════════════════════════════════ */}
        <section className="!relative !bg-[#f5f3f0] !overflow-hidden !py-20 sm:!py-28">
          <div className="!absolute !bottom-0 !right-[-2%] !select-none !pointer-events-none !leading-none"
            style={{ fontFamily: "Burgundia, serif", fontSize: "clamp(8rem,22vw,20rem)", fontWeight: 900, color: "#1a1a1a04" }}>03</div>

          <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8">
            <Reveal>
              <p className="!text-[0.6rem] !font-bold !uppercase !tracking-[0.2em] !text-neutral-400 !mb-3">Chapter Three</p>
              <h2 className="!text-[#1a1a1a] !font-bold !text-[clamp(2rem,5vw,3.8rem)] !leading-[1.1] !mb-14">
                From Field<br /><span className="!text-[#92A31F]">to Your Front Door</span>
              </h2>
            </Reveal>

            <div className="!space-y-0">
              {PROCESS.map(({ Icon, step, title, body }, i) => (
                <Reveal key={step} delay={i * 0.12}>
                  <div className="!grid sm:!grid-cols-[auto_1fr] !gap-6 sm:!gap-10 !py-10 !relative"
                    style={{ borderBottom: i < PROCESS.length - 1 ? "1px solid #e0ddd8" : "none" }}>
                    {/* Step number + icon */}
                    <div className="!flex sm:!flex-col !items-start sm:!items-center !gap-4">
                      <div className="!w-12 !h-12 !rounded-2xl !flex !items-center !justify-center !bg-[#92A31F18]">
                        <Icon size={20} strokeWidth={1.7} className="!text-[#92A31F]" />
                      </div>
                      <p style={{}} className="!text-[#92A31F] !text-[2.5rem] sm:!text-[3.5rem] !leading-none !font-black !opacity-30">{step}</p>
                    </div>
                    {/* Content */}
                    <div className="!flex !flex-col !justify-center">
                      <h3 className="!text-[#1a1a1a] !text-[1.15rem] sm:!text-[1.4rem] !font-extrabold !mb-2 !leading-snug">{title}</h3>
                      <p className="!text-[#666] !text-[0.875rem] sm:!text-[0.95rem] !leading-relaxed !max-w-[520px]">{body}</p>
                    </div>
                    {/* Big background number */}
                    <div className="!hidden sm:!block !absolute !right-0 !top-1/2 !-translate-y-1/2 !select-none !pointer-events-none !leading-none !opacity-[0.035]"
                      style={{ fontFamily: "Burgundia, serif", fontSize: "clamp(4rem,10vw,9rem)", fontWeight: 900, color: "#1a1a1a" }}>{step}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CHAPTER 4 — WHAT WE STAND FOR
        ════════════════════════════════════════ */}
        <section className="!relative !bg-[#1a1a1a] !overflow-hidden !py-20 sm:!py-28">
          <div className="!absolute !inset-0 !pointer-events-none">
            <div className="!absolute !bottom-0 !right-[10%] !w-[40%] !h-[60%] !opacity-[0.07]"
              style={{ background: "radial-gradient(ellipse, #D39DAB 0%, transparent 70%)" }} />
          </div>

          <div className="!absolute !top-2 !right-[-2%] !select-none !pointer-events-none !leading-none"
            style={{ fontFamily: "Burgundia, serif", fontSize: "clamp(8rem,22vw,20rem)", fontWeight: 900, color: "#ffffff03" }}>04</div>

          <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8 !relative !z-10">
            <Reveal>
              <p className="!text-[0.6rem] !font-bold !uppercase !tracking-[0.2em] !text-[#D39DAB] !mb-3">Chapter Four</p>
              <h2 style={{}} className="!text-white !text-[clamp(2rem,5vw,3.8rem)] !leading-[1.1] !mb-12">
                What We<br /><span className="!text-[#D39DAB]">Stand For</span>
              </h2>
            </Reveal>

            <div className="!grid sm:!grid-cols-2 !gap-5">
              {VALUES.map(({ Icon, color, bg, title, body }, i) => (
                <Reveal key={title} delay={i * 0.08}>
                  <div className="!rounded-2xl !p-6 !flex !gap-4 !transition-all !duration-300 hover:!scale-[1.01]"
                    style={{ background: "#ffffff08", border: "1px solid #ffffff0a" }}>
                    <div className="!shrink-0 !w-10 !h-10 !rounded-xl !flex !items-center !justify-center"
                      style={{ background: bg }}>
                      <Icon size={18} strokeWidth={1.8} style={{ color }} />
                    </div>
                    <div>
                      <h3 className="!text-white !text-[0.95rem] !font-extrabold !mb-1.5">{title}</h3>
                      <p className="!text-neutral-400 !text-[0.8rem] !leading-relaxed">{body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CHAPTER 5 — PLANET
        ════════════════════════════════════════ */}
        <section className="!relative !overflow-hidden !py-20 sm:!py-28" style={{ background: "linear-gradient(135deg, #2d3a0f 0%, #1e2a0a 100%)" }}>
          <div className="!absolute !inset-0 !pointer-events-none">
            <div className="!absolute !top-0 !left-0 !w-[60%] !h-full !opacity-[0.15]"
              style={{ background: "radial-gradient(ellipse at top left, #92A31F 0%, transparent 60%)" }} />
          </div>

          <div className="!absolute !bottom-2 !left-[-2%] !select-none !pointer-events-none !leading-none"
            style={{ fontFamily: "Burgundia, serif", fontSize: "clamp(8rem,22vw,20rem)", fontWeight: 900, color: "#ffffff03" }}>05</div>

          <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8 !relative !z-10">
            <Reveal>
              <p className="!text-[0.6rem] !font-bold !uppercase !tracking-[0.2em] !text-[#92A31F] !mb-3">Chapter Five</p>
              <h2 style={{}} className="!text-white !text-[clamp(2rem,5vw,3.8rem)] !leading-[1.1] !mb-5">
                Beautiful Flowers<br />Shouldn't Cost the Earth
              </h2>
              <p className="!text-[#a5b87a] !text-[0.95rem] !leading-relaxed !max-w-[500px] !mb-12">
                We are sustainably obsessed. Every decision — from how we source to how we wrap — is made with the planet in mind.
              </p>
            </Reveal>

            <RevealGroup className="!grid sm:!grid-cols-3 !gap-6">
              {[
                { label: "Compostable Packaging", body: "All wraps and inserts are plastic-free and designed to break down naturally.", num: "100%" },
                { label: "Seasonal Blooms First", body: "We prioritize what's naturally in season, reducing emissions from cold-chain imports.", num: "80%" },
                { label: "Zero Waste Studio", body: "Trimmed stems and unsold flowers are composted or donated to community gardens.", num: "0kg" },
              ].map(({ label, body, num }) => (
                <motion.div key={label} variants={fadeUp}
                  className="!rounded-2xl !p-7" style={{ background: "#ffffff08", border: "1px solid #92A31F22" }}>
                  <p style={{}} className="!text-[#92A31F] !text-[2.8rem] !leading-none !mb-3">{num}</p>
                  <p className="!text-white !text-[0.9rem] !font-bold !mb-2">{label}</p>
                  <p className="!text-[#8a9e60] !text-[0.78rem] !leading-relaxed">{body}</p>
                </motion.div>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CHAPTER 6 — TESTIMONIALS
        ════════════════════════════════════════ */}
        <section className="!relative !bg-[#f5f3f0] !overflow-hidden !py-20 sm:!py-28">
          <div className="!absolute !top-2 !right-[-2%] !select-none !pointer-events-none !leading-none"
            style={{ fontFamily: "Burgundia, serif", fontSize: "clamp(8rem,22vw,20rem)", fontWeight: 900, color: "#1a1a1a04" }}>06</div>

          <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8">
            <Reveal>
              <p className="!text-[0.6rem] !font-bold !uppercase !tracking-[0.2em] !text-neutral-400 !mb-3">Chapter Six</p>
              <h2 style={{}} className=" !font-semibold !text-[#1a1a1a] !text-[clamp(2rem,5vw,3.8rem)] !leading-[1.1] !mb-14">
                Heard from<br /><span className="!text-[#D39DAB]">Our People</span>
              </h2>
            </Reveal>

            <div className="!space-y-6">
              {TESTIMONIALS.map(({ name, location, text, stars }, i) => (
                <Reveal key={name} delay={i * 0.1}>
                  <div className="!rounded-2xl !bg-white !p-8 sm:!p-10 !shadow-[0_2px_24px_rgba(0,0,0,0.05)] !flex !flex-col sm:!flex-row !gap-6 sm:!gap-10 !items-start">
                    {/* Quote mark + stars */}
                    <div className="!shrink-0 !flex !flex-col !items-start !gap-3">
                      <Quote size={32} strokeWidth={1.5} className="!text-[#D39DAB] !opacity-50" />
                      <div className="!flex !gap-1">
                        {Array.from({ length: stars }).map((_, j) => (
                          <Star key={j} size={12} fill="#f0a500" strokeWidth={0} />
                        ))}
                      </div>
                    </div>
                    {/* Text */}
                    <div className="!flex-1">
                      <p style={{}} className="!text-[#1a1a1a] !text-[clamp(1.1rem,2.5vw,1.5rem)] !leading-[1.4] !mb-5 !italic">&ldquo;{text}&rdquo;</p>
                      <div className="!flex !items-center !gap-3">
                        <div className="!w-8 !h-px !bg-[#D39DAB]" />
                        <div>
                          <p className="!text-[#1a1a1a] !text-[0.85rem] !font-extrabold">{name}</p>
                          <p className="!text-[#999] !text-[0.72rem]">{location}, Bengaluru</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CHAPTER 7 — THE PROMISE (dark)
        ════════════════════════════════════════ */}
        <section className="!relative !bg-[#121212] !overflow-hidden !py-20 sm:!py-28">
          <div className="!absolute !inset-0 !pointer-events-none">
            <div className="!absolute !top-0 !left-0 !w-[50%] !h-full !opacity-[0.1]"
              style={{ background: "radial-gradient(ellipse at top left, #92A31F 0%, transparent 60%)" }} />
            <div className="!absolute !bottom-0 !right-0 !w-[45%] !h-[70%] !opacity-[0.08]"
              style={{ background: "radial-gradient(ellipse at bottom right, #D39DAB 0%, transparent 60%)" }} />
          </div>

          <div className="!absolute !bottom-0 !left-[-2%] !select-none !pointer-events-none !leading-none"
            style={{ fontFamily: "Burgundia, serif", fontSize: "clamp(8rem,22vw,20rem)", fontWeight: 900, color: "#ffffff03" }}>07</div>

          <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8 !relative !z-10">
            <Reveal>
              <p className="!text-[0.6rem] !font-bold !uppercase !tracking-[0.2em] !text-[#92A31F] !mb-4">Chapter Seven</p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 style={{}} className="!text-white !text-[clamp(2.4rem,6vw,5rem)] !leading-[1.05] !mb-8 !max-w-[700px]">
                If It&apos;s Not Perfect,<br />
                <span className="!text-[#92A31F]">We Make It Right.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="!text-neutral-400 !text-[0.95rem] sm:!text-[1.05rem] !leading-relaxed !max-w-[520px] !mb-10">
                Every PetalPulse order is backed by our freshness guarantee. If your blooms arrive damaged, wilted, or not as described — we&apos;ll send a replacement or refund you, no questions, no hassle. Because trust is the only thing we value more than flowers.
              </p>
            </Reveal>

            {/* Guarantee badges */}
            <RevealGroup className="!flex !flex-wrap !gap-3">
              {["Freshness Guaranteed", "Same-Day Replacement", "No-Hassle Refund", "Direct Farmer Sourced"].map((badge) => (
                <motion.div key={badge} variants={fadeUp}
                  className="!rounded-full !px-5 !py-2 !text-[0.72rem] !font-bold !text-[#92A31F] !uppercase !tracking-wider"
                  style={{ border: "1px solid #92A31F40", background: "#92A31F0c" }}>
                  {badge}
                </motion.div>
              ))}
            </RevealGroup>
          </div>
        </section>

        {/* ════════════════════════════════════════
            CHAPTER 8 — CTA / TEAM
        ════════════════════════════════════════ */}
        <section className="!relative !overflow-hidden !py-20 sm:!py-28" style={{ background: "#f5f3f0" }}>
          <div className="!max-w-[1100px] !mx-auto !px-5 sm:!px-8">
            <div className="!rounded-3xl !overflow-hidden !relative"
              style={{ background: "linear-gradient(135deg, #92A31F14 0%, #D39DAB14 100%)", border: "1px solid #92A31F20" }}>
              {/* Orbs inside card */}
              <div className="!absolute !top-[-20%] !right-[-5%] !w-[40%] !h-[140%] !pointer-events-none"
                style={{ background: "radial-gradient(ellipse, #D39DAB18 0%, transparent 70%)" }} />
              <div className="!absolute !bottom-[-20%] !left-[-5%] !w-[35%] !h-[140%] !pointer-events-none"
                style={{ background: "radial-gradient(ellipse, #92A31F18 0%, transparent 70%)" }} />

              <div className="!relative !z-10 !px-8 sm:!px-14 !py-14 sm:!py-16">
                <Reveal>
                  <div className="!w-12 !h-12 !rounded-2xl !bg-[#92A31F1a] !flex !items-center !justify-center !mb-6">
                    <Users size={22} strokeWidth={1.7} className="!text-[#92A31F]" />
                  </div>
                </Reveal>
                <Reveal delay={0.1}>
                  <h2 style={{}} className="!text-[#1a1a1a] !text-[clamp(2rem,4.5vw,3.4rem)] !leading-[1.1] !mb-5 !max-w-[600px]">
                    Meet the Hands Behind Every Bloom
                  </h2>
                </Reveal>
                <Reveal delay={0.2}>
                  <p className="!text-[#666] !text-[0.9rem] sm:!text-[1rem] !leading-relaxed !max-w-[500px] !mb-8">
                    Our team of florists, designers, and delivery partners show up every single day with one goal: to make someone&apos;s day a little more beautiful. They are the reason PetalPulse works — not the brand, not the website.
                  </p>
                </Reveal>
                <Reveal delay={0.3}>
                  <a href="/contact-us"
                    className="!inline-flex !items-center !gap-2.5 !bg-[#92A31F] !text-white !text-[0.82rem] !font-bold !px-8 !py-3.5 !rounded-full hover:!bg-[#7a8a18] !transition-colors !duration-200 !no-underline">
                    Say Hello <ArrowRight size={14} strokeWidth={2.5} />
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        <BottomBar />
      </div>
    </>
  );
}
