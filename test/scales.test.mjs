import test from 'node:test';
import assert from 'node:assert/strict';
import { SCALES, midiToFreq, getScaleNotes, pickNoteFrequency } from '../src/audio/scales.mjs';

test('midiToFreq maps A4 (MIDI 69) to 440 Hz and A5 (MIDI 81) to 880 Hz', () => {
  assert.ok(Math.abs(midiToFreq(69) - 440) < 1e-9);
  assert.ok(Math.abs(midiToFreq(81) - 880) < 1e-9);
  assert.ok(Math.abs(midiToFreq(57) - 220) < 1e-9);
});

test('every scale produces a strictly ascending ladder of MIDI notes', () => {
  for (const key of Object.keys(SCALES)) {
    const notes = getScaleNotes(key, 3);
    assert.ok(notes.length >= 15);
    for (let i = 1; i < notes.length; i += 1) {
      assert.ok(notes[i] > notes[i - 1], `Expected ascending note in ${key}`);
    }
  }
});

test('pickNoteFrequency clamps out-of-range inputs and scales monotonically', () => {
  const low = pickNoteFrequency('pentatonic', -5);
  const mid = pickNoteFrequency('pentatonic', 0.5);
  const high = pickNoteFrequency('pentatonic', 5);
  assert.ok(low < mid);
  assert.ok(mid < high);
  assert.equal(low, pickNoteFrequency('pentatonic', 0));
  assert.equal(high, pickNoteFrequency('pentatonic', 1));
});
