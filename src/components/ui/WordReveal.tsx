import { useRef, useEffect, useState } from "react";

interface Props {
  text: string;
  className?: string;
}

/**
 * Fades in text word-by-word on scroll — matches ASCII Motion's
 * staggered subtitle reveal.
 */
export default function WordReveal({ text, className = "" }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [revealed, setRevealed] = useState(0);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let i = 0;
          const interval = setInterval(() => {
            i++;
            setRevealed(i);
            if (i >= words.length) clearInterval(interval);
          }, 50);
          observer.disconnect();
          return () => clearInterval(interval);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [words.length]);

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <span
          key={i}
          className={`inline transition-opacity duration-150 ease-out ${i < revealed ? "opacity-100" : "opacity-0"}`}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
