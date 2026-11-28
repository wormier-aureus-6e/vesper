/**
 * Pure geometry and math helpers for Vesper.
 */

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hypot(dx, dy) {
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Shortest Euclidean distance from point (px, py) to segment (x1, y1)-(x2, y2).
 */
export function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq <= 1e-9) {
    return hypot(px - x1, py - y1);
  }
  const t = clamp(((px - x1) * vx + (py - y1) * vy) / lenSq, 0, 1);
  const projX = x1 + t * vx;
  const projY = y1 + t * vy;
  return hypot(px - projX, py - projY);
}

/**
 * Exact 2D line-segment intersection test between segment A (a1 -> a2)
 * and segment B (b1 -> b2).
 * Safely handles parallel and zero-length segments without NaN.
 * @param {{ x: number, y: number }} a1
 * @param {{ x: number, y: number }} a2
 * @param {{ x: number, y: number }} b1
 * @param {{ x: number, y: number }} b2
 * @returns {{ hit: boolean, t: number, u: number, x: number, y: number }}
 */
export function segmentsIntersect(a1, a2, b1, b2) {
  const rX = a2.x - a1.x;
  const rY = a2.y - a1.y;
  const sX = b2.x - b1.x;
  const sY = b2.y - b1.y;

  const denom = rX * sY - rY * sX;
  if (Math.abs(denom) < 1e-9) {
    return { hit: false, t: 0, u: 0, x: 0, y: 0 };
  }

  const qpx = b1.x - a1.x;
  const qpy = b1.y - a1.y;

  const t = (qpx * sY - qpy * sX) / denom;
  const u = (qpx * rY - qpy * rX) / denom;

  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return {
      hit: true,
      t,
      u,
      x: a1.x + t * rX,
      y: a1.y + t * rY
    };
  }

  return { hit: false, t, u, x: 0, y: 0 };
}
