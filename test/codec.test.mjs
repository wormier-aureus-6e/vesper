import test from 'node:test';
import assert from 'node:assert/strict';
import { VesperEngine } from '../src/sim/engine.mjs';
import { encodeScene, decodeScene } from '../src/sim/codec.mjs';

test('encodeScene and decodeScene round-trip wells, strings, emitters, and scale cleanly', () => {
  const engine = new VesperEngine(1000, 500);
  engine.scale = 'hirajoshi';
  engine.trailFade = 0.08;
  engine.addWell(250, 250, 1, 1.2);
  engine.addWell(750, 125, -1, 0.75);
  engine.addString(100, 100, 900, 400);
  engine.emitters.push({
    id: 'em-1',
    x: 200,
    y: 100,
    vx: 150,
    vy: -50,
    interval: 1.5,
    timer: 0,
    hue: 44
  });

  const encoded = encodeScene(engine);
  assert.ok(typeof encoded === 'string' && encoded.length > 10);
  assert.ok(!/[+/=]/.test(encoded), 'Encoded payload should be URL-safe base64url');

  const decoded = decodeScene(encoded, 2000, 1000);
  assert.ok(decoded !== null);
  assert.equal(decoded.scale, 'hirajoshi');
  assert.ok(Math.abs(decoded.trailFade - 0.08) < 1e-3);
  assert.equal(decoded.wells.length, 2);
  assert.ok(Math.abs(decoded.wells[0].x - 500) < 1);
  assert.ok(Math.abs(decoded.wells[0].y - 500) < 1);
  assert.equal(decoded.wells[1].polarity, -1);
  assert.equal(decoded.strings.length, 1);
  assert.ok(Math.abs(decoded.strings[0].x2 - 1800) < 1);
  assert.equal(decoded.emitters.length, 1);
});

test('decodeScene safely returns null on empty or malformed payloads', () => {
  assert.equal(decodeScene(''), null);
  assert.equal(decodeScene('not-valid-base64!!!'), null);
  assert.equal(decodeScene(null), null);
});
