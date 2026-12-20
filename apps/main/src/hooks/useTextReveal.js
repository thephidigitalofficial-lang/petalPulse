import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function splitIntoWords(el) {
  const text = el.innerHTML;
  const words = text.split(/(\s+)/);
  el.innerHTML = words
    // .map((w) => (w.trim() ? `<span class="split-word" style="display:inline-block;overflow:hidden;vertical-align:top"><span class="split-word-inner" style="display:inline-block;transform:translateY(100%)">${w}</span></span>` : w))
    .join("");
  return el.querySelectorAll(".split-word-inner");
}

export default function useTextReveal(containerRef) {
  useEffect(() => {

    const container = containerRef?.current ?? document;
    const kills = [];

    // Headings
    container.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((el) => {
      if (el.closest("[data-splittext='false']")) { el.style.opacity = 1; return; }
      el.style.opacity = 0;
      const words = splitIntoWords(el);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 85%", end: "top 85%" },
      });
      tl.set(el, { opacity: 1 });
      tl.fromTo(words, { y: "100%" }, { y: "0%", duration: 1.5, stagger: 0.03, ease: "power4.out" });
      kills.push(tl.scrollTrigger);
    });

    // Large text sizes
    const textSizes = [".text-size-16px", ".text-size-20px", ".text-size-24px", ".text-size-32px", ".text-size-40px", ".text-size-48px"].join(",");
    container.querySelectorAll(textSizes).forEach((el) => {
      if (el.closest("[data-splittext='false']")) { el.style.opacity = 1; return; }
      const words = splitIntoWords(el);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 85%", end: "top 85%" },
      });
      tl.fromTo(words, { y: "100%" }, { y: "0%", duration: 1.2, stagger: 0.01, ease: "power4.out" });
      kills.push(tl.scrollTrigger);
    });

    // Paragraphs
    container.querySelectorAll("p.text-size-18px, p:not([class*='text-size-'])").forEach((el) => {
      if (el.closest("[data-splittext='false']")) { el.style.opacity = 1; return; }
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 85%", end: "top 85%" },
      });
      tl.from(el, { y: "2em", opacity: 0, duration: 1, ease: "power2.out" });
      kills.push(tl.scrollTrigger);
    });

    return () => { kills.forEach((st) => st?.kill()); };
  }, [containerRef]);
}
