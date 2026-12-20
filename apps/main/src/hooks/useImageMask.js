import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function useImageMask(containerRef) {
  useEffect(() => {

    const container = containerRef?.current ?? document;
    const kills = [];

    container.querySelectorAll(".image-mask").forEach((mask) => {
      const st = gsap.fromTo(
        mask,
        { y: "0%" },
        {
          y: "-100%",
          ease: "power3.out",
          duration: 1,
          scrollTrigger: {
            trigger: mask,
            start: "top 80%",
            end: "top 30%",
            scrub: false,
          },
        }
      );
      kills.push(st.scrollTrigger);
    });

    return () => { kills.forEach((st) => st?.kill()); };
  }, [containerRef]);
}
