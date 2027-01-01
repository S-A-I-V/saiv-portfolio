import { useRef, useEffect } from "react";

interface Props {
  text: string;
  /** CSS pixel width for the canvas (height auto-scales) */
  width?: number;
}

/**
 * Renders text as chunky pixel-art on a <canvas> with a
 * primary fill + accent teal shadow — same effect as ASCII Motion's hero title.
 */
export default function PixelTitle({ text, width = 500 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const fontSize = 72;
    const font = `bold ${fontSize}px "Departure Mono", "JetBrains Mono", monospace`;

    ctx.font = font;
    const metrics = ctx.measureText(text.toUpperCase());
    const textW = metrics.width + 16;
    const textH = fontSize * 1.4;

    canvas.width = textW * dpr;
    canvas.height = textH * dpr;
    canvas.style.width = `${textW}px`;
    canvas.style.height = `${textH}px`;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, textW, textH);
    ctx.font = font;
    ctx.textBaseline = "middle";

    // Teal shadow (offset)
    ctx.fillStyle = "#2dd4bf";
    ctx.fillText(text.toUpperCase(), 11, textH / 2 + 3);

    // Primary fill
    ctx.fillStyle = "#8e48ff";
    ctx.fillText(text.toUpperCase(), 8, textH / 2);
  }, [text, width]);

  return (
    <canvas
      ref={canvasRef}
      style={{ imageRendering: "crisp-edges", pointerEvents: "none" }}
      className="max-w-full h-auto"
    />
  );
}
