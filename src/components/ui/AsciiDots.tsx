import { useEffect, useRef } from 'react';

interface AsciiDotsProps {
  backgroundColor?: string;
  dotColor?: string;
  gridSpacing?: number;
  animationSpeed?: number;
  removeWaveLine?: boolean;
}

const CHARS = ' .·:+×*#%@';

/**
 * Interactive ASCII grid — exact InteractiveDots pattern with chars instead of circles.
 * All state in refs to prevent re-render loop stacking.
 */
export default function AsciiDots({
  backgroundColor = 'transparent',
  dotColor = '#bf85f9',
  gridSpacing = 16,
  animationSpeed = 0.005,
  removeWaveLine = true,
}: AsciiDotsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Store props in refs so the single animation loop always reads current values
  const propsRef = useRef({ backgroundColor, dotColor, gridSpacing, animationSpeed, removeWaveLine });
  propsRef.current = { backgroundColor, dotColor, gridSpacing, animationSpeed, removeWaveLine };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let raf: number | null = null;
    let time = 0;
    const mouse = { x: -9999, y: -9999, px: -9999, py: -9999 };
    const ripples: Array<{ x: number; y: number; time: number; intensity: number }> = [];
    // Trail: ring buffer of recent cursor positions with speed + timestamp
    const trail: Array<{ x: number; y: number; speed: number; time: number }> = [];
    const TRAIL_MAX = 60;
    const TRAIL_LIFE = 1200; // ms
    let dots: Array<{ x: number; y: number; phase: number; char: number; nextMutate: number }> = [];
    let rgb = parseHex(dotColor);
    let frameCount = 0;

    function parseHex(hex: string): [number, number, number] {
      const h = hex.replace('#', '');
      const n = parseInt(h, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function initDots() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const sp = propsRef.current.gridSpacing;
      dots = [];
      for (let x = sp / 2; x < w; x += sp) {
        for (let y = sp / 2; y < h; y += sp) {
          dots.push({
            x, y,
            phase: Math.random() * Math.PI * 2,
            char: Math.floor(Math.random() * (CHARS.length - 1)) + 1,
            nextMutate: Math.random() * 3000 + 500,
          });
        }
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initDots();
    }

    function animate() {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const p = propsRef.current;

      time += p.animationSpeed;
      const now = Date.now();
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      rgb = parseHex(p.dotColor);

      if (p.backgroundColor === 'transparent') {
        ctx.clearRect(0, 0, w, h);
      } else {
        ctx.fillStyle = p.backgroundColor;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Clean old ripples + trail
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].time > 3000) ripples.splice(i, 1);
      }
      for (let i = trail.length - 1; i >= 0; i--) {
        if (now - trail[i].time > TRAIL_LIFE) trail.splice(i, 1);
      }

      const mx = mouse.x, my = mouse.y;
      const [cr, cg, cb] = rgb;
      // Depth color: faster swipes tint toward teal
      const TEAL: [number, number, number] = [45, 212, 191];
      let lastFontSize = -1;
      frameCount++;

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];

        // Radial vignette: centre is calm, edges + corners are heavy
        const cx = w / 2, cy = h / 2;
        const edgeDist = Math.sqrt((dot.x - cx) ** 2 + (dot.y - cy) ** 2);
        const maxDist = Math.sqrt(cx * cx + cy * cy);
        const edgeFactor = Math.min(1, edgeDist / (maxDist * 0.5)); // 0 at centre, 1 at edges

        // Corner boost — extra weight near the 4 corners
        const cornerDists = [
          Math.sqrt(dot.x ** 2 + dot.y ** 2),
          Math.sqrt((w - dot.x) ** 2 + dot.y ** 2),
          Math.sqrt(dot.x ** 2 + (h - dot.y) ** 2),
          Math.sqrt((w - dot.x) ** 2 + (h - dot.y) ** 2),
        ];
        const nearestCorner = Math.min(...cornerDists);
        const cornerFactor = Math.max(0, 1 - nearestCorner / (maxDist * 0.5));
        const activity = Math.min(1, edgeFactor + cornerFactor * 0.5);

        // Mutate character over time — faster at edges, slower at centre
        if (now > dot.nextMutate) {
          dot.char = Math.floor(Math.random() * (CHARS.length - 1)) + 1;
          dot.nextMutate = now + 2000 + (1 - activity) * 5000 + Math.random() * 2000;
        }

        // Mouse influence
        const dx = dot.x - mx, dy = dot.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        let influence = Math.max(0, 1 - dist / 120);

        // Trail influence — cells near recent trail points get boosted
        let trailInf = 0;
        let trailSpeed = 0;
        for (let t = 0; t < trail.length; t++) {
          const tp = trail[t];
          const age = now - tp.time;
          if (age > TRAIL_LIFE) continue;
          const tdx = dot.x - tp.x, tdy = dot.y - tp.y;
          const tdist = Math.sqrt(tdx * tdx + tdy * tdy);
          const trailRadius = 150;
          if (tdist < trailRadius) {
            const fade = 1 - age / TRAIL_LIFE;
            const proximity = 1 - tdist / trailRadius;
            const inf = fade * proximity * 0.9;
            trailInf = Math.max(trailInf, inf);
            if (inf > 0.1) trailSpeed = Math.max(trailSpeed, tp.speed);
          }
        }
        influence += trailInf;

        // Ripple influence
        for (let r = 0; r < ripples.length; r++) {
          const rip = ripples[r];
          const age = now - rip.time;
          if (age < 3000) {
            const rdx = dot.x - rip.x, rdy = dot.y - rip.y;
            const rd = Math.sqrt(rdx * rdx + rdy * rdy);
            const rr = (age / 3000) * 300;
            if (Math.abs(rd - rr) < 60) {
              influence += (1 - age / 3000) * rip.intensity * (1 - Math.abs(rd - rr) / 60);
            }
          }
        }
        if (influence > 2) influence = 2;

        // Size + opacity — centre is still, edges are active
        const baseSize = p.gridSpacing * 0.45;
        const fontSize = Math.round(baseSize + influence * (p.gridSpacing * 0.35) + Math.sin(time + dot.phase) * 0.5);
        const baseOpacity = (0.04 + activity * 0.26) + Math.sin(time + dot.phase) * 0.03 * activity;
        const opacity = Math.min(0.95, baseOpacity + influence * 0.7);

        // Character: use ramp near cursor, otherwise use the cell's own mutating char
        let ch: string;
        if (influence > 0.1) {
          const ci = Math.min(CHARS.length - 1, Math.floor((0.1 + influence * 0.9) * CHARS.length));
          ch = CHARS[Math.max(1, ci)];
        } else {
          ch = CHARS[dot.char];
        }

        // Only set font when size changes (expensive call)
        if (fontSize !== lastFontSize) {
          ctx.font = `${fontSize}px "Departure Mono","Geist Mono",monospace`;
          lastFontSize = fontSize;
        }

        // Color: blend from base purple → teal based on trail speed (depth)
        const speedBlend = Math.min(1, trailSpeed / 30);
        const fr = Math.round(cr + (TEAL[0] - cr) * speedBlend * trailInf);
        const fg = Math.round(cg + (TEAL[1] - cg) * speedBlend * trailInf);
        const fb = Math.round(cb + (TEAL[2] - cb) * speedBlend * trailInf);

        ctx.fillStyle = `rgba(${fr},${fg},${fb},${opacity.toFixed(2)})`;
        ctx.fillText(ch, dot.x, dot.y);
      }

      // Ripple rings
      if (!p.removeWaveLine) {
        for (let i = 0; i < ripples.length; i++) {
          const rip = ripples[i];
          const age = now - rip.time;
          if (age < 3000) {
            const prog = age / 3000;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${cr},${cg},${cb},${((1 - prog) * 0.3 * rip.intensity).toFixed(2)})`;
            ctx.lineWidth = 2;
            ctx.arc(rip.x, rip.y, prog * 300, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      raf = requestAnimationFrame(animate);
    }

    // Events
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      const speed = Math.hypot(nx - mouse.x, ny - mouse.y);
      mouse.px = mouse.x;
      mouse.py = mouse.y;
      mouse.x = nx;
      mouse.y = ny;
      // Record trail point
      trail.push({ x: nx, y: ny, speed, time: Date.now() });
      if (trail.length > TRAIL_MAX) trail.shift();
    };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    const onDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, time: Date.now(), intensity: 2 });
    };

    resize();
    canvas.addEventListener('mousemove', onMove, { passive: true });
    canvas.addEventListener('mouseleave', onLeave);
    canvas.addEventListener('mousedown', onDown);
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(animate);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('resize', resize);
    };
  }, []); // Empty deps — runs once, reads props from ref

  return (
    <div className='absolute inset-0 w-full h-full overflow-hidden'>
      <canvas ref={canvasRef} className='block w-full h-full' style={{ cursor: 'crosshair', width: '100%', height: '100%' }} />
    </div>
  );
}
