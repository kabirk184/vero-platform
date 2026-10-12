/**
 * VÉRO Photo Room Compositor — Analysis Utilities
 *
 * Analyzes an uploaded room photograph to extract lighting characteristics
 * (warmth, brightness, dominant light direction) so the Three.js furniture
 * renderer can match them.
 *
 * Returns:
 *   warmth       0 (cold/blue) → 1 (warm/orange)
 *   brightness   0 (dark) → 1 (bright)
 *   lightX       -1 (left) → 1 (right)   estimated dominant light source X
 *   lightY       0 → 1                    estimated light elevation
 *   horizonY     0 → 1 (normalized)       estimated horizon line position
 */

export interface PhotoAnalysis {
  warmth: number;
  brightness: number;
  lightX: number;
  lightY: number;
  horizonY: number;
  ambientStrength: number;
  directionalStrength: number;
}

export function analyzePhoto(img: HTMLImageElement): PhotoAnalysis {
  const W = Math.min(img.naturalWidth || img.width, 320);
  const H = Math.min(img.naturalHeight || img.height, 200);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return defaultAnalysis();

  ctx.drawImage(img, 0, 0, W, H);
  const { data } = ctx.getImageData(0, 0, W, H);

  // ── 1. Gather per-row brightness to find horizon (where brightness gradient
  //       changes fastest — typically wall/floor transition)
  const rowBrightness: number[] = [];
  for (let row = 0; row < H; row++) {
    let sum = 0;
    for (let col = 0; col < W; col++) {
      const i = (row * W + col) * 4;
      sum += (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
    }
    rowBrightness.push(sum / W);
  }

  // Find row with steepest brightness gradient (floor/wall boundary)
  let maxGrad = 0;
  let horizonRow = Math.floor(H * 0.5);
  for (let r = 1; r < H - 1; r++) {
    const grad = Math.abs(rowBrightness[r + 1] - rowBrightness[r - 1]);
    if (grad > maxGrad) {
      maxGrad = grad;
      horizonRow = r;
    }
  }
  const horizonY = Math.max(0.3, Math.min(0.75, horizonRow / H));

  // ── 2. Overall warmth (R vs B channel bias)
  let totalR = 0, totalG = 0, totalB = 0, count = 0;
  for (let i = 0; i < data.length; i += 16) {
    totalR += data[i];
    totalG += data[i + 1];
    totalB += data[i + 2];
    count++;
  }
  const avgR = totalR / count / 255;
  const avgG = totalG / count / 255;
  const avgB = totalB / count / 255;
  const warmth = Math.max(0, Math.min(1, 0.5 + (avgR - avgB) * 1.5));
  const brightness = Math.max(0.1, Math.min(1, (avgR + avgG + avgB) / 3));

  // ── 3. Find brightest region for dominant light direction
  //       Divide image into quadrants; brightest quadrant = light source side
  const quadrants = [0, 0, 0, 0]; // TL, TR, BL, BR
  const halfW = Math.floor(W / 2);
  const halfH = Math.floor(H / 2);

  for (let row = 0; row < H; row++) {
    for (let col = 0; col < W; col++) {
      const i = (row * W + col) * 4;
      const lum = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      const qx = col < halfW ? 0 : 1;
      const qy = row < halfH ? 0 : 1;
      quadrants[qy * 2 + qx] += lum;
    }
  }

  const total = quadrants.reduce((a, b) => a + b, 1);
  // Weighted horizontal center of brightness
  const rightWeight = (quadrants[1] + quadrants[3]) / total;
  const topWeight = (quadrants[0] + quadrants[1]) / total;
  const lightX = (rightWeight - 0.5) * 2; // -1 left, +1 right
  const lightY = Math.max(0.3, Math.min(0.9, topWeight + 0.2));

  // ── 4. Contrast → ambient vs directional balance
  let minL = 1, maxL = 0;
  for (let i = 0; i < data.length; i += 8) {
    const l = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
    if (l < minL) minL = l;
    if (l > maxL) maxL = l;
  }
  const contrast = maxL - minL;
  const ambientStrength = Math.max(0.3, 1 - contrast * 0.6);
  const directionalStrength = Math.max(0.4, contrast * 1.2);

  return { warmth, brightness, lightX, lightY, horizonY, ambientStrength, directionalStrength };
}

function defaultAnalysis(): PhotoAnalysis {
  return {
    warmth: 0.6,
    brightness: 0.6,
    lightX: 0.4,
    lightY: 0.7,
    horizonY: 0.5,
    ambientStrength: 0.6,
    directionalStrength: 0.8,
  };
}
