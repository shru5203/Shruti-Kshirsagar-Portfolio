"use client";

import { useEffect, useRef } from "react";

interface Plant {
  flower: boolean;
  x: number;
  y: number;
  s: number;
  h: number;
  ph: number;
  col: string;
  sprite: HTMLCanvasElement | null;
  spriteHalf: number;
  batchIdx: number;
  hx: number;
  hy: number;
  bend: number;
}

interface Petal {
  x: number;
  y: number;
  v: number;
  ph: number;
}

const STEM_STYLES: Array<{ color: string; width: number }> = [
  { color: "rgba(112,138,70,0.8)", width: 0.9 },
  { color: "rgba(112,138,70,0.8)", width: 1.8 },
  { color: "#8d9b58", width: 1.0 },
  { color: "#a8b06a", width: 1.0 },
  { color: "#8d9b58", width: 2.0 },
  { color: "#a8b06a", width: 2.0 },
];

export function FlowerFieldCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const cv = canvasRef.current;
    if (!container || !cv) return;

    const ctx = cv.getContext("2d", { alpha: false });
    const bg = document.createElement("canvas");
    const bctx = bg.getContext("2d", { alpha: false });
    if (!ctx || !bctx) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let DPR = 1;
    let horizon = 0;
    let plants: Plant[] = [];
    let petals: Petal[] = [];
    let mistGrad: CanvasGradient | null = null;
    let rafId: number | null = null;
    let disposed = false;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let lastDrawMs = 0;

    // Pre-allocated bucket arrays (cleared via length = 0 each frame for zero GC)
    const buckets: Plant[][] = [[], [], [], [], [], []];

    const spriteCache = new Map<
      string,
      { canvas: HTMLCanvasElement; half: number }
    >();

    function rng(a: number) {
      return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function getFlowerSprite(
      col: string,
      petalsCount: number,
      rot: number,
      size: number
    ): { canvas: HTMLCanvasElement; half: number } {
      const qSize = Math.max(3, Math.round(size));
      const qRot = Math.round((rot / 6.283) * 8);
      const key = `${col}|${petalsCount}|${qRot}|${qSize}`;
      const cached = spriteCache.get(key);
      if (cached) return cached;

      const pad = Math.ceil(qSize * 1.35) + 2;
      const dim = pad * 2;
      const off = document.createElement("canvas");
      off.width = Math.ceil(dim * DPR);
      off.height = Math.ceil(dim * DPR);
      const octx = off.getContext("2d");
      if (octx) {
        octx.setTransform(DPR, 0, 0, DPR, 0, 0);
        octx.globalAlpha = qSize > 11 ? 0.82 : 0.95;
        octx.fillStyle = col;
        const angleBase = (qRot / 8) * 6.283;
        for (let k = 0; k < petalsCount; k++) {
          const a = angleBase + (k * 6.283) / petalsCount;
          octx.beginPath();
          octx.ellipse(
            pad + Math.cos(a) * qSize * 0.5,
            pad + Math.sin(a) * qSize * 0.5,
            qSize * 0.5,
            qSize * 0.26,
            a,
            0,
            7
          );
          octx.fill();
        }
        octx.fillStyle = col === "#ffffff" ? "#f4c95d" : "#f7d6dd";
        octx.beginPath();
        octx.arc(pad, pad, qSize * 0.2, 0, 7);
        octx.fill();
      }

      const entry = { canvas: off, half: pad };
      spriteCache.set(key, entry);
      return entry;
    }

    function cloud(
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      rgb: string,
      a: number
    ) {
      c.save();
      c.translate(x, y);
      c.scale(w, h);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(${rgb},${a})`);
      g.addColorStop(0.5, `rgba(${rgb},${a * 0.45})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, 1, 0, 7);
      c.fill();
      c.restore();
    }

    function paintBackground() {
      if (!bctx) return;
      const r = rng(7);

      let g = bctx.createLinearGradient(0, 0, 0, horizon);
      g.addColorStop(0, "#a3a6d4");
      g.addColorStop(0.38, "#c9b0d6");
      g.addColorStop(0.7, "#f4bccb");
      g.addColorStop(1, "#fbd4c6");
      bctx.fillStyle = g;
      bctx.fillRect(0, 0, W, horizon + 2);

      for (let i = 0; i < 40; i++) {
        const top = i < 22;
        const x = r() * W * 1.1;
        const y = top ? r() * horizon * 0.5 : horizon * (0.5 + r() * 0.38);
        const w = W * (0.08 + r() * 0.16);
        const h = 4 + r() * 12;
        cloud(
          bctx,
          x,
          y,
          w,
          h,
          top ? "255,176,196" : "244,150,182",
          0.5 + r() * 0.35
        );
        cloud(
          bctx,
          x + w * 0.4,
          y - h * 0.4,
          w * 0.6,
          h * 0.5,
          "255,236,236",
          0.35
        );
      }

      cloud(
        bctx,
        W * 0.15,
        horizon,
        W * 0.5,
        horizon * 0.25,
        "255,226,214",
        0.55
      );

      function hill(base: number, amp: number, col: string, seed: number) {
        if (!bctx) return;
        const rr = rng(seed);
        const o1 = rr() * 9;
        const o2 = rr() * 9;
        bctx.fillStyle = col;
        bctx.beginPath();
        bctx.moveTo(0, horizon);
        for (let x = 0; x <= W; x += 8) {
          const n =
            Math.sin(x * 0.0021 + o1) * 0.6 +
            Math.sin(x * 0.0057 + o2) * 0.25;
          bctx.lineTo(x, horizon - base - amp * Math.max(0, n));
        }
        bctx.lineTo(W, horizon + 2);
        bctx.lineTo(0, horizon + 2);
        bctx.fill();
      }

      hill(0, H * 0.08, "rgba(196,150,176,0.55)", 3);
      hill(0, H * 0.04, "rgba(214,170,190,0.6)", 11);

      g = bctx.createLinearGradient(0, horizon, 0, H);
      g.addColorStop(0, "#f1bccb");
      g.addColorStop(0.2, "#ebafc0");
      g.addColorStop(0.55, "#b9a77c");
      g.addColorStop(1, "#6f8247");
      bctx.fillStyle = g;
      bctx.fillRect(0, horizon, W, H - horizon);
    }

    function build() {
      if (!container || !cv || !ctx || !bctx) return;
      DPR = Math.min(window.devicePixelRatio || 1, 1.25);
      W = container.clientWidth || window.innerWidth;
      H = container.clientHeight || 400;
      cv.width = bg.width = Math.max(1, Math.floor(W * DPR));
      cv.height = bg.height = Math.max(1, Math.floor(H * DPR));
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      horizon = H * 0.56;
      spriteCache.clear();
      paintBackground();

      mistGrad = ctx.createLinearGradient(
        0,
        horizon - 18,
        0,
        horizon + (H - horizon) * 0.3
      );
      mistGrad.addColorStop(0, "rgba(255,230,230,0)");
      mistGrad.addColorStop(0.3, "rgba(255,232,232,0.5)");
      mistGrad.addColorStop(1, "rgba(255,232,232,0)");

      const r = rng(42);
      const area = W * (H - horizon);
      const nFlowers = Math.min(620, Math.floor(area / 280));
      const nGrass = Math.min(620, Math.floor(area / 300));
      plants = [];
      const pinks = ["#f7a8c0", "#f48fb1", "#f9bcd0", "#ee7fa6", "#fbd0dc"];

      for (let i = 0; i < nFlowers + nGrass; i++) {
        const flower = i < nFlowers;
        const d = Math.pow(r(), flower ? 1.7 : 1.3);
        const y = horizon + 4 + d * (H - horizon);
        const s = 0.8 + d * d * (flower ? 18 : 22);
        const col = flower
          ? r() < 0.28
            ? "#ffffff"
            : pinks[(r() * pinks.length) | 0]
          : r() < 0.5
            ? "#8d9b58"
            : "#a8b06a";
        const petalsCount = 5 + ((r() * 3) | 0);
        const rot = r() * 6.28;
        const spriteData =
          flower && s >= 2.4
            ? getFlowerSprite(col, petalsCount, rot, s)
            : null;
        const nearLayer = s > 9;

        let batchIdx: number;
        if (flower) {
          batchIdx = nearLayer ? 1 : 0;
        } else if (col === "#8d9b58") {
          batchIdx = nearLayer ? 4 : 2;
        } else {
          batchIdx = nearLayer ? 5 : 3;
        }

        plants.push({
          flower,
          x: r() * (W + 40) - 20,
          y,
          s,
          h: s * (flower ? 3.4 : 2.6),
          ph: r() * 6.28,
          col,
          sprite: spriteData?.canvas ?? null,
          spriteHalf: spriteData?.half ?? 0,
          batchIdx,
          hx: 0,
          hy: 0,
          bend: 0,
        });
      }

      plants.sort((a, b) => a.y - b.y);
      petals = Array.from({ length: 20 }, () => ({
        x: r() * W,
        y: horizon + r() * (H - horizon) * 0.9,
        v: r(),
        ph: r() * 9,
      }));

      renderFrame(performance.now());
    }

    function wind(x: number, t: number) {
      const gust = Math.pow(0.5 + 0.5 * Math.sin(x * 0.0022 - t * 0.55), 3);
      const breeze = 0.18 * Math.sin(t * 1.1 + x * 0.01);
      return (
        0.12 +
        breeze +
        gust * (0.7 + 0.3 * Math.sin(t * 3.2 + x * 0.015))
      );
    }

    function renderFrame(ms: number) {
      if (disposed || !ctx) return;
      const t = ms / 1000;
      const amp = calm ? 0.25 : 1;

      ctx.drawImage(bg, 0, 0, W, H);
      ctx.lineCap = "round";

      for (let b = 0; b < 6; b++) buckets[b].length = 0;

      for (let i = 0; i < plants.length; i++) {
        const p = plants[i];
        const w = wind(p.x, t) * amp;
        const bend = (w + 0.05 * Math.sin(t * 2 + p.ph)) * p.h * 0.5;
        p.bend = bend;
        p.hx = p.x + bend;
        p.hy = p.y - p.h;
        buckets[p.batchIdx].push(p);
      }

      for (let b = 0; b < 6; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        const style = STEM_STYLES[b];
        ctx.strokeStyle = style.color;
        ctx.lineWidth = style.width;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          ctx.moveTo(p.x, p.y);
          ctx.quadraticCurveTo(
            p.x + p.bend * 0.15,
            p.y - p.h * 0.6,
            p.hx,
            p.hy
          );
        }
        ctx.stroke();
      }

      for (let i = 0; i < plants.length; i++) {
        const p = plants[i];
        if (!p.flower) continue;
        if (p.sprite) {
          const dim = p.spriteHalf * 2;
          ctx.drawImage(p.sprite, p.hx - p.spriteHalf, p.hy - p.spriteHalf, dim, dim);
        } else {
          ctx.fillStyle = p.col;
          const sz = p.s * 1.1;
          ctx.fillRect(p.hx, p.hy, sz, sz);
        }
      }

      ctx.fillStyle = "rgba(255,214,226,0.85)";
      ctx.beginPath();
      for (let i = 0; i < petals.length; i++) {
        const q = petals[i];
        const w = wind(q.x, t) * amp;
        q.x += (0.4 + w * 4) * (0.6 + q.v);
        q.y += Math.sin(t * 2 + q.ph) * 0.4 - w * 0.5;
        if (q.x > W + 10) {
          q.x = -10;
          q.y = horizon + Math.random() * (H - horizon) * 0.9;
        }
        ctx.moveTo(q.x + 3 + q.v * 2, q.y);
        ctx.ellipse(q.x, q.y, 3 + q.v * 2, 1.6, q.ph + t, 0, 7);
      }
      ctx.fill();

      if (mistGrad) {
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, horizon - 18, W, (H - horizon) * 0.3 + 18);
      }
    }

    function loop(ms: number) {
      if (disposed || !isInView || !isTabVisible) {
        rafId = null;
        return;
      }
      // Smooth 30fps cap keeps main thread completely free during scrolling
      if (ms - lastDrawMs >= 30) {
        lastDrawMs = ms;
        renderFrame(ms);
      }
      rafId = requestAnimationFrame(loop);
    }

    function syncAnimation() {
      if (disposed) return;
      const shouldRun = isInView && isTabVisible && !calm;
      if (shouldRun && rafId === null) {
        rafId = requestAnimationFrame(loop);
      } else if (!shouldRun && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        syncAnimation();
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      syncAnimation();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const resizeObserver = new ResizeObserver(build);
    resizeObserver.observe(container);
    build();
    syncAnimation();

    return () => {
      disposed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      spriteCache.clear();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 bg-[#e9b8cb]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
