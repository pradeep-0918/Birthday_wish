export interface FaceFocalSpec {
  cx: number;
  cy: number;
  zoom: number;
  aspectRatio: number;
}

export interface DetectedFaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FaceCropBoxLayout {
  widthPct: number;
  heightPct: number;
  leftPct: number;
  topPct: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function computeFaceCropFromBoxes(
  boxes: DetectedFaceBox[],
  imgWidth: number,
  imgHeight: number
): FaceFocalSpec {
  const safeW = Math.max(1, imgWidth);
  const safeH = Math.max(1, imgHeight);
  const ar = safeW / safeH;
  const rw = safeW >= safeH ? ar : 1.0;
  const rh = safeW >= safeH ? 1.0 : 1.0 / ar;

  if (!boxes || boxes.length === 0) {
    return {
      cx: 0.5,
      cy: 0.25,
      zoom: 1.0,
      aspectRatio: Number(ar.toFixed(4)),
    };
  }

  const normalized = boxes.map((b) => ({
    x: clamp(b.x / safeW, 0, 1),
    y: clamp(b.y / safeH, 0, 1),
    w: clamp(b.width / safeW, 0.01, 1),
    h: clamp(b.height / safeH, 0.01, 1),
  }));

  const maxArea = Math.max(...normalized.map((b) => b.w * b.h));
  const significant = normalized.filter((b) => b.w * b.h >= maxArea * 0.22);
  const active = significant.length > 0 ? significant : normalized;

  const minX = Math.min(...active.map((b) => b.x));
  const minY = Math.min(...active.map((b) => b.y));
  const maxX = Math.max(...active.map((b) => b.x + b.w));
  const maxY = Math.max(...active.map((b) => b.y + b.h));

  const fw = maxX - minX;
  const fh = maxY - minY;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2 - 0.04 * fh;

  const paddedW = active.length >= 2 ? Math.max(fw * 1.32, fh * 1.55) : Math.max(fw * 1.85, fh * 1.55);
  const paddedH = active.length >= 2 ? fh * 1.75 : fh * 1.85;

  const span = maxSpan(paddedW * rw, paddedH * rh);
  const zoom = clamp(1.0 / Math.max(span, 0.05), 1.0, 2.65);

  return {
    cx: Number(cx.toFixed(4)),
    cy: Number(cy.toFixed(4)),
    zoom: Number(zoom.toFixed(3)),
    aspectRatio: Number(ar.toFixed(4)),
  };
}

function maxSpan(a: number, b: number): number {
  return Math.max(a, b);
}

/**
 * Computes exact percentage dimensions & offsets for an <img> inside a 1:1 overflow-hidden
 * container so the target face (cx, cy) sits centered at (50%, 50%) with zero edge gaps.
 */
export function computeFaceCropLayout(focal: FaceFocalSpec): FaceCropBoxLayout {
  const ar = Number.isFinite(focal.aspectRatio) && focal.aspectRatio > 0 ? focal.aspectRatio : 1;
  const zoom = clamp(Number.isFinite(focal.zoom) ? focal.zoom : 1, 1, 2.65);
  const cx = clamp(Number.isFinite(focal.cx) ? focal.cx : 0.5, 0, 1);
  const cy = clamp(Number.isFinite(focal.cy) ? focal.cy : 0.25, 0, 1);

  const rw = ar >= 1 ? ar : 1;
  const rh = ar >= 1 ? 1 : 1 / ar;

  const imgW = rw * zoom;
  const imgH = rh * zoom;

  const left = clamp(0.5 - cx * imgW, 1 - imgW, 0);
  const top = clamp(0.5 - cy * imgH, 1 - imgH, 0);

  return {
    widthPct: Number((imgW * 100).toFixed(3)),
    heightPct: Number((imgH * 100).toFixed(3)),
    leftPct: Number((left * 100).toFixed(3)),
    topPct: Number((top * 100).toFixed(3)),
  };
}
