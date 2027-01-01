import { useRef, useEffect } from "react";

interface Props {
  text: string;
}

/**
 * Canvas-rendered pixel-block title with vertical purple gradient + teal shadow,
 * matching ASCII Motion's hero title exactly.
 *
 * Renders at 2× resolution with image-rendering: crisp-edges.
 */
export default function PixelTitle({ text }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    // Large font for chunky pixel look
    const fontSize = 120;
    const font = `bold ${fontSize}px "Departure Mono", monospace`;
    ctx.font = font;

    const upper = text.toUpperCase();
    const m = ctx.measureText(upper);
    const textW = Math.ceil(m.width) + 24;
    const textH = Math.ceil(fontSize * 1.3);

    // 2× resolution for crisp rendering
    c.width = textW * 2;
    c.height = textH * 2;
    c.style.width = `${textW}px`;
    c.style.height = `${textH}px`;
    ctx.scale(2, 2);
    ctx.font = font;
    ctx.textBaseline = "middle";

    const cx = 12;
    const cy = textH / 2;

    // Teal shadow (offset behind, semi-transparent)
    ctx.fillStyle = "rgba(45, 212, 191, 0.72)";
    ctx.fillText(upper, cx + 4, cy + 4);

    // Purple gradient fill (top-darker → bottom-lighter, matching sampled colors)
    const grad = ctx.createLinearGradient(0, 0, 0, textH);
    grad.addColorStop(0, "rgb(168, 86, 245)");
    grad.addColorStop(0.5, "rgb(180, 110, 248)");
    grad.addColorStop(1, "rgb(197, 141, 251)");
    ctx.fillStyle = grad;
    ctx.fillText(upper, cx, cy);
  }, [text]);

  return (
    <canvas
      ref={canvasRef}
      className="max-w-full h-auto"
      style={{ imageRendering: "crisp-edges", pointerEvents: "none" }}
    />
  );
}
