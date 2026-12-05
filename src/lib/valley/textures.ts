import * as THREE from "three";

const TILE_SIZE = 256;
const COLS = 4;
const ROWS = 2;

function drawSoftGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  innerAlpha: number
) {
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  grad.addColorStop(0, `rgba(255, 255, 255, ${innerAlpha})`);
  grad.addColorStop(0.45, `rgba(255, 255, 255, ${innerAlpha * 0.35})`);
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawCosmosFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  drawSoftGlow(ctx, cx, cy, 98, 0.22);

  const petals = 5;
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, -10, 0, -96);
    grad.addColorStop(0, "rgba(255, 238, 210, 0.95)");
    grad.addColorStop(0.35, "rgba(255, 255, 255, 0.96)");
    grad.addColorStop(0.85, "rgba(255, 255, 255, 0.72)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(36, -34, 42, -88, 0, -96);
    ctx.bezierCurveTo(-42, -88, -36, -34, 0, -8);
    ctx.fill();
    ctx.restore();
  }

  // Luminous stamen core
  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
  core.addColorStop(0, "rgba(255, 250, 220, 1)");
  core.addColorStop(0.55, "rgba(255, 215, 130, 0.95)");
  core.addColorStop(1, "rgba(255, 190, 90, 0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();
}

function drawAsterFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  drawSoftGlow(ctx, cx, cy, 102, 0.2);

  const petals = 12;
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2;
    const len = i % 2 === 0 ? 96 : 84;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, -8, 0, -len);
    grad.addColorStop(0, "rgba(255, 244, 225, 0.95)");
    grad.addColorStop(0.5, "rgba(255, 255, 255, 0.92)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0.08)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.quadraticCurveTo(18, -len * 0.55, 0, -len);
    ctx.quadraticCurveTo(-18, -len * 0.55, 0, -10);
    ctx.fill();
    ctx.restore();
  }

  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
  core.addColorStop(0, "rgba(255, 255, 235, 1)");
  core.addColorStop(0.65, "rgba(255, 224, 150, 0.9)");
  core.addColorStop(1, "rgba(255, 200, 100, 0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();
}

function drawAnemoneFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  drawSoftGlow(ctx, cx, cy, 100, 0.24);

  const petals = 6;
  for (let layer = 0; layer < 2; layer++) {
    const count = petals;
    const offset = layer * (Math.PI / petals);
    const radius = layer === 0 ? 92 : 70;
    const alpha = layer === 0 ? 0.85 : 0.95;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + offset;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      const grad = ctx.createRadialGradient(0, -radius * 0.5, 4, 0, -radius * 0.5, radius * 0.62);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(0.75, `rgba(255, 250, 245, ${alpha * 0.72})`);
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.48, radius * 0.36, radius * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 20);
  core.addColorStop(0, "rgba(255, 252, 230, 1)");
  core.addColorStop(0.7, "rgba(255, 210, 140, 0.85)");
  core.addColorStop(1, "rgba(255, 190, 100, 0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();
}

function drawBlossomCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  drawSoftGlow(ctx, cx, cy, 100, 0.18);

  const subCenters = [
    { x: -30, y: -26, r: 44, rot: 0.2 },
    { x: 34, y: -18, r: 40, rot: 0.9 },
    { x: -12, y: 32, r: 42, rot: 1.5 },
    { x: 26, y: 28, r: 34, rot: 2.1 },
  ];

  for (const sub of subCenters) {
    const sx = cx + sub.x;
    const sy = cy + sub.y;
    for (let i = 0; i < 5; i++) {
      const a = sub.rot + (i / 5) * Math.PI * 2;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a);
      const grad = ctx.createLinearGradient(0, -3, 0, -sub.r);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.7, "rgba(255, 255, 255, 0.78)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, -sub.r * 0.5, sub.r * 0.34, sub.r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawSoftGlow(ctx, sx, sy, 12, 0.95);
  }
}

function drawSingleLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const grad = ctx.createLinearGradient(0, 0, 0, -length);
  grad.addColorStop(0, `rgba(180, 220, 185, ${alpha * 0.75})`);
  grad.addColorStop(0.55, `rgba(240, 255, 240, ${alpha})`);
  grad.addColorStop(1, `rgba(210, 245, 215, ${alpha * 0.15})`);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(width, -length * 0.32, width * 0.7, -length * 0.78, 0, -length);
  ctx.bezierCurveTo(-width * 0.7, -length * 0.78, -width, -length * 0.32, 0, 0);
  ctx.fill();

  // Subtle central vein
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.35})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, -length * 0.85);
  ctx.stroke();

  ctx.restore();
}

function drawFernLeafSpray(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  drawSingleLeaf(ctx, cx, cy + 52, -0.45, 108, 28, 0.85);
  drawSingleLeaf(ctx, cx, cy + 56, 0.04, 124, 30, 0.95);
  drawSingleLeaf(ctx, cx, cy + 52, 0.52, 104, 26, 0.82);
}

function drawBroadLeafCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
) {
  drawSingleLeaf(ctx, cx - 10, cy + 44, -0.65, 96, 36, 0.78);
  drawSingleLeaf(ctx, cx + 8, cy + 44, 0.6, 94, 34, 0.8);
  drawSingleLeaf(ctx, cx, cy + 52, -0.05, 114, 42, 0.92);
}

function drawBokehOrb(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 106);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.28, "rgba(255, 255, 255, 0.72)");
  grad.addColorStop(0.65, "rgba(255, 255, 255, 0.2)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 106, 0, Math.PI * 2);
  ctx.fill();
}

function drawLightRay(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.22);
  const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 106);
  grad.addColorStop(0, "rgba(255, 248, 232, 0.65)");
  grad.addColorStop(0.4, "rgba(235, 242, 255, 0.24)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.scale(0.45, 1.0);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 106, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Generates a 4x2 botanical sprite atlas texture for flowers, leaves, bokeh orbs, and light rays.
 */
export function createValleyAtlasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TILE_SIZE * COLS;
  canvas.height = TILE_SIZE * ROWS;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to create 2D context for valley atlas");
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const drawers = [
    drawCosmosFlower,
    drawAsterFlower,
    drawAnemoneFlower,
    drawBlossomCluster,
    drawFernLeafSpray,
    drawBroadLeafCluster,
    drawBokehOrb,
    drawLightRay,
  ];

  drawers.forEach((drawFn, idx) => {
    const col = idx % COLS;
    const row = Math.floor(idx / COLS);
    const cx = col * TILE_SIZE + TILE_SIZE / 2;
    const cy = row * TILE_SIZE + TILE_SIZE / 2;
    drawFn(ctx, cx, cy);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.flipY = false;
  texture.needsUpdate = true;

  return texture;
}
