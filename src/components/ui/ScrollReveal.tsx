import { useRef, useEffect, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  children: ReactNode;
  delay?: number;
  /** Distance to travel upward in px */
  y?: number;
  /** Scrub: tie animation progress to scroll position (0-1 = seconds of smoothing) */
  scrub?: boolean | number;
  className?: string;
}

/**
 * GSAP ScrollTrigger reveal — fades + slides children up when they enter the viewport.
 * Replaces the old IntersectionObserver version with smoother, scroll-coupled motion.
 */
export default function ScrollReveal({
  children,
  delay = 0,
  y = 30,
  scrub = false,
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    gsap.set(el, { opacity: 0, y });

    const tween = gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        end: "top 60%",
        toggleActions: "play none none none",
        ...(scrub ? { scrub: typeof scrub === "number" ? scrub : 0.6 } : {}),
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [delay, y, scrub]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
