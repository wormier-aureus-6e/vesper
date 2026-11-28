import test from 'node:test';
import assert from 'node:assert/strict';
import { VesperEngine } from '../src/sim/engine.mjs';
import { PRESETS } from '../src/sim/presets.mjs';

test('gravity wells attract with positive polarity and repel with negative polarity', () => {
  const engine = new VesperEngine(1000, 600);
  engine.addWell(600, 300, 1, 1.0);
  const attracted = engine.spawnParticle(400, 300, 0, 0);
  engine.step(0.016);
  assert.ok(attracted.vx > 0, 'Positive well should accelerate particle toward it');

  engine.clearAll();
  engine.addWell(600, 300, -1, 1.0);
  const repelled = engine.spawnParticle(400, 300, 0, 0);
  engine.step(0.016);
  assert.ok(repelled.vx < 0, 'Negative well should push particle away');
});

test('crossing a string triggers a pluck event and respects cooldown throttling', () => {
  const engine = new VesperEngine(1000, 600);
  const str = engine.addString(500, 100, 500, 500);
  assert.ok(str !== null);

  // Move fast enough to cross x=500 in one step
  const p = engine.spawnParticle(495, 300, 600, 0);
  const step1 = engine.step(0.02);
  assert.equal(step1.plucks.length, 1);
  assert.equal(step1.plucks[0].stringId, str.id);
  assert.ok(str.vibration > 0);

  // Reverse immediately within cooldown (< 0.07s) -> should be throttled
  p.vx = -600;
  const step2 = engine.step(0.02);
  assert.equal(step2.plucks.length, 0);
});

test('eraseNear removes nearby wells and strings cleanly', () => {
  const engine = new VesperEngine(800, 600);
  engine.addWell(200, 200, 1, 1);
  engine.addString(400, 100, 400, 400);
  assert.equal(engine.wells.length, 1);
  assert.equal(engine.strings.length, 1);

  assert.equal(engine.eraseNear(205, 205, 20), true);
  assert.equal(engine.wells.length, 0);

  assert.equal(engine.eraseNear(405, 250, 20), true);
  assert.equal(engine.strings.length, 0);

  assert.equal(engine.eraseNear(50, 50, 20), false);
});

test('all curated presets remain numerically finite across 300 simulation steps', () => {
  for (const preset of PRESETS) {
    const engine = new VesperEngine(1200, 720);
    engine.loadPreset(preset.id);

    for (let i = 0; i < 300; i += 1) {
      engine.step(0.016);
    }

    for (const p of engine.particles) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y), `Non-finite position in ${preset.id}`);
      assert.ok(Number.isFinite(p.vx) && Number.isFinite(p.vy), `Non-finite velocity in ${preset.id}`);
    }
  }
});
