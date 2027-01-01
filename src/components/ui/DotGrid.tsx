import { useRef, useEffect, useCallback } from "react";

/**
 * Interactive dot-grid canvas background.
 * Dots near the cursor grow and tint toward the primary color.
 */
export default function DotGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -1000, y: -1000 });
  const raf = useRef(0);

  const SPACING = 24;
  const BASE_RADIUS = 1;
  const MAX_RADIUS = 3.5;
  const PROXIMITY = 120;
  const BASE_COLOR = "rgba(255,255,255,0.08)";
  const ACTIVE_COLOR = [142, 72, 255]; // --color-primary

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
    }

    ctx.clearRect(0, 0, w, h);

    const mx = mouse.current.x;
    const my = mouse.current.y;

    const startCol = Math.max(0, Math.floor((mx - PROXIMITY) / SPACING));
    const endCol = Math.min(Math.ceil(w / SPACING), Math.ceil((mx + PROXIMITY) / SPACING));
    const startRow = Math.max(0, Math.floor((my - PROXIMITY) / SPACING));
    const endRow = Math.min(Math.ceil(h / SPACING), Math.ceil((my + PROXIMITY) / SPACING));

    // Draw base dots (batch)
    ctx.fillStyle = BASE_COLOR;
    ctx.beginPath();
    for (let x = 0; x <= w; x += SPACING) {
      for (let y = 0; y <= h; y += SPACING) {
        ctx.moveTo(x + BASE_RADIUS, y);
        ctx.arc(x, y, BASE_RADIUS, 0, Math.PI * 2);
      }
    }
    ctx.fill();

    // Draw active dots near cursor
    for (let col = startCol; col <= endCol; col++) {
      for (let row = startRow; row <= endRow; row++) {
        const x = col * SPACING;
        const y = row * SPACING;
        const dist = Math.hypot(x - mx, y - my);
        if (dist < PROXIMITY) {
          const t = 1 - dist / PROXIMITY;
          const r = BASE_RADIUS + (MAX_RADIUS - BASE_RADIUS) * t;
          const alpha = 0.15 + 0.6 * t;
          ctx.fillStyle = `rgba(${ACTIVE_COLOR[0]},${ACTIVE_COLOR[1]},${ACTIVE_COLOR[2]},${alpha})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    raf.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const onLeave = () => {
      mouse.current = { x: -1000, y: -1000 };
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);
    raf.current = requestAnimationFrame(draw);

    return () => {
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf.current);
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ imageRendering: "pixelated", touchAction: "pan-y", cursor: "crosshair" }}
    />
  );
}
