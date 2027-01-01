"use client";

import { useEffect, useRef } from "react";
import { VERT, COPY, BLUR, PAINT, FRAG, hexToVec } from "./ascii-field-shaders";

export type AsciiFieldProps = {
  colors?: [string, string, string];
  characters?: string;
  cell?: number;
  wander?: boolean;
  sweep?: boolean;
  font?: string;
  className?: string;
};

const INTRO = 2.4;
const IDLE_AFTER = 800;

type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
type BrushState = { x: number; y: number; px: number; py: number; from: number[]; to: number[]; vel: number[]; lifted: boolean; phase: number };

function makeBrush(phase = 0): BrushState {
  return { x: 0, y: 0, px: 0, py: 0, from: [0,0,0,0], to: [0,0,0,0], vel: [0,0], lifted: true, phase };
}

export function AsciiField({
  colors = ["#7c3aed", "#a855f7", "#e9d5ff"],
  characters = " .:-+x*#%@",
  cell = 10,
  wander = true,
  sweep = true,
  font = "ui-monospace, SFMono-Regular, Menlo, monospace",
  className = "",
}: AsciiFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [c0, c1, c2] = colors;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
    if (!gl || gl.isContextLost() || !gl.getExtension("EXT_color_buffer_float")) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const allShaders: WebGLShader[] = [vs];
    const makeProgram = (src: string) => {
      const fs = compile(gl.FRAGMENT_SHADER, src);
      allShaders.push(fs);
      const prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.bindAttribLocation(prog, 0, "aPos");
      gl.linkProgram(prog);
      const u: Record<string, WebGLUniformLocation | null> = {};
      const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
      for (let k = 0; k < n; k++) {
        const name = gl.getActiveUniform(prog, k)!.name;
        u[name] = gl.getUniformLocation(prog, name);
      }
      return { p: prog, u };
    };
    const P = { copy: makeProgram(COPY), blur: makeProgram(BLUR), paint: makeProgram(PAINT), text: makeProgram(FRAG) };

    // Quad geometry
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(P.text.p);
    gl.uniform1f(P.text.u.uCount, characters.length);
    gl.uniform3f(P.text.u.uC0, ...hexToVec(c0));
    gl.uniform3f(P.text.u.uC1, ...hexToVec(c1));
    gl.uniform3f(P.text.u.uC2, ...hexToVec(c2));

    // Framebuffer helpers
    const made: Target[] = [];
    const makeTarget = (w: number, h: number): Target => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0.5, 0.5, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const t = { tex, fbo, w, h };
      made.push(t);
      return t;
    };
    const freeTargets = () => { made.forEach(t => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); }); made.length = 0; };
    const blit = (dest: Target | null) => {
      if (dest) { gl.viewport(0, 0, dest.w, dest.h); gl.bindFramebuffer(gl.FRAMEBUFFER, dest.fbo); }
      else { gl.viewport(0, 0, canvas.width, canvas.height); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const bind = (unit: number, tex: WebGLTexture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); return unit; };

    const atlas = gl.createTexture()!;
    let W = 1, H = 1;
    let curr: Target | null = null, prevT: Target | null = null, low: Target | null = null, lowTmp: Target | null = null;

    const resize = () => {
      W = Math.max(1, canvas.clientWidth);
      H = Math.max(1, canvas.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      gl.useProgram(P.text.p);
      gl.uniform2f(P.text.u.uRes, canvas.width, canvas.height);
      gl.uniform2f(P.text.u.uCell, cell * dpr, cell * 1.6 * dpr);
      const cw = Math.round(cell * dpr * 2), ch = Math.round(cell * 1.6 * dpr * 2);
      const strip = document.createElement("canvas");
      strip.width = cw * characters.length;
      strip.height = ch;
      const sctx = strip.getContext("2d")!;
      sctx.fillStyle = "#fff";
      sctx.font = `500 ${ch * 0.62}px ${font}`;
      sctx.textAlign = "center";
      sctx.textBaseline = "middle";
      [...characters].forEach((c, k) => sctx.fillText(c, k * cw + cw / 2, ch / 2));
      gl.bindTexture(gl.TEXTURE_2D, atlas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, strip);
      freeTargets();
      curr = makeTarget(Math.max(16, Math.round(W / 4)), Math.max(16, Math.round(H / 4)));
      prevT = makeTarget(curr.w, curr.h);
      low = makeTarget(Math.max(8, Math.round(W / 8)), Math.max(8, Math.round(H / 8)));
      lowTmp = makeTarget(low.w, low.h);
    };

    // Brush state
    const primary = makeBrush();
    const wanderBrushes = [makeBrush(0), makeBrush(2.1), makeBrush(4.2)];
    let idle = 0, source = "";

    const paintBrush = (dt: number, b: BrushState, down: boolean, least: number, linger: number) => {
      if (!curr || !prevT || !low || !lowTmp) return;
      const f = dt * 60;
      const moved = Math.hypot(b.x - b.px, b.y - b.py);
      idle = moved > 0.5 ? 0 : idle + dt;
      let radius = down ? Math.max(100 * Math.min(moved / 50, 1), least) : 0;
      radius = (radius / H) * curr.h;
      const fade = Math.min(Math.max((idle - 0.25) * 2, 0), 1);
      const keep = 1 / linger;
      b.from[0] = b.to[0]; b.from[1] = b.to[1]; b.from[2] = b.to[2]; b.from[3] = b.to[3];
      b.to[0] = (b.x / W) * curr.w;
      b.to[1] = (1 - b.y / H) * curr.h;
      b.to[2] = radius; b.to[3] = 1;
      if (b.lifted && down) { b.from[0] = b.to[0]; b.from[1] = b.to[1]; b.from[2] = b.to[2]; b.from[3] = b.to[3]; b.lifted = false; }
      if (!down) b.lifted = true;
      const damp = Math.pow(0.8, f);
      b.vel[0] = b.vel[0] * damp + (b.to[0] - b.from[0]) * dt * 0.8;
      b.vel[1] = b.vel[1] * damp + (b.to[1] - b.from[1]) * dt * 0.8;
      b.px = b.x; b.py = b.y;

      [curr, prevT] = [prevT, curr];
      gl.disable(gl.BLEND);
      gl.useProgram(P.paint.p);
      const u = P.paint.u;
      gl.uniform1i(u.uPrev, bind(0, prevT.tex));
      gl.uniform1i(u.uLow, bind(1, low.tex));
      gl.uniform2f(u.uTexel, 1 / curr.w, 1 / curr.h);
      gl.uniform4f(u.uFrom, b.from[0], b.from[1], b.from[2], b.from[3]);
      gl.uniform4f(u.uTo, b.to[0], b.to[1], b.to[2], b.to[3]);
      gl.uniform1f(u.uPush, 22);
      gl.uniform3f(u.uFade, Math.pow(0.98 - fade * 0.04, f), Math.pow(0.95 - fade * 0.06, f * keep), Math.pow(0.85 - fade * 0.08, f * keep));
      gl.uniform2f(u.uVel, b.vel[0], b.vel[1]);
      blit(curr);
      gl.useProgram(P.copy.p);
      gl.uniform1i(P.copy.u.uTexture, bind(0, curr.tex));
      blit(low);
      gl.useProgram(P.blur.p);
      for (let k = 0; k < 2; k++) {
        gl.uniform1i(P.blur.u.uTexture, bind(0, low.tex));
        gl.uniform2f(P.blur.u.uDelta, 1 / low.w, 0);
        blit(lowTmp);
        gl.uniform1i(P.blur.u.uTexture, bind(0, lowTmp.tex));
        gl.uniform2f(P.blur.u.uDelta, 0, 1 / low.h);
        blit(low);
      }
    };

    const show = (t: number) => {
      if (!curr || !low) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.useProgram(P.text.p);
      gl.uniform1f(P.text.u.uTime, t);
      gl.uniform1i(P.text.u.uPaint, bind(0, curr.tex));
      gl.uniform1i(P.text.u.uLow, bind(1, low.tex));
      gl.uniform1i(P.text.u.uAtlas, bind(2, atlas));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Lifecycle
    let dead = false;
    resize();
    document.fonts?.ready.then(() => !dead && resize());
    const ro = new ResizeObserver(() => { resize(); wake(); });
    ro.observe(canvas);

    // Pointer tracking
    const pointer = { x: 0, y: 0, on: false, movedAt: -Infinity };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.on = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= r.width && pointer.y <= r.height;
      pointer.movedAt = performance.now();
      if (pointer.on) wake();
    };
    const onLeave = () => (pointer.on = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    // Animation loop
    const auto = { level: 0 };
    let raf = 0, running = false, visible = false, last = performance.now(), startTime = -1;

    const frame = (now: number) => {
      const dt = Math.min(1 / 20, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      if (startTime < 0) startTime = now;
      const t = (now - startTime) / 1000;

      let down = false, least = 0, linger = 1, next = "";
      const active = pointer.on && now - pointer.movedAt < IDLE_AFTER;

      if (active) {
        [primary.x, primary.y, down, next] = [pointer.x, pointer.y, true, "mouse"];
        least = 35;
      } else if (sweep && t < INTRO) {
        const k = t / INTRO, e = 1 - (1 - k) ** 2;
        [primary.x, primary.y] = [W * (-0.1 + 1.2 * e), H * (0.42 + 0.1 * Math.sin(k * Math.PI * 2))];
        [down, least, linger, next] = [t > 0.05, 55, 3, "sweep"];
      } else if (wander) {
        auto.level += ((now - pointer.movedAt > IDLE_AFTER ? 1 : 0) - auto.level) * (1 - Math.exp(-dt * 0.8));
        const tw = t * 2.2;
        [primary.x, primary.y] = [W * (0.5 + 0.42 * Math.sin(tw * 0.21) * Math.cos(tw * 0.07)), H * (0.5 + 0.34 * Math.sin(tw * 0.29 + 1.3))];
        [down, least, linger, next] = [auto.level > 0.05, 90 * auto.level, 3, "wander"];
      }

      if (active) auto.level *= 0.9;
      if (next !== source) { primary.lifted = true; primary.px = primary.x; primary.py = primary.y; source = next; }

      // Primary brush
      paintBrush(dt, primary, down, least, linger);

      // Extra wander brushes
      if (wander && !active && t >= INTRO) {
        for (const wb of wanderBrushes) {
          const tw2 = t * 2.2;
          wb.x = W * (0.5 + 0.38 * Math.sin(tw2 * 0.17 + wb.phase) * Math.cos(tw2 * 0.09 + wb.phase * 0.5));
          wb.y = H * (0.5 + 0.32 * Math.sin(tw2 * 0.23 + wb.phase * 1.3));
          paintBrush(dt, wb, auto.level > 0.05, 70 * auto.level, 3);
        }
      }

      show(t);
      if (visible) raf = requestAnimationFrame(frame);
    };

    const wake = () => { if (running || !visible || dead) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(raf); running = false; } });
    io.observe(canvas);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      freeTargets();
      gl.deleteTexture(atlas);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      Object.values(P).forEach(prog => gl.deleteProgram(prog.p));
      allShaders.forEach(sh => gl.deleteShader(sh));
    };
  }, [c0, c1, c2, characters, cell, wander, sweep, font]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 block h-full w-full ${className}`} />;
}

export default AsciiField;
