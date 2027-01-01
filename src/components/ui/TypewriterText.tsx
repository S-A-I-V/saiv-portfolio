import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  text: string;
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
}

/**
 * Reveals heading text character-by-character, triggered by GSAP ScrollTrigger.
 */
export default function TypewriterText({ text, as: Tag = "h2", className = "" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: () => {
        let i = 0;
        const interval = setInterval(() => {
          i++;
          setRevealed(i);
          if (i >= text.length) clearInterval(interval);
        }, 30);
      },
    });

    return () => trigger.kill();
  }, [text]);

  return (
    <div ref={containerRef} className="relative">
      <Tag className={`${className} invisible select-none`} aria-hidden="true">
        {text}
      </Tag>
      <Tag className={`${className} absolute inset-0`}>
        {text.split("").map((char, i) => (
          <span
            key={i}
            className={`transition-colors duration-150 ${i < revealed ? "text-[var(--color-foreground)]" : "text-transparent"}`}
          >
            {char}
          </span>
        ))}
      </Tag>
    </div>
  );
}
