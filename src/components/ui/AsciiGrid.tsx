import { useEffect, useRef } from "react";

/**
 * Animated ASCII glyph-field hero background.
 *
 * Sine-wave-driven grid of characters with:
 * - Cell mutation (characters swap over time)
 * - Mouse proximity repulsion (glyphs push away from cursor)
 * - Multi-color accent palette (purple theme)
 * - DPR cap, ResizeObserver, reduced motion support
 *
 * Based on 199-biotechnologies/ascii-template (MIT) and the
 * Arthur Labs glyph-field writeup, adapted for the SAIV portfolio.
 */

const CHARS = ["·", "+", "×", "*", "#", "%", "@", ":", ";", "=", "─", "│", "┌", "┐"];

// Purple accent palette for dark mode
const ACCENTS = {
  primary: "191,133,249",   // hsl(270 91% 75%)
  teal: "45,212,191",       // accent-teal
  muted: "100,90,130",      // purple-tinted gray
};

type Cell = { ch: string; nextMutateAt: number };

export default function AsciiGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -9999, y: -9999 };
    const tracked = { x: -9999, y: -9999 };

    let dpr: number;
    let cellW: number;
    let cellH: number;
    let cols: number;
    let rows: number;
    let cells: Cell[][] = [];
    let raf = 0;
    let lastDraw = 0;
    let started = false;
    const t0 = performance.now();

    const randomChar = () => CHARS[Math.floor(Math.random() * CHARS.length)];

    const setup = (): boolean => {
      const parent = canvas.parentElement;
      if (!parent) return false;
      const w = Math.floor(parent.clientWidth);
      const h = Math.floor(parent.clientHeight);
      if (w === 0 || h === 0) return false;

      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const basis = Math.max(10, Math.min(14, Math.round(w / 120)));
      cellW = Math.round(basis * 0.78);
      cellH = Math.round(basis * 1.35);

      cols = Math.ceil(w / cellW) + 2;
      rows = Math.ceil(h / cellH) + 2;

      cells = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => ({
          ch: randomChar(),
          nextMutateAt: Math.random() * 5000 + 1500,
        })),
      );

      ctx.font = `500 ${basis}px "Geist Mono", "JetBrains Mono", ui-monospace, monospace`;
      ctx.textBaseline = "top";
      return true;
    };

    const waveAt = (r: number, c: number, t: number) => {
      const w1 = Math.sin(r * 0.18 + t * 0.00075) * Math.cos(c * 0.12 - t * 0.00055);
      const w2 = Math.sin((r + c) * 0.095 + t * 0.00095);
      const w3 = Math.cos(r * 0.06 - c * 0.09 + t * 0.00038) * 0.6;
      return (w1 + w2 * 0.85 + w3) / 2.45;
    };

    const draw = (now: number) => {
      if (!ctx) return;
      // Throttle to ~30fps
      if (now - lastDraw < 33) {
        raf = requestAnimationFrame(draw);
        return;
      }
      lastDraw = now;
      const t = now - t0;

      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      ctx.clearRect(0, 0, width, height);

      // Ease tracked cursor toward actual cursor (6% per frame)
      tracked.x += (mouse.x - tracked.x) * 0.06;
      tracked.y += (mouse.y - tracked.y) * 0.06;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = cells[r][c];
          if (t > cell.nextMutateAt) {
            cell.ch = randomChar();
            cell.nextMutateAt = t + 1800 + Math.random() * 6500;
          }

          const v = waveAt(r, c, t);
          const vN = (v + 1) / 2;
          let opacity = 0.15 + vN * 0.55;

          // Mouse proximity: push glyph away + boost opacity
          const px = c * cellW;
          const py = r * cellH;
          const dx = px - tracked.x;
          const dy = py - tracked.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const proximity = 120;
          let pushX = 0;
          let pushY = 0;

          if (dist < proximity && dist > 0) {
            const pull = Math.exp(-dist / 40);
            pushX = (dx / dist) * pull * 12;
            pushY = (dy / dist) * pull * 12;
            opacity = Math.min(0.95, opacity + pull * 0.5);
          }

          // Color selection based on wave value
          let color: string;
          if (v > 0.55) {
            const mix = (v - 0.55) / 0.45;
            color = mix > 0.6
              ? `rgba(${ACCENTS.primary}, ${(opacity * 1.1).toFixed(3)})`
              : `rgba(${ACCENTS.teal}, ${(opacity * 0.85).toFixed(3)})`;
          } else if (v > 0.1) {
            color = `rgba(${ACCENTS.primary}, ${(opacity * 0.6).toFixed(3)})`;
          } else {
            color = `rgba(${ACCENTS.muted}, ${(opacity * 0.8).toFixed(3)})`;
          }

          const waveY = v * 3.5;
          ctx.fillStyle = color;
          ctx.fillText(cell.ch, px + pushX, py + waveY + pushY);
        }
      }

      if (!prefersReducedMotion) {
        raf = requestAnimationFrame(draw);
      }
    };

    const start = () => {
      if (started) return;
      if (!setup()) return;
      started = true;
      if (prefersReducedMotion) {
        draw(performance.now());
      } else {
        raf = requestAnimationFrame(draw);
      }
    };

    // Mouse tracking
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    if (!prefersReducedMotion) {
      canvas.addEventListener("mousemove", onMove, { passive: true });
      canvas.addEventListener("mouseleave", onLeave);
    }

    start();

    let resizePending = false;
    const ro = new ResizeObserver(() => {
      if (resizePending) return;
      resizePending = true;
      requestAnimationFrame(() => {
        resizePending = false;
        if (!started) { start(); return; }
        cancelAnimationFrame(raf);
        if (setup()) raf = requestAnimationFrame(draw);
      });
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <canvas
        ref={canvasRef}
        style={{ display: "block", width: "100%", height: "100%", cursor: "crosshair" }}
      />
    </div>
  );
}
