import { clamp } from './math.mjs';
import { SCALES } from '../audio/scales.mjs';

/**
 * Compact normalized scene encoder/decoder for URL sharing (#scene=...).
 * Works cleanly in both browser and Node.js environments.
 */

function toBase64Url(str) {
  let base64;
  if (typeof Buffer !== 'undefined') {
    base64 = Buffer.from(str, 'utf8').toString('base64');
  } else {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    base64 = btoa(bin);
  }
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64url) {
  let b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(b64, 'base64').toString('utf8');
  }
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

const r4 = (n) => Math.round(n * 10000) / 10000;

/**
 * Encode an engine's current constellation (wells, strings, emitters, scale)
 * into a URL-safe base64url string.
 */
export function encodeScene(engine) {
  const w = Math.max(1, engine.width);
  const h = Math.max(1, engine.height);
  const minDim = Math.min(w, h);

  const payload = {
    v: 1,
    sc: SCALES[engine.scale] ? engine.scale : 'pentatonic',
    tf: r4(engine.trailFade ?? 0.055),
    w: engine.wells.map((well) => [
      r4(well.x / w),
      r4(well.y / h),
      well.polarity >= 0 ? 1 : -1,
      r4(well.mass)
    ]),
    s: engine.strings.map((str) => [
      r4(str.x1 / w),
      r4(str.y1 / h),
      r4(str.x2 / w),
      r4(str.y2 / h)
    ]),
    e: engine.emitters.map((em) => [
      r4(em.x / w),
      r4(em.y / h),
      r4(em.vx / minDim),
      r4(em.vy / minDim),
      r4(em.interval),
      Math.round(em.hue)
    ])
  };

  return toBase64Url(JSON.stringify(payload));
}

/**
 * Decode a base64url scene string into normalized scene data scaled to (width, height).
 * Returns `null` if the string is malformed or invalid.
 */
export function decodeScene(encoded, width = 1000, height = 650) {
  if (typeof encoded !== 'string' || encoded.trim().length === 0) return null;
  try {
    const raw = fromBase64Url(encoded.trim());
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || data.v !== 1) return null;

    const w = Math.max(1, width);
    const h = Math.max(1, height);
    const minDim = Math.min(w, h);

    const scale = SCALES[data.sc] ? data.sc : 'pentatonic';
    const trailFade = clamp(Number(data.tf) || 0.055, 0.015, 0.25);

    const wells = Array.isArray(data.w)
      ? data.w
          .filter((item) => Array.isArray(item) && item.length >= 4 && item.every(Number.isFinite))
          .slice(0, 32)
          .map(([nx, ny, pol, mass]) => ({
            x: clamp(nx, -0.5, 1.5) * w,
            y: clamp(ny, -0.5, 1.5) * h,
            polarity: pol >= 0 ? 1 : -1,
            mass: clamp(mass, 0.3, 2.5)
          }))
      : [];

    const strings = Array.isArray(data.s)
      ? data.s
          .filter((item) => Array.isArray(item) && item.length >= 4 && item.every(Number.isFinite))
          .slice(0, 64)
          .map(([x1, y1, x2, y2]) => ({
            x1: clamp(x1, -0.5, 1.5) * w,
            y1: clamp(y1, -0.5, 1.5) * h,
            x2: clamp(x2, -0.5, 1.5) * w,
            y2: clamp(y2, -0.5, 1.5) * h
          }))
      : [];

    const emitters = Array.isArray(data.e)
      ? data.e
          .filter((item) => Array.isArray(item) && item.length >= 6 && item.every(Number.isFinite))
          .slice(0, 16)
          .map(([nx, ny, vx, vy, interval, hue]) => ({
            x: clamp(nx, -0.5, 1.5) * w,
            y: clamp(ny, -0.5, 1.5) * h,
            vx: clamp(vx, -2, 2) * minDim,
            vy: clamp(vy, -2, 2) * minDim,
            interval: clamp(interval, 0.4, 8),
            hue: ((hue % 360) + 360) % 360
          }))
      : [];

    return {
      scale,
      trailFade,
      wells,
      strings,
      emitters
    };
  } catch {
    return null;
  }
}
