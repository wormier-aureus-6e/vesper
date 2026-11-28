/**
 * Hand-tuned harmonic constellations for Vesper.
 * All coordinates are normalized to [0, 1] viewport space so every scene
 * composes gracefully across desktop, tablet, and mobile viewports.
 */

export const PRESETS = [
  {
    id: 'binary-waltz',
    name: 'Binary Waltz',
    subtitle: 'Twin golden stars weaving figure-eight light through five harp chords',
    scale: 'pentatonic',
    trailFade: 0.055,
    wells: [
      { x: 0.36, y: 0.5, polarity: 1, mass: 1.05 },
      { x: 0.64, y: 0.5, polarity: 1, mass: 1.05 }
    ],
    strings: [
      { x1: 0.5, y1: 0.16, x2: 0.5, y2: 0.34 },
      { x1: 0.5, y1: 0.37, x2: 0.5, y2: 0.49 },
      { x1: 0.5, y1: 0.51, x2: 0.5, y2: 0.63 },
      { x1: 0.5, y1: 0.66, x2: 0.5, y2: 0.84 },
      { x1: 0.25, y1: 0.31, x2: 0.25, y2: 0.69 },
      { x1: 0.75, y1: 0.31, x2: 0.75, y2: 0.69 }
    ],
    emitters: [
      { x: 0.21, y: 0.29, vx: 0.24, vy: -0.05, interval: 1.55, hue: 43, speedScale: 1.0 },
      { x: 0.79, y: 0.71, vx: -0.24, vy: 0.05, interval: 1.55, hue: 192, speedScale: 1.0 }
    ],
    particles: [
      { x: 0.24, y: 0.28, vx: 0.23, vy: -0.04, hue: 43 },
      { x: 0.76, y: 0.72, vx: -0.23, vy: 0.04, hue: 192 },
      { x: 0.36, y: 0.24, vx: 0.19, vy: 0.08, hue: 50 },
      { x: 0.64, y: 0.76, vx: -0.19, vy: -0.08, hue: 185 }
    ]
  },
  {
    id: 'solstice-mandala',
    name: 'Solstice Mandala',
    subtitle: 'An octagonal chime crown encircling a central sun and twin cyan moons',
    scale: 'lydian',
    trailFade: 0.05,
    wells: [
      { x: 0.5, y: 0.5, polarity: 1, mass: 1.35 },
      { x: 0.22, y: 0.5, polarity: -1, mass: 0.7 },
      { x: 0.78, y: 0.5, polarity: -1, mass: 0.7 }
    ],
    strings: [
      { x1: 0.43, y1: 0.24, x2: 0.57, y2: 0.24 },
      { x1: 0.59, y1: 0.26, x2: 0.69, y2: 0.41 },
      { x1: 0.69, y1: 0.44, x2: 0.69, y2: 0.58 },
      { x1: 0.68, y1: 0.61, x2: 0.58, y2: 0.75 },
      { x1: 0.56, y1: 0.76, x2: 0.44, y2: 0.76 },
      { x1: 0.41, y1: 0.74, x2: 0.31, y2: 0.59 },
      { x1: 0.31, y1: 0.56, x2: 0.31, y2: 0.42 },
      { x1: 0.32, y1: 0.39, x2: 0.42, y2: 0.26 }
    ],
    emitters: [
      { x: 0.5, y: 0.18, vx: 0.27, vy: 0.02, interval: 1.7, hue: 46, speedScale: 1.0 },
      { x: 0.5, y: 0.82, vx: -0.27, vy: -0.02, interval: 1.9, hue: 196, speedScale: 1.0 }
    ],
    particles: [
      { x: 0.5, y: 0.2, vx: 0.26, vy: 0.02, hue: 46 },
      { x: 0.5, y: 0.8, vx: -0.26, vy: -0.02, hue: 196 },
      { x: 0.33, y: 0.34, vx: 0.18, vy: -0.17, hue: 36 }
    ]
  },
  {
    id: 'driftwood-harp',
    name: 'Driftwood Harp',
    subtitle: 'Seven ascending twilight strings swept by a gentle solar breeze',
    scale: 'hirajoshi',
    trailFade: 0.06,
    wells: [
      { x: 0.48, y: 0.36, polarity: 1, mass: 1.1 },
      { x: 0.66, y: 0.68, polarity: 1, mass: 0.95 }
    ],
    strings: [
      { x1: 0.28, y1: 0.66, x2: 0.34, y2: 0.28 },
      { x1: 0.36, y1: 0.71, x2: 0.43, y2: 0.34 },
      { x1: 0.44, y1: 0.75, x2: 0.52, y2: 0.39 },
      { x1: 0.52, y1: 0.78, x2: 0.61, y2: 0.44 },
      { x1: 0.6, y1: 0.8, x2: 0.69, y2: 0.49 },
      { x1: 0.68, y1: 0.81, x2: 0.76, y2: 0.54 },
      { x1: 0.75, y1: 0.8, x2: 0.82, y2: 0.59 }
    ],
    emitters: [
      { x: 0.16, y: 0.46, vx: 0.27, vy: -0.09, interval: 1.45, hue: 42, speedScale: 1.0 },
      { x: 0.18, y: 0.54, vx: 0.25, vy: 0.05, interval: 2.1, hue: 188, speedScale: 1.0 }
    ],
    particles: [
      { x: 0.2, y: 0.45, vx: 0.27, vy: -0.08, hue: 42 },
      { x: 0.21, y: 0.56, vx: 0.24, vy: 0.05, hue: 188 }
    ]
  },
  {
    id: 'quiet-chaos',
    name: 'Quiet Chaos',
    subtitle: 'A three-body gravitational prism bending starlight across four chords',
    scale: 'dorian',
    trailFade: 0.048,
    wells: [
      { x: 0.34, y: 0.42, polarity: 1, mass: 1.15 },
      { x: 0.66, y: 0.42, polarity: 1, mass: 1.15 },
      { x: 0.5, y: 0.69, polarity: -1, mass: 0.85 }
    ],
    strings: [
      { x1: 0.28, y1: 0.26, x2: 0.72, y2: 0.26 },
      { x1: 0.38, y1: 0.31, x2: 0.62, y2: 0.57 },
      { x1: 0.62, y1: 0.31, x2: 0.38, y2: 0.57 },
      { x1: 0.33, y1: 0.79, x2: 0.67, y2: 0.79 }
    ],
    emitters: [
      { x: 0.18, y: 0.24, vx: 0.24, vy: 0.08, interval: 1.65, hue: 48, speedScale: 1.0 },
      { x: 0.82, y: 0.24, vx: -0.24, vy: 0.08, interval: 1.85, hue: 198, speedScale: 1.0 }
    ],
    particles: [
      { x: 0.22, y: 0.25, vx: 0.23, vy: 0.07, hue: 48 },
      { x: 0.78, y: 0.25, vx: -0.23, vy: 0.07, hue: 198 },
      { x: 0.5, y: 0.21, vx: 0.16, vy: 0.12, hue: 34 }
    ]
  }
];

export function findPreset(presetId) {
  return PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
}
