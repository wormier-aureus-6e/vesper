import { hypot } from '../sim/math.mjs';

/**
 * HiDPI Canvas renderer for Vesper.
 * Draws persistent starlight trails, glowing astrolabe wells, vibrating chime strings,
 * expanding pluck ripples, interactive tool previews, and high-res postcard exports.
 */
export class VesperRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.dpr = 1;
    this.width = 1000;
    this.height = 650;
    this.stars = [];
    this._needsHardClear = true;
  }

  resize(width, height, dpr = 1) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.min(2.5, Math.max(1, dpr));
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this._generateBackdropStars();
    this._needsHardClear = true;
  }

  requestHardClear() {
    this._needsHardClear = true;
  }

  _generateBackdropStars() {
    const count = Math.min(160, Math.max(60, Math.round((this.width * this.height) / 11000)));
    this.stars = [];
    for (let i = 0; i < count; i += 1) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.45 + Math.random() * 1.15,
        alpha: 0.08 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  render(engine, interaction = null) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Background fade for luminous orbital ribbons
    if (this._needsHardClear) {
      ctx.fillStyle = '#070a12';
      ctx.fillRect(0, 0, this.width, this.height);
      this._needsHardClear = false;
    } else {
      ctx.fillStyle = `rgba(7, 10, 18, ${engine.trailFade ?? 0.055})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 2. Subtle twinkling background starfield
    for (const st of this.stars) {
      const tw = 0.72 + 0.28 * Math.sin(engine.time * 0.9 + st.phase);
      ctx.fillStyle = `rgba(218, 228, 255, ${(st.alpha * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Expanding pluck ripples
    for (const r of engine.ripples) {
      ctx.save();
      ctx.strokeStyle = `hsla(${r.hue}, 92%, 72%, ${Math.max(0, r.alpha).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Harmonic light-strings with vibrating quadratic Bezier displacement
    for (const str of engine.strings) {
      this._drawString(ctx, str);
    }

    // 5. Particle trails & luminous heads
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of engine.particles) {
      const lifeFade = Math.min(1, Math.min(p.age * 2.5, (p.maxAge - p.age) * 0.6));
      const alpha = Math.max(0.15, Math.min(1, lifeFade));

      ctx.strokeStyle = `hsla(${p.hue}, 95%, 72%, ${(0.72 * alpha).toFixed(3)})`;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();

      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 9);
      glow.addColorStop(0, `hsla(${p.hue}, 100%, 92%, ${(0.95 * alpha).toFixed(3)})`);
      glow.addColorStop(0.45, `hsla(${p.hue}, 92%, 66%, ${(0.35 * alpha).toFixed(3)})`);
      glow.addColorStop(1, `hsla(${p.hue}, 92%, 60%, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Gentle emitter halos
    for (const em of engine.emitters) {
      const beat = 0.5 + 0.5 * Math.sin(engine.time * 2.4);
      ctx.save();
      ctx.strokeStyle = `hsla(${em.hue}, 85%, 74%, ${(0.18 + 0.14 * beat).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.arc(em.x, em.y, 8 + beat * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Gravity wells (Golden Stars & Cyan Repulsor Moons)
    for (const well of engine.wells) {
      this._drawWell(ctx, well, engine.time);
    }

    // 8. Interactive tool drag / hover preview
    if (interaction) {
      this._drawInteractionPreview(ctx, interaction);
    }

    ctx.restore();
  }

  _drawString(ctx, str) {
    const dx = str.x2 - str.x1;
    const dy = str.y2 - str.y1;
    const len = str.length || hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const vib = str.vibration || 0;
    const amp = vib * 16 * Math.sin(str.vibrationPhase || 0);
    const t = str.pluckHitRatio ?? 0.5;
    const ctrlX = str.x1 + dx * t + nx * amp;
    const ctrlY = str.y1 + dy * t + ny * amp;

    ctx.save();
    // Soft outer glow when plucked
    if (vib > 0.02) {
      ctx.strokeStyle = `rgba(247, 207, 118, ${Math.min(0.65, vib * 0.55).toFixed(3)})`;
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(str.x1, str.y1);
      ctx.quadraticCurveTo(ctrlX, ctrlY, str.x2, str.y2);
      ctx.stroke();
    }

    // Core harmonic filament
    const grad = ctx.createLinearGradient(str.x1, str.y1, str.x2, str.y2);
    const bright = Math.min(1, 0.42 + vib * 0.58);
    grad.addColorStop(0, `rgba(126, 212, 248, ${(0.35 * bright).toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(248, 224, 160, ${(0.9 * bright).toFixed(3)})`);
    grad.addColorStop(1, `rgba(126, 212, 248, ${(0.35 * bright).toFixed(3)})`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.4 + vib * 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(str.x1, str.y1);
    ctx.quadraticCurveTo(ctrlX, ctrlY, str.x2, str.y2);
    ctx.stroke();

    // Anchor starlight pins at string endpoints
    ctx.fillStyle = `rgba(248, 224, 160, ${(0.55 + vib * 0.4).toFixed(3)})`;
    for (const [px, py] of [
      [str.x1, str.y1],
      [str.x2, str.y2]
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawWell(ctx, well, time) {
    const isAttractor = well.polarity >= 0;
    const coreRgb = isAttractor ? '247, 201, 107' : '110, 214, 247';
    const outerRadius = 22 + well.mass * 10 + Math.sin(well.pulse) * 2;

    ctx.save();
    // Atmospheric halo
    const halo = ctx.createRadialGradient(well.x, well.y, 1, well.x, well.y, outerRadius * 1.8);
    halo.addColorStop(0, `rgba(${coreRgb}, 0.52)`);
    halo.addColorStop(0.35, `rgba(${coreRgb}, 0.16)`);
    halo.addColorStop(1, `rgba(${coreRgb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(well.x, well.y, outerRadius * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Astrolabe orbital ring
    ctx.strokeStyle = `rgba(${coreRgb}, 0.45)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(well.x, well.y, outerRadius * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating subtle ticks
    const tickAngle = time * (isAttractor ? 0.35 : -0.45);
    ctx.strokeStyle = `rgba(${coreRgb}, 0.72)`;
    for (let i = 0; i < 4; i += 1) {
      const a = tickAngle + (i * Math.PI) / 2;
      const r1 = outerRadius * 0.68;
      const r2 = outerRadius * 0.88;
      ctx.beginPath();
      ctx.moveTo(well.x + Math.cos(a) * r1, well.y + Math.sin(a) * r1);
      ctx.lineTo(well.x + Math.cos(a) * r2, well.y + Math.sin(a) * r2);
      ctx.stroke();
    }

    // Core jewel
    ctx.fillStyle = isAttractor ? '#fff2cc' : '#dcf8ff';
    ctx.beginPath();
    ctx.arc(well.x, well.y, 4.2 + well.mass * 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawInteractionPreview(ctx, interaction) {
    if (!interaction.active && !interaction.hover) return;
    ctx.save();

    if (interaction.active && interaction.tool === 'mote') {
      const { startX, startY, curX, curY } = interaction;
      ctx.strokeStyle = 'rgba(247, 207, 118, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = '#fff3d1';
      ctx.beginPath();
      ctx.arc(startX, startY, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (interaction.active && interaction.tool === 'string') {
      const { startX, startY, curX, curY } = interaction;
      ctx.strokeStyle = 'rgba(138, 219, 252, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = '#d7f4ff';
      for (const [px, py] of [
        [startX, startY],
        [curX, curY]
      ]) {
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (interaction.hover && interaction.tool === 'erase') {
      ctx.strokeStyle = 'rgba(255, 130, 142, 0.65)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(interaction.curX, interaction.curY, 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Render a crisp snapshot PNG with a subtle minimalist gallery colophon.
   * @param {string} subtitle
   */
  exportPostcard(subtitle = 'Midnight Observatory') {
    const out = document.createElement('canvas');
    out.width = this.canvas.width;
    out.height = this.canvas.height;
    const octx = out.getContext('2d');
    octx.drawImage(this.canvas, 0, 0);

    octx.save();
    octx.scale(this.dpr, this.dpr);
    octx.fillStyle = 'rgba(244, 232, 198, 0.72)';
    octx.font = '500 12px "SF Mono", ui-monospace, Menlo, monospace';
    octx.textAlign = 'right';
    octx.fillText(`VESPER  ·  ${subtitle.toUpperCase()}  ·  AUREUS`, this.width - 24, this.height - 22);
    octx.restore();

    const url = out.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `vesper-postcard-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}
