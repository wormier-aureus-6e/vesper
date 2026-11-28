/**
 * Musical scales and pitch mapping utilities for Vesper.
 */

export const SCALES = {
  pentatonic: {
    label: 'C Major Pentatonic',
    rootMidi: 60, // C4
    intervals: [0, 2, 4, 7, 9]
  },
  lydian: {
    label: 'D Lydian Dream',
    rootMidi: 62, // D4
    intervals: [0, 2, 4, 6, 7, 9, 11]
  },
  hirajoshi: {
    label: 'A Hirajoshi Night',
    rootMidi: 57, // A3
    intervals: [0, 2, 3, 7, 8]
  },
  dorian: {
    label: 'F Dorian Mist',
    rootMidi: 53, // F3
    intervals: [0, 2, 3, 5, 7, 9, 10]
  }
};

/**
 * Convert a MIDI note number to frequency in Hz (A4 = 440 Hz).
 * @param {number} midi
 * @returns {number}
 */
export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Build a sorted ladder of MIDI notes across `octaves` octaves for a scale.
 * @param {string} scaleKey
 * @param {number} [octaves=3]
 * @returns {number[]}
 */
export function getScaleNotes(scaleKey, octaves = 3) {
  const scale = SCALES[scaleKey] ?? SCALES.pentatonic;
  const notes = [];
  for (let oct = 0; oct < octaves; oct += 1) {
    for (const interval of scale.intervals) {
      notes.push(scale.rootMidi + oct * 12 + interval);
    }
  }
  notes.push(scale.rootMidi + octaves * 12);
  return notes;
}

/**
 * Map a normalized value [0, 1] (0 = lowest pitch, 1 = highest pitch)
 * onto a frequency in the chosen scale.
 * @param {string} scaleKey
 * @param {number} normalizedValue
 * @returns {number}
 */
export function pickNoteFrequency(scaleKey, normalizedValue) {
  const notes = getScaleNotes(scaleKey, 3);
  const clamped = Math.max(0, Math.min(1, Number.isFinite(normalizedValue) ? normalizedValue : 0.5));
  const index = Math.round(clamped * (notes.length - 1));
  return midiToFreq(notes[index]);
}
