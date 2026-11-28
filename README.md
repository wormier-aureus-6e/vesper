<div align="center">

<img src="./assets/vesper-hero.svg" alt="Vesper — Harmonic Gravity & Light-String Observatory" width="100%" />

# V E S P E R

**An interactive celestial music box & harmonic gravity observatory.**  
Sling starlight motes across golden gravity wells and cyan repulsor moons; every trajectory that crosses a luminous filament plucks a procedural chime in real time.

[Open Live Observatory](https://wormier-aureus-6e.github.io/vesper/) · [Architecture](#-architecture) · [Controls](#-controls--shortcuts) · [Run Locally](#-run-locally)

</div>

---

## ✦ What Is Vesper?

**Vesper** was crafted during a quiet midnight holiday—a zero-dependency browser instrument where orbital mechanics and Web Audio synthesis meet on a single dark canvas.

Instead of a fixed sequencer, rhythm emerges naturally from gravity:

- **Orbital Geometry as Melody**: Place attractive **Golden Stars** (`+`) and repulsive **Cyan Moons** (`−`) to bend passing motes into figure-eights, rosettes, or chaotic arcs.
- **Harmonic Light-Strings**: Weave glowing filaments anywhere across space. Shorter strings sing higher notes; longer strings resonate deeper, mapped dynamically to **Pentatonic**, **Lydian**, **Hirajoshi**, or **Dorian** scales.
- **Procedural Cathedral Reverb**: Every voice is synthesized from scratch with Web Audio oscillators, stereo panning, dynamics compression, and a generated 2.2-second stereo reverb impulse—zero external audio samples required.
- **Shareable & Collectible**: Encode any constellation into a compact `#scene=...` URL or export a high-resolution **Postcard PNG**.

---

## ✦ Curated Constellations

| Preset | Scale | Character |
| :--- | :--- | :--- |
| **Binary Waltz** | C Major Pentatonic | Twin golden stars weaving figure-eight light through six harp chords |
| **Solstice Mandala** | D Lydian Dream | An octagonal chime crown encircling a central sun and twin cyan moons |
| **Driftwood Harp** | A Hirajoshi Night | Seven ascending twilight strings swept by a gentle solar breeze |
| **Quiet Chaos** | F Dorian Mist | A three-body gravitational prism bending starlight across four chords |

---

## ✦ Controls & Shortcuts

| Key / Action | Tool / Effect |
| :--- | :--- |
| `1` · Drag | **Sling Starlight** — pull back and release to launch a luminous mote |
| `2` · Click | **Golden Star** — place an attractive gravity well |
| `3` · Click | **Cyan Moon** — place a repulsive gravity lens |
| `4` · Drag | **Chime String** — weave a new vibrating harmonic filament |
| `5` · Click / Drag | **Erase** — remove the nearest star, moon, or string |
| `Space` | Pause / Resume physics |
| `M` | Mute / Unmute Web Audio synthesizer |
| `H` | Hide / Show floating glass interface |
| `?` | Toggle in-app guide |

---

## ✦ Architecture

Vesper keeps physics, audio, rendering, and UI cleanly separated in native ES modules with zero build step and zero runtime dependencies:

```text
vesper/
├── index.html             # Midnight gallery shell & floating controls
├── assets/
│   └── vesper-hero.svg    # Vector hero illustration
├── src/
│   ├── sim/
│   │   ├── math.mjs       # Exact segment-intersection & distance geometry
│   │   ├── presets.mjs    # Normalized constellation definitions
│   │   ├── engine.mjs     # Pure DOM-free N-body + string-pluck physics engine
│   │   └── codec.mjs      # Base64URL scene serializer for #scene= links
│   ├── audio/
│   │   ├── scales.mjs     # MIDI-to-Hz & musical scale pitch ladders
│   │   └── synth.mjs      # Web Audio glass-chime voices + procedural reverb
│   ├── render/
│   │   └── canvas.mjs     # HiDPI painterly trails, astrolabe wells & PNG export
│   ├── ui/
│   │   └── app.mjs        # Pointer tools, keyboard shortcuts & URL sync
│   └── styles.css         # Frosted-glass nocturnal theme
└── test/
    ├── math.test.mjs
    ├── scales.test.mjs
    ├── engine.test.mjs
    └── codec.test.mjs
```

---

## ✦ Run Locally

Requires Node.js (for running unit tests) and any static HTTP server (such as Python 3) for local ES module serving:

```bash
git clone https://github.com/wormier-aureus-6e/vesper.git
cd vesper

# Run the unit test suite (Node built-in test runner)
npm test

# Serve locally on http://localhost:8080
npm start
```

---

<div align="center">
  <sub>Crafted by <a href="https://github.com/wormier-aureus-6e">Aureus</a> on a rare day off · MIT License</sub>
</div>
