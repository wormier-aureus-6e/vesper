import { VesperEngine } from '../sim/engine.mjs';
import { PRESETS } from '../sim/presets.mjs';
import { encodeScene, decodeScene } from '../sim/codec.mjs';
import { SCALES, pickNoteFrequency } from '../audio/scales.mjs';
import { HarmonicSynth } from '../audio/synth.mjs';
import { VesperRenderer } from '../render/canvas.mjs';
import { clamp, hypot } from '../sim/math.mjs';

const canvas = document.getElementById('vesper-canvas');
const topBar = document.getElementById('top-bar');
const dock = document.getElementById('dock');
const restoreHudBtn = document.getElementById('btn-restore-hud');
const sceneSubtitle = document.getElementById('scene-subtitle');
const audioBtn = document.getElementById('btn-audio');
const audioLabel = document.getElementById('audio-label');
const playBtn = document.getElementById('btn-play');
const resetBtn = document.getElementById('btn-reset');
const shareBtn = document.getElementById('btn-share');
const exportBtn = document.getElementById('btn-export');
const helpBtn = document.getElementById('btn-help');
const closeHelpBtn = document.getElementById('btn-close-help');
const helpModal = document.getElementById('help-modal');
const hudBtn = document.getElementById('btn-hud');
const scaleSelect = document.getElementById('scale-select');
const presetContainer = document.getElementById('preset-buttons');
const hintEl = document.getElementById('onboarding-hint');
const toastEl = document.getElementById('toast');

const engine = new VesperEngine(window.innerWidth, window.innerHeight);
const renderer = new VesperRenderer(canvas);
const synth = new HarmonicSynth();

let paused = false;
let audioUnlocked = false;
let hudHidden = false;
let activeTool = 'mote';
let toastTimer = null;

const interaction = {
  tool: activeTool,
  active: false,
  hover: false,
  pointerId: null,
  startX: 0,
  startY: 0,
  curX: 0,
  curY: 0
};

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('visible');
  }, 2400);
}

function updateAudioButton() {
  if (!audioUnlocked) {
    audioBtn.classList.remove('live');
    audioLabel.textContent = 'Sound Off · Click to Enable';
  } else if (synth.isMuted()) {
    audioBtn.classList.remove('live');
    audioLabel.textContent = 'Sound Muted';
  } else {
    audioBtn.classList.add('live');
    audioLabel.textContent = 'Sound On';
  }
}

async function ensureAudio() {
  if (!audioUnlocked) {
    audioUnlocked = await synth.unlock();
    if (audioUnlocked) {
      synth.setMuted(false);
    }
    updateAudioButton();
  }
}

function setTool(tool) {
  activeTool = tool;
  interaction.tool = tool;
  document.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === tool);
  });
}

function applyPreset(presetId) {
  const preset = engine.loadPreset(presetId);
  renderer.requestHardClear();
  sceneSubtitle.textContent = preset.subtitle;
  scaleSelect.value = engine.scale;
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === preset.id);
  });
}

function tryRestoreFromHash() {
  const hash = window.location.hash || '';
  const match = hash.match(/scene=([^&]+)/);
  if (!match) return false;
  const decoded = decodeScene(match[1], window.innerWidth, window.innerHeight);
  if (!decoded) return false;

  engine.clearAll();
  engine.scale = decoded.scale;
  engine.trailFade = decoded.trailFade;
  for (const w of decoded.wells) engine.addWell(w.x, w.y, w.polarity, w.mass);
  for (const s of decoded.strings) engine.addString(s.x1, s.y1, s.x2, s.y2);
  for (const em of decoded.emitters) {
    engine.emitters.push({
      id: `em-${Math.random().toString(36).slice(2, 7)}`,
      x: em.x,
      y: em.y,
      vx: em.vx,
      vy: em.vy,
      interval: em.interval,
      timer: 0,
      hue: em.hue
    });
  }
  scaleSelect.value = engine.scale;
  sceneSubtitle.textContent = 'Shared constellation restored from URL';
  renderer.requestHardClear();
  return true;
}

function initControls() {
  // Populate scales
  for (const [key, info] of Object.entries(SCALES)) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = info.label;
    scaleSelect.appendChild(opt);
  }
  scaleSelect.addEventListener('change', () => {
    engine.scale = scaleSelect.value;
    showToast(`Scale · ${SCALES[engine.scale]?.label ?? engine.scale}`);
  });

  // Populate presets
  for (const preset of PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn preset-btn';
    btn.dataset.preset = preset.id;
    btn.textContent = preset.name;
    btn.addEventListener('click', () => {
      applyPreset(preset.id);
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
    presetContainer.appendChild(btn);
  }

  document.querySelectorAll('.tool-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTool(btn.dataset.tool));
  });

  audioBtn.addEventListener('click', async () => {
    if (!audioUnlocked) {
      await ensureAudio();
      if (audioUnlocked) showToast('Harmonic chimes enabled');
    } else {
      synth.setMuted(!synth.isMuted());
      updateAudioButton();
    }
  });

  playBtn.addEventListener('click', () => {
    paused = !paused;
    playBtn.textContent = paused ? 'Resume' : 'Pause';
  });

  resetBtn.addEventListener('click', () => {
    applyPreset(engine.activePresetId);
    showToast('Constellation reset');
  });

  shareBtn.addEventListener('click', async () => {
    const encoded = encodeScene(engine);
    const url = `${window.location.origin}${window.location.pathname}#scene=${encoded}`;
    history.replaceState(null, '', `#scene=${encoded}`);
    try {
      await navigator.clipboard.writeText(url);
      showToast('Shareable scene URL copied to clipboard');
    } catch {
      showToast('Scene encoded into page URL');
    }
  });

  exportBtn.addEventListener('click', () => {
    renderer.exportPostcard(SCALES[engine.scale]?.label ?? 'Observatory');
    showToast('Saved high-resolution PNG postcard');
  });

  const toggleHelp = (force) => {
    const shouldHide = typeof force === 'boolean' ? !force : !helpModal.classList.contains('hidden');
    helpModal.classList.toggle('hidden', shouldHide);
  };
  helpBtn.addEventListener('click', () => toggleHelp(true));
  closeHelpBtn.addEventListener('click', () => toggleHelp(false));
  helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) toggleHelp(false);
  });

  const toggleHud = () => {
    hudHidden = !hudHidden;
    topBar.classList.toggle('hidden', hudHidden);
    dock.classList.toggle('hidden', hudHidden);
    restoreHudBtn.classList.toggle('hidden', !hudHidden);
  };
  hudBtn.addEventListener('click', toggleHud);
  restoreHudBtn.addEventListener('click', toggleHud);

  window.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === '1') setTool('mote');
    else if (e.key === '2') setTool('star');
    else if (e.key === '3') setTool('moon');
    else if (e.key === '4') setTool('string');
    else if (e.key === '5') setTool('erase');
    else if (e.key === ' ') {
      e.preventDefault();
      paused = !paused;
      playBtn.textContent = paused ? 'Resume' : 'Pause';
    } else if (e.key.toLowerCase() === 'm') {
      if (!audioUnlocked) ensureAudio();
      else {
        synth.setMuted(!synth.isMuted());
        updateAudioButton();
      }
    } else if (e.key.toLowerCase() === 'h') {
      toggleHud();
    } else if (e.key === '?') {
      toggleHelp();
    } else if (e.key === 'Escape') {
      toggleHelp(false);
    }
  });
}

function initPointer() {
  canvas.addEventListener('pointerdown', async (e) => {
    await ensureAudio();
    hintEl.classList.add('fade');

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    interaction.active = true;
    interaction.pointerId = e.pointerId;
    interaction.startX = x;
    interaction.startY = y;
    interaction.curX = x;
    interaction.curY = y;
    canvas.setPointerCapture(e.pointerId);

    if (activeTool === 'star') {
      engine.addWell(x, y, 1, 1.05);
    } else if (activeTool === 'moon') {
      engine.addWell(x, y, -1, 0.8);
    } else if (activeTool === 'erase') {
      engine.eraseNear(x, y, 28);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    interaction.hover = true;
    interaction.curX = e.clientX - rect.left;
    interaction.curY = e.clientY - rect.top;

    if (interaction.active && activeTool === 'erase') {
      engine.eraseNear(interaction.curX, interaction.curY, 26);
    }
  });

  const finishPointer = (e) => {
    if (!interaction.active || interaction.pointerId !== e.pointerId) return;
    const rect = canvas.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;

    if (activeTool === 'mote') {
      const dx = interaction.startX - endX;
      const dy = interaction.startY - endY;
      const dist = hypot(dx, dy);
      const vx = dist < 8 ? 110 * (Math.random() - 0.5) : clamp(dx * 2.1, -380, 380);
      const vy = dist < 8 ? 110 * (Math.random() - 0.5) : clamp(dy * 2.1, -380, 380);
      const hue = Math.random() > 0.4 ? 44 : 194;
      engine.spawnParticle(interaction.startX, interaction.startY, vx, vy, hue);
    } else if (activeTool === 'string') {
      engine.addString(interaction.startX, interaction.startY, endX, endY);
    }

    interaction.active = false;
    interaction.pointerId = null;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
  };

  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', finishPointer);
  canvas.addEventListener('pointerleave', () => {
    interaction.hover = false;
  });
}

function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.resize(w, h, window.devicePixelRatio || 1);
  engine.resize(w, h);
}

// Boot
initControls();
initPointer();
handleResize();
window.addEventListener('resize', handleResize);

if (!tryRestoreFromHash()) {
  applyPreset('binary-waltz');
}
updateAudioButton();

setTimeout(() => {
  hintEl.classList.add('fade');
}, 6500);

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  if (!paused) {
    const { plucks } = engine.step(dt);
    for (const pluck of plucks) {
      const frequency = pickNoteFrequency(engine.scale, pluck.normalizedLength);
      const velocity = clamp(pluck.speed / 280, 0.22, 0.92);
      synth.pluck({ frequency, velocity, pan: pluck.pan });
    }
  }

  renderer.render(engine, interaction);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
