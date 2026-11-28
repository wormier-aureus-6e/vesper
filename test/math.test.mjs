import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp, lerp, pointToSegmentDistance, segmentsIntersect } from '../src/sim/math.mjs';

test('clamp and lerp behave accurately', () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(15, 0, 10), 10);
  assert.equal(lerp(10, 20, 0.25), 12.5);
});

test('segmentsIntersect detects crossing segments and intersection point', () => {
  const res = segmentsIntersect({ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }, { x: 10, y: 0 });
  assert.equal(res.hit, true);
  assert.ok(Math.abs(res.x - 5) < 1e-6);
  assert.ok(Math.abs(res.y - 5) < 1e-6);
});

test('segmentsIntersect handles parallel, disjoint, and T-junction segments', () => {
  const parallel = segmentsIntersect({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 2 }, { x: 10, y: 2 });
  assert.equal(parallel.hit, false);

  const disjoint = segmentsIntersect({ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 5, y: -2 }, { x: 5, y: 2 });
  assert.equal(disjoint.hit, false);

  const tjunction = segmentsIntersect({ x: 0, y: 5 }, { x: 10, y: 5 }, { x: 5, y: 5 }, { x: 5, y: 12 });
  assert.equal(tjunction.hit, true);
  assert.ok(Math.abs(tjunction.x - 5) < 1e-6);
  assert.ok(Math.abs(tjunction.y - 5) < 1e-6);
});

test('pointToSegmentDistance computes shortest distance accurately', () => {
  assert.ok(Math.abs(pointToSegmentDistance(5, 3, 0, 0, 10, 0) - 3) < 1e-6);
  assert.ok(Math.abs(pointToSegmentDistance(-3, 4, 0, 0, 10, 0) - 5) < 1e-6);
  assert.ok(Math.abs(pointToSegmentDistance(2, 2, 2, 2, 2, 2)) < 1e-6);
});
