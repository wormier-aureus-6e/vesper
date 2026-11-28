import { clamp, hypot, pointToSegmentDistance, segmentsIntersect } from './math.mjs';
import { findPreset } from './presets.mjs';

/**
 * Pure simulation engine for Vesper.
 * Zero DOM dependencies so it runs deterministically in both browser and Node tests.
 */
export class VesperEngine {
  constructor(width = 1000, height = 650) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.wells = [];
    this.strings = [];
    this.particles = [];
    this.emitters = [];
    this.ripples = [];
    this.time = 0;
    this.scale = 'pentatonic';
    this.trailFade = 0.055;
    this.maxParticles = 240;
    this.activePresetId = 'binary-waltz';
    this._nextId = 1;
  }

  _genId(prefix) {
    const id = `${prefix}-${this._nextId}`;
    this._nextId += 1;
    return id;
  }

  /**
   * Resize the simulation world while preserving relative spatial proportions.
   */
  resize(newWidth, newHeight) {
    const w = Math.max(1, newWidth);
    const h = Math.max(1, newHeight);
    if (w === this.width && h === this.height) return;

    const sx = w / this.width;
    const sy = h / this.height;

    for (const well of this.wells) {
      well.x *= sx;
      well.y *= sy;
    }
    for (const str of this.strings) {
      str.x1 *= sx;
      str.y1 *= sy;
      str.x2 *= sx;
      str.y2 *= sy;
      str.length = hypot(str.x2 - str.x1, str.y2 - str.y1);
    }
    for (const em of this.emitters) {
      em.x *= sx;
      em.y *= sy;
      em.vx *= sx;
      em.vy *= sy;
    }
    for (const p of this.particles) {
      p.x *= sx;
      p.y *= sy;
      p.prevX *= sx;
      p.prevY *= sy;
      p.vx *= sx;
      p.vy *= sy;
    }
    for (const r of this.ripples) {
      r.x *= sx;
      r.y *= sy;
    }

    this.width = w;
    this.height = h;
  }

  clearAll() {
    this.wells = [];
    this.strings = [];
    this.particles = [];
    this.emitters = [];
    this.ripples = [];
    this.time = 0;
  }

  clearParticles() {
    this.particles = [];
    this.ripples = [];
  }

  /**
   * Load one of the curated constellation presets.
   */
  loadPreset(presetId) {
    const preset = findPreset(presetId);
    this.clearAll();
    this.activePresetId = preset.id;
    this.scale = preset.scale;
    this.trailFade = preset.trailFade;

    const minDim = Math.min(this.width, this.height);

    for (const w of preset.wells) {
      this.addWell(w.x * this.width, w.y * this.height, w.polarity, w.mass);
    }
    for (const s of preset.strings) {
      this.addString(
        s.x1 * this.width,
        s.y1 * this.height,
        s.x2 * this.width,
        s.y2 * this.height
      );
    }
    for (const em of preset.emitters) {
      this.emitters.push({
        id: this._genId('em'),
        x: em.x * this.width,
        y: em.y * this.height,
        vx: em.vx * minDim,
        vy: em.vy * minDim,
        interval: em.interval,
        timer: 0,
        hue: em.hue
      });
    }
    for (const p of preset.particles) {
      this.spawnParticle(
        p.x * this.width,
        p.y * this.height,
        p.vx * minDim,
        p.vy * minDim,
        p.hue
      );
    }
    return preset;
  }

  addWell(x, y, polarity = 1, mass = 1.0) {
    const well = {
      id: this._genId('well'),
      x,
      y,
      polarity: polarity >= 0 ? 1 : -1,
      mass: clamp(mass, 0.3, 2.5),
      pulse: Math.random() * Math.PI * 2
    };
    this.wells.push(well);
    return well;
  }

  addString(x1, y1, x2, y2) {
    const length = hypot(x2 - x1, y2 - y1);
    if (length < 10) return null;
    const str = {
      id: this._genId('str'),
      x1,
      y1,
      x2,
      y2,
      length,
      vibration: 0,
      vibrationPhase: 0,
      lastPluckTime: -10,
      pluckHitRatio: 0.5
    };
    this.strings.push(str);
    return str;
  }

  spawnParticle(x, y, vx = 0, vy = 0, hue = 44) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    const particle = {
      id: this._genId('pt'),
      x,
      y,
      prevX: x,
      prevY: y,
      vx,
      vy,
      hue,
      age: 0,
      maxAge: 28 + Math.random() * 14
    };
    this.particles.push(particle);
    return particle;
  }

  /**
   * Remove the nearest well, string, or emitter within `radius` pixels.
   * @returns {boolean} true if an object was removed
   */
  eraseNear(x, y, radius = 26) {
    let bestType = null;
    let bestIndex = -1;
    let bestDist = radius;

    this.wells.forEach((w, idx) => {
      const d = hypot(w.x - x, w.y - y);
      if (d < bestDist) {
        bestDist = d;
        bestType = 'well';
        bestIndex = idx;
      }
    });

    this.strings.forEach((s, idx) => {
      const d = pointToSegmentDistance(x, y, s.x1, s.y1, s.x2, s.y2);
      if (d < bestDist) {
        bestDist = d;
        bestType = 'string';
        bestIndex = idx;
      }
    });

    this.emitters.forEach((em, idx) => {
      const d = hypot(em.x - x, em.y - y);
      if (d < bestDist) {
        bestDist = d;
        bestType = 'emitter';
        bestIndex = idx;
      }
    });

    if (bestType === 'well') {
      this.wells.splice(bestIndex, 1);
      return true;
    }
    if (bestType === 'string') {
      this.strings.splice(bestIndex, 1);
      return true;
    }
    if (bestType === 'emitter') {
      this.emitters.splice(bestIndex, 1);
      return true;
    }
    return false;
  }

  /**
   * Compute normalized pitch scalar [0, 1] from a string's length relative to viewport.
   * Shorter strings produce higher notes; longer strings produce lower notes.
   */
  _normalizedPitchForString(str) {
    const minDim = Math.min(this.width, this.height);
    const minLen = Math.max(24, minDim * 0.08);
    const maxLen = Math.max(minLen + 1, minDim * 0.65);
    const norm = 1 - clamp((str.length - minLen) / (maxLen - minLen), 0, 1);
    return norm;
  }

  /**
   * Advance the physics simulation by `dt` seconds.
   * @param {number} rawDt
   * @returns {{ plucks: Array<{ stringId: string, x: number, y: number, speed: number, normalizedLength: number, pan: number }> }}
   */
  step(rawDt) {
    const dt = clamp(Number.isFinite(rawDt) ? rawDt : 0.016, 0.001, 0.05);
    this.time += dt;
    const plucks = [];

    // 1. Tick emitters gently while under capacity
    for (const em of this.emitters) {
      em.timer += dt;
      if (em.timer >= em.interval) {
        em.timer -= em.interval;
        if (this.particles.length < Math.min(this.maxParticles, 85)) {
          const jitterAngle = (Math.random() - 0.5) * 0.06;
          const cos = Math.cos(jitterAngle);
          const sin = Math.sin(jitterAngle);
          const vx = em.vx * cos - em.vy * sin;
          const vy = em.vx * sin + em.vy * cos;
          this.spawnParticle(em.x, em.y, vx, vy, em.hue);
        }
      }
    }

    // 2. Integrate particle motion under gravity wells
    const minDim = Math.min(this.width, this.height);
    const gravityStrength = minDim * minDim * 0.24;
    const softeningSq = Math.pow(Math.max(28, minDim * 0.065), 2);
    const maxSpeed = Math.max(420, minDim * 1.15);
    const damping = Math.pow(0.996, dt * 60);
    const margin = 180;

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.age += dt;
      p.prevX = p.x;
      p.prevY = p.y;

      let ax = 0;
      let ay = 0;

      for (const well of this.wells) {
        const dx = well.x - p.x;
        const dy = well.y - p.y;
        const distSq = dx * dx + dy * dy + softeningSq;
        const dist = Math.sqrt(distSq);
        const force = (well.polarity * well.mass * gravityStrength) / distSq;
        ax += (dx / dist) * force;
        ay += (dy / dist) * force;
      }

      p.vx = (p.vx + ax * dt) * damping;
      p.vy = (p.vy + ay * dt) * damping;

      const speed = hypot(p.vx, p.vy);
      if (speed > maxSpeed) {
        const scale = maxSpeed / speed;
        p.vx *= scale;
        p.vy *= scale;
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // 3. String crossing detection
      const segA1 = { x: p.prevX, y: p.prevY };
      const segA2 = { x: p.x, y: p.y };

      for (const str of this.strings) {
        const hit = segmentsIntersect(
          segA1,
          segA2,
          { x: str.x1, y: str.y1 },
          { x: str.x2, y: str.y2 }
        );
        if (hit.hit && this.time - str.lastPluckTime >= 0.07) {
          str.lastPluckTime = this.time;
          str.vibration = Math.min(1.5, str.vibration + clamp(speed / 240, 0.35, 1.1));
          str.pluckHitRatio = hit.u;

          const pan = clamp((hit.x / this.width) * 2 - 1, -0.9, 0.9);
          const normLen = this._normalizedPitchForString(str);

          this.ripples.push({
            x: hit.x,
            y: hit.y,
            radius: 4,
            maxRadius: 48 + clamp(speed * 0.12, 8, 40),
            alpha: 0.9,
            hue: p.hue
          });

          plucks.push({
            stringId: str.id,
            x: hit.x,
            y: hit.y,
            speed,
            normalizedLength: normLen,
            pan
          });
        }
      }

      // 4. Cull far out-of-bounds or expired particles
      if (
        p.age > p.maxAge ||
        p.x < -margin ||
        p.x > this.width + margin ||
        p.y < -margin ||
        p.y > this.height + margin
      ) {
        this.particles.splice(i, 1);
      }
    }

    // 5. Decay string vibrations & ripples
    for (const str of this.strings) {
      if (str.vibration > 0.001) {
        str.vibration *= Math.pow(0.92, dt * 60);
        str.vibrationPhase += dt * 44;
      } else {
        str.vibration = 0;
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i -= 1) {
      const r = this.ripples[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 6.5);
      r.alpha -= dt * 1.15;
      if (r.alpha <= 0.01) {
        this.ripples.splice(i, 1);
      }
    }

    for (const well of this.wells) {
      well.pulse += dt * 1.6;
    }

    return { plucks };
  }
}
