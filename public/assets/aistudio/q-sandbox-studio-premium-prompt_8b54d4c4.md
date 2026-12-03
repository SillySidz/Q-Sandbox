# Q-Sandbox — Premium Circuit Studio Prompt

Use this prompt in Google AI Studio to redesign the **main Circuit Studio** into a focused, Apple-like product experience with visible gate names, meaningful animations, better icons and bright pastel-green highlights across the website.

---

## Screenshot analysis

The attached screenshot shows the current circuit studio at roughly 2348 × 922px.

Observed text includes:
- `Quantum Gates`
- `Drag or click slot`
- Gate labels truncated as `Hada...`, `Pauli...`, `Phas...`, `T Gate`, `Meas...`
- `Hadamard`
- `Creates 50/50 superposition`
- `Circuit Wires`
- `Preset Loaded: Superposition (H Gate)`
- `Wire`, `t1`–`t6`
- `q[0] |0⟩`, `q[1] |0⟩`
- `Final State`
- `Bloch Sphere`, `Inspecting q[0]`
- `Probabilities`
- `q[0]`, `q[1]`
- `x 1.00 · y 0.00 · z 0.00`
- `Pure (|r|=1.00)`
- `Tip: Click • or ⊕ on CNOT to retarget wire`
- `Browse 10 Labs →`

### Problems found
1. **Gate names are clipped.** The left rail is too narrow, so `Hadamard`, `Pauli-X`, `Phase`, `Measure` become `Hada...`, `Pauli...`, `Meas...`.
2. **The studio still feels like a page.** It requires scrolling and does not feel like a dedicated, focused application.
3. **Tiny technical text everywhere.** Labels like `q[0] |0⟩`, `t1`, `x 1.00 · y 0.00 · z 0.00` are dense and hard to scan.
4. **No strong focal point.** The gates, wires, Bloch sphere and probabilities all compete equally.
5. **No meaningful motion.** The screenshot looks static, even though this is a simulator about change, rotation, collapse and measurement.
6. **No icons/illustrations inside the simulator.** Gate symbols exist, but there are no refined icons, coin visuals or state animations.
7. **Highlight colour is too muted.** The design needs brighter pastel-green accents while staying premium.

### Direction
Turn the studio into a **single-screen, app-like workspace**: left gate library with full names, center circuit canvas with a playhead, right inspector with Bloch sphere + probabilities, and a bottom floating transport bar. Use pastel green as the main interactive highlight, with small supporting pastel colours. Every interaction should have purposeful, polished motion.

---

## Master prompt to paste into Google AI Studio

```text
You are redesigning the main Circuit Studio of Q-Sandbox. The current studio feels like a dense webpage: users have to scroll, gate names are clipped, and the experience does not feel like a premium product. Make it feel like an Apple-level focused application: calm, spacious, highly visual, with meaningful animations on every simulator interaction.

PRODUCT CONTEXT
- Q-Sandbox is a browser-based visual quantum circuit simulator for absolute beginners, high school students, teachers and schools.
- The studio supports 2–4 qubits, gates H, X, Y, Z, S, T, CNOT and Measure, presets Superposition / Bell State / Teleportation, a Bloch sphere, measurement probabilities and a 1,000-shot sampler.
- Keep the beginner-first additions from the previous version: Level 0, beginner learning path and institution outreach CTA. Apply the new premium visual language across the whole website.

CORE GOAL
Transform the studio from a scrollable document into a full-viewport product workspace where the user can understand, build and simulate a circuit without hunting through text.

LAYOUT — APP-LIKE SINGLE SCREEN
- Desktop: no vertical page scroll in the studio. Fit the entire workspace inside 100vh using CSS grid.
- Header: 64px sticky glass header with logo, grouped nav, current level chip and primary "Open Studio" state.
- Workspace grid:
  - Left rail: 240–260px Gate Library with full names always visible.
  - Center: flexible Circuit Canvas with wires, gate slots, playhead and preset chips.
  - Right: 320–360px Inspector with tabbed Bloch Sphere, Probabilities and Coin Flip Lab.
  - Bottom: floating glass transport bar with Step Back, Play/Pause, Step Forward, Final, Reset and Run 1,000 Shots.
- Mobile/tablet: stack into panels with a sticky top toolbar and a bottom tab bar: Gates | Circuit | Results. Panels become smooth bottom sheets; no endless scrolling.

GATE LIBRARY — FIX THE CLIPPED NAMES
- Never truncate gate names with ellipsis.
- Each gate tile shows:
  - Large gate glyph: H, X, Y, Z, S, T, ⊕, M.
  - Full name directly below: "Hadamard", "Pauli-X (NOT)", "Pauli-Y", "Pauli-Z", "Phase S", "π/8 Gate T", "CNOT", "Measure".
  - Tiny category tag: "superposition", "flip", "phase", "entangle", "readout".
  - Keyboard shortcut number 1–8.
- Tile size: at least 64px tall, with the symbol large and the name readable at 12–13px.
- On hover/focus: tile lifts, soft pastel glow appears, name brightens and a short tooltip explains the gate in plain English.
- Dragging a gate creates a translucent ghost tile that snaps into the circuit slot with a spring animation.

CIRCUIT CANVAS
- Wires are clean horizontal rails with calm pastel-green glow.
- Time steps t1–t8 are small, readable chips, not dense monospaced clutter.
- Gate slots are large rounded squares with visible "+" placeholders.
- Placed gates animate in with a soft drop-and-settle motion.
- Removing a gate dissolves it with a small particle/pulse effect.
- CNOT shows a vertical connector line that draws itself between control and target wires; retargeting animates smoothly.
- A playhead sweeps across the circuit when Play is pressed, highlighting the current time step.
- Step Back / Step Forward move the playhead with snappy easing.
- Presets animate as a sequence: Superposition places H with a ripple, Bell State places H + CNOT, Teleportation builds step-by-step.
- Show a compact status line: "Superposition ready — q0 has a 50/50 chance."

BLOCH SPHERE INSPECTOR
- Bloch sphere is the visual hero of the right panel.
- Idle: slow, subtle orbit ring rotation.
- On state change: vector tweens to the new position with spring easing and a brief trailing glow.
- On measurement: sphere pulses, vector collapses toward |0⟩ or |1⟩, and a small result label fades in.
- x/y/z values appear as clean numeric chips, not a dense line of text.
- Add "Pure state" / "Mixed state" as a small animated badge.

PROBABILITY INSPECTOR
- Probability bars grow with staggered motion when the state changes.
- Run 1,000 Shots: counter animates from 0 to 1,000, bars resample with a soft pulse, and a "sampling complete" check appears.
- Show theoretical probability and sampled result as two layers: slim pastel bar + darker marker.
- Use tab transition with a sliding pill indicator between Bloch Sphere, Probabilities and Coin Flip Lab.

COIN FLIP LAB
- Add a dedicated interactive "Coin Flip Lab" tab in the inspector.
- Visual: large 3D-style CSS/SVG coin with qubit faces: one side "|0⟩", other side "|1⟩", plus a glowing edge.
- Clicking the coin flips it with a realistic spin and lands on 0 or 1.
- Add three mode chips:
  - "Classical bit" — always shows 0 or 1, no spin ambiguity.
  - "Qubit |+⟩" — spins, then lands 50/50.
  - "After measurement" — collapses to a definite result.
- Connect it to the circuit: if an H gate is active on q[0], the coin automatically enters |+⟩ spin mode.
- Plain-English caption: "A qubit is not literally a coin, but the coin helps you picture 50/50 until you look."

ANIMATIONS — MEANINGFUL, NOT CHAOTIC
- Use spring-like easing: cubic-bezier(0.2, 0.8, 0.2, 1). Most interactions 180–420ms.
- Gate placement: drop + settle + ripple.
- Gate selection: lift + glow + keyboard shortcut flash.
- Buttons: magnetic hover, subtle scale down on press, focus ring.
- Tabs: sliding pill indicator.
- Presets: step-by-step build animation.
- Playhead: smooth sweep with current step highlight.
- Bloch sphere: continuous subtle idle orbit; spring vector changes.
- Probability bars: staggered grow + counter animation.
- Coin flip: 700–1000ms spin, easing out naturally.
- Scroll: avoid page scroll in studio; for other pages use scroll-reveal with staggered cards and a header that subtly shrinks.
- Respect prefers-reduced-motion: disable nonessential motion but keep state changes visible.

ICONS & VISUALS
- Use Lucide-style icons and custom SVG gate glyphs, not emoji.
- Gate-specific pastel accents:
  - H — bright mint green.
  - X — soft coral.
  - Y — butter yellow.
  - Z — lilac.
  - S — sky blue.
  - T — peach.
  - CNOT — blue.
  - M — green.
- Add small custom illustrations: spinning coin, wave interference, Bloch sphere, circuit blocks, notebook pages, certificate seal, school building.
- No generic stock photos. No cartoon mascot unless it is a refined custom SVG.
- Icons should support meaning, not decorate randomly.

COLOUR SYSTEM — BRIGHT PASTEL HIGHLIGHTS
- Base: porcelain mint white #F6FBF8.
- Primary highlight: bright pastel green #B7F5D4 / #9CE7C5.
- Secondary pastels: mint #A8DADC, sky #CDEBFF, butter #FFE7A8, lilac #DCCBFF, peach #FFD6BE.
- Deep ink: #123A57.
- Secondary blue: #457B9D.
- Champagne gold: #C7A66A for premium accents only.
- Soft coral #E63946 only for error/live states.
- Use pastel green as the main active/interactive colour across buttons, active gates, progress rings, selected tabs and wire glow.

TYPOGRAPHY & TEXT BALANCE
- Headings: Manrope or Outfit. Body: Inter or Plus Jakarta Sans. Monospace only for qubit notation and numeric readouts.
- Gate names must be full and readable; never use ellipsis.
- Replace dense text with labels, chips, tooltips and accordions.
- Maximum one short sentence under any studio heading.
- Keep technical math in tooltips or expandable "Show math" panels.

APPLE-LIKE UX DETAILS
- Generous whitespace and 8pt spacing rhythm.
- Minimum 44px touch targets.
- Clear hierarchy: one primary action at a time.
- Consistent focus rings and keyboard navigation.
- Keyboard shortcuts: 1–8 select gate, Space play/pause, Arrow keys step, Backspace remove selected gate, R reset.
- Smooth empty states: "Click a + slot to place your first gate."
- Helpful toast messages: "H placed on q[0] — try Run 1,000 Shots."
- No confusing duplicated labels.

WEBSITE-WIDE APPLICATION
- Keep the beginner Level 0 path and institution outreach form from the earlier redesign.
- Apply the bright pastel-green highlight system throughout the website, not only in the studio.
- Make all page transitions calm and fast: 300–450ms fade + rise.
- Keep the premium pastel-luxury feel: glass cards, soft shadows, rounded corners, hairline borders and subtle gold highlights.

OUTPUT REQUIREMENTS
- Produce a complete React + TypeScript implementation with a single design-token stylesheet or Tailwind classes.
- Build the studio as a full-viewport app shell with left rail, center canvas, right inspector and floating bottom transport.
- Include reusable components: GateTile, CircuitCanvas, GateSlot, Playhead, BlochSphere, ProbabilityBars, CoinFlipLab, TransportBar, InspectorTabs and Toast.
- Include responsive layouts for desktop, tablet and mobile.
- Include accessibility: aria labels, keyboard support, focus states and reduced-motion handling.
- Do not use lorem ipsum.
- Do not truncate gate names.
- Do not make the user scroll to find core simulator controls on desktop.
- The final result should feel like a polished premium learning product, not a text-heavy webpage.
```

---

## Short paste version

```text
Redesign the Q-Sandbox main Circuit Studio into an Apple-level, full-viewport product workspace. Right now users have to scroll, gate names are clipped, and the simulator feels static and dense. Fix this: desktop must fit in 100vh with a 240px left Gate Library, flexible center Circuit Canvas, 340px right Inspector and a floating bottom Transport Bar. Mobile uses Gates | Circuit | Results tabs with bottom sheets.

Gate names must never truncate: show large symbol plus full name — H Hadamard, X Pauli-X (NOT), Y Pauli-Y, Z Pauli-Z, S Phase S, T π/8 Gate T, CNOT, Measure. Add category tag, keyboard shortcut 1–8, hover tooltip and drag-to-place animation. Gate placement should drop and settle with a ripple; removal dissolves; CNOT connector draws between wires; playhead sweeps during playback; presets build step-by-step.

Right Inspector has animated tabs: Bloch Sphere, Probabilities and Coin Flip Lab. Bloch sphere rotates subtly at idle, vector tweens with spring motion, and measurement pulses/collapses. Probability bars grow with stagger; Run 1,000 Shots counts up and resamples. Coin Flip Lab shows a spinning 3D-style coin with |0⟩ and |1⟩ faces, modes Classical bit / Qubit |+⟩ / After measurement, and connects to H gate state.

Add meaningful animations to all simulator UI: buttons lift and press, tabs slide, wires glow, status toasts appear, gates snap into slots, scroll reveals on non-studio pages, and header subtly shrinks on scroll. Respect reduced motion. Use Lucide-style icons and custom SVG illustrations, no emoji. Use bright pastel green #B7F5D4 / #9CE7C5 as the main highlight throughout the website, with mint, sky, butter, lilac and peach as soft supporting accents on porcelain #F6FBF8 and navy ink #123A57. Keep text short: one sentence per heading, technical details in tooltips/accordions.

Keep Level 0 beginner path and institution outreach form. Output a complete responsive React + TypeScript implementation with accessible keyboard shortcuts, focus states and a premium pastel-luxury visual system.
```
