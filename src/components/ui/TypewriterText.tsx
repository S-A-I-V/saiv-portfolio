import { useRef, useEffect, useState } from "react";

interface Props {
  text: string;
  /** Tag to render — defaults to h2 */
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
}

/**
 * Reveals heading text character-by-character on scroll,
 * matching ASCII Motion's staggered letter animation.
 */
export default function TypewriterText({ text, as: Tag = "h2", className = "" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let i = 0;
          const interval = setInterval(() => {
            i++;
            setRevealed(i);
            if (i >= text.length) clearInterval(interval);
          }, 35);
          observer.disconnect();
          return () => clearInterval(interval);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div ref={containerRef} className="relative">
      {/* Invisible spacer so layout doesn't shift */}
      <Tag className={`${className} invisible select-none`} aria-hidden="true">
        {text}
      </Tag>
      <Tag className={`${className} absolute inset-0`}>
        {text.split("").map((char, i) => (
          <span
            key={i}
            className={`transition-colors duration-150 ${i < revealed ? "text-[var(--color-fg)]" : "text-transparent"}`}
          >
            {char}
          </span>
        ))}
      </Tag>
    </div>
  );
}
