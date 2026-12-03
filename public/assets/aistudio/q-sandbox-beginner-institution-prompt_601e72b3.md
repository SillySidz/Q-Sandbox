# Q-Sandbox — Revision Prompt: Beginner-First, Richer, Balanced UI

Use this prompt in Google AI Studio. It is a revision prompt for the current simplified version of Q-Sandbox. It asks the model to restore the richer earlier visual identity while fixing the beginner experience, adding levels, adding an institution outreach section, and balancing text with icons, images and illustrations.

---

## Screenshot / current UI analysis

The attached screenshot shows the **Video Masterclass & Notes Library** area. Its text reads approximately:

- `CA VIDEO MASTERCLASS & NOTES LIBRARY`
- `Curated Quantum Computing Video Lessons & Notebook Summaries`
- `Explore all 8 progressive physics modules featuring 24 curated open-source lectures ... ruled handwritten notes, and key misconception guides.`
- A grid of Level 1 to Level 8 cards with labels such as `3 vids`, `Ruled Notes`, `Classical Bits vs. Quantum Qubits`, `The Superposition Experiment (H Gate)`, `Pauli-X (NOT) & Pauli-Z (Phase Flip)`, `Quantum Wave Interference`, `Open Quantum Circuit Lab`, `Capstone Mission & Explorer Master Certification`.

### Problems in the current version
1. **Too visually flat.** It has become a plain text grid. The earlier UI had depth: pastel glass cards, a Bloch sphere, circuit visuals, chips, icons, section rhythm and a premium feel. That richness is missing.
2. **Not beginner-first.** It starts with technical phrases like Pauli-X, Pauli-Z, phase flip and measurement dilemma. A learner who knows nothing about quantum computing is dropped into course labels instead of being guided.
3. **No Level 0 / starting point.** There is no “I know nothing, start here” path. Level 1 assumes the learner already understands bits and qubits.
4. **No icons, images or illustrations.** The screen is almost entirely text. There are no video thumbnails, note previews, quantum visuals, pathway art or icon-led navigation.
5. **No institution contact route.** Schools, colleges and training centres have no clear way to reach out for workshops, demos or partnerships.
6. **Text balance is wrong.** The current page still relies on long descriptive paragraphs, but without visual structure. It needs fewer words per card and more visual signals.
7. **Learning path is not visible.** The eight levels look like separate boxes, not a guided journey with progress, prerequisites and rewards.

### Design intent for the revision
Keep the **pastel-luxury identity** from the earlier version — mint, porcelain, navy, soft glass cards, gentle gold accents, rounded corners, soft shadows and animated quantum visuals — but make it **simpler in copy, richer in visuals, and strongly beginner-first**.

---

## Master prompt to paste into Google AI Studio

```text
You are revising the Q-Sandbox UI/UX. The current version has become too simplified and text-heavy. It shows a plain grid of video lesson levels, but it does not focus on absolute beginner learners, has no Level 0, no visual richness, no beginner-friendly learning path, and no way for institutions to contact the founder.

Your job is to redesign it into a richer, premium, beginner-first visual learning experience while keeping the text concise and balanced.

BRAND / PRODUCT CONTEXT
- Product: Q-Sandbox, a browser-based visual quantum circuit simulator and learning platform for students and schools.
- Founder: B.P.K. Siddharth.
- Audience: absolute beginners, high school students (CBSE Class 9–12), curious self-learners, teachers, schools, colleges and training institutions.
- Core capabilities: 2–4 qubit circuit drawer, H/X/Y/Z/S/T/CNOT/Measure gates, Superposition/Bell/Teleportation presets, Bloch sphere, measurement probabilities, 1,000-shot sampler, 24 curated video lessons, ruled handwritten notes, misconception guides, 10 verified labs, Level 1 Basics, Level 2 Foundations, Level 3 Advanced, certificates, and school workshops.
- The pastel identity must stay, but it must feel refined and premium, not childish or plain.

WHAT TO FIX FROM THE CURRENT SCREENSHOT
- Do not keep the plain text-only Level 1–8 grid as the main experience.
- Do not open with technical jargon like Pauli-X, Pauli-Z, phase flip or measurement dilemma.
- Do not rely on paragraphs to explain everything.
- Do not remove the earlier premium visual language.
- Do not use emoji as the only icons.
- Do not dump all 24 lesson descriptions on one screen.

DESIGN SYSTEM — PASTEL LUXURY
- Background: porcelain mint white #F6FBF8.
- Primary pastel: mint #A8DADC, mist #CFE3E2.
- Deep text: navy ink #123A57.
- Secondary: calm blue #457B9D.
- Premium accent: champagne gold #C7A66A.
- Coral #E63946 only for live/error states.
- Use Manrope or Outfit for headings, Inter or Plus Jakarta Sans for body text. Use monospace only for qubit notation and numeric readouts.
- Use glass cards, 1px mint hairline borders, soft layered shadows, rounded 20–28px corners and subtle gold gradient highlights.
- Add custom SVG illustrations and iconography: qubit coin, wave interference, Bloch sphere, circuit blocks, notebook pages, play buttons, graduation cap, school building, certificate seal, compass, sparkle, lock/check icons. Use Lucide-style icons or clean custom SVG icons. No generic stock photos and no oversized cartoon emoji.
- Add visual balance: every text block should have an icon, illustration, thumbnail, progress marker or visual card beside it.

BEGINNER-FIRST INFORMATION ARCHITECTURE
Create a clear learning journey for someone who knows absolutely nothing:

1. Hero: “Never heard of quantum computing? Start here.”
   - One short sentence: “No physics, maths or coding required — begin with visuals, then build real circuits.”
   - Primary CTA: “Start Level 0”.
   - Secondary CTA: “I already know the basics”.
   - Visual: animated qubit coin turning into a Bloch sphere, with a soft orbit and a small circuit preview.

2. 30-second placement card: “Where should you begin?”
   - Three options: “I know nothing”, “I know bits and 0/1”, “I already know gates”.
   - Saves the choice and highlights the right path.
   - Non-blocking and dismissible.

3. Add Level 0: Absolute Beginner.
   - Title: “What even is quantum computing?”
   - Topics: real-world analogy, why it matters, no prior knowledge needed.
   - Visuals: light switch vs spinning coin, simple wave, pair of coins.
   - CTA: “Enter Level 1”.

4. Rework Levels 1–8 into beginner-friendly names while preserving the course content:
   - Level 0 — First Contact: What even is quantum computing?
   - Level 1 — Bits vs Qubits: The switch and the spinning coin.
   - Level 2 — Superposition: A qubit can be many possibilities.
   - Level 3 — Measurement: Looking gives one answer.
   - Level 4 — Interference: Waves cancel and amplify.
   - Level 5 — Gates: Tiny instructions for qubits.
   - Level 6 — Circuits: Build with quantum LEGO.
   - Level 7 — Open Lab: Try it in the simulator.
   - Level 8 — Capstone: Solve a mission and earn a certificate.
   Keep technical names as smaller hover tooltips or subtitle chips, not as the main heading.

5. Learning Path Map:
   - Show levels as a connected winding path, not isolated cards.
   - Each node: icon, level number, friendly title, duration, status (Start / Continue / Unlocked / Locked), and 1-line outcome.
   - Use progress line animation and a persistent progress badge.
   - Beginner should default to Level 0 active, not Level 1.

6. Lesson Library:
   - Search and filters: Level, Topic, Duration, Notes only, Videos only.
   - Each lesson card: video thumbnail, play icon, level pill, 2–3 word title, duration, “What you’ll learn” in one short line, notes icon, misconception icon and progress dot.
   - Long descriptions go behind “View details” accordion or a lesson detail panel.
   - Show 6–8 cards initially with “Load more lessons”.

7. Notes & Misconception Guide:
   - Show ruled handwritten note previews as thumbnail cards.
   - Use tabs: Notes, Misconceptions, Formulas, Quiz.
   - Add a “Plain English” glossary with hover definitions for qubit, superposition, entanglement, gate, phase and measurement.

8. Mini Experiments:
   - Add small interactive visual toys linked to the simulator:
     - Switch vs coin.
     - Wave interference slider.
     - One-gate circuit preview.
     - “Run 1,000 shots” counter animation.
   - Each toy has one instruction line and opens in Studio.

9. For Schools & Institutions section:
   - Dedicated premium section and route: `/institutions`.
   - Heading: “Bring Q-Sandbox to your institution.”
   - Short copy: “Zero-install quantum workshops for CBSE Class 9–12, colleges and training centres.”
   - Visual: school/college icon, classroom demo illustration, 45-minute agenda timeline.
   - Contact form fields: Institution name, Institution type, Contact person, Email, Phone/WhatsApp, City/Country, Class/Grade, Number of students, Workshop type, Preferred date, Message.
   - CTA: “Request a workshop demo”.
   - Secondary CTA: “Download brochure”.
   - Add trust strip: “Browser-based · No install · Student-friendly · Certificate-ready”.
   - On submit, show a polished success state and a mailto fallback in case there is no backend.

10. Founder / About strip:
   - Keep B.P.K. Siddharth attribution, but compact: avatar or monogram, one-line mission, LinkedIn and Instagram links.
   - Avoid a long biography on the course page.

11. FAQ / Help:
   - Accordion with 5 questions:
     - Do students need coding experience?
     - Is this suitable for CBSE Class 9–12?
     - Is Q-Sandbox free for students?
     - Can schools request a workshop?
     - What certificate do learners get?
   - Answers must be short.

TEXT BALANCE RULES
- Maximum 12–18 words per card title area.
- Maximum 1–2 short sentences under any section heading.
- No section should show more than 3 paragraphs.
- Replace long explanation blocks with icons, diagrams, thumbnails, tabs, accordions and tooltips.
- Every major section must contain at least one visual element: icon, illustration, thumbnail, map, chart or animated visual.
- Use friendly, plain English. Explain jargon only after the learner understands the idea.
- Avoid fear-heavy or elite language. No “university-grade” on beginner screens.

NAVIGATION
- Keep grouped navigation, but make it richer than plain links.
- Header groups: Start (Level 0, Basics, Placement Quiz), Explore (Studio, Labs, Lesson Library), For You (Institutions, Careers, About).
- Dropdown panels should include a small icon, title and one-line description for each link.
- Primary CTA: “Start Level 0”.
- Secondary CTA: “Open Studio”.
- On mobile, use accordion sections with icons.
- Add breadcrumbs on every non-home page.

FEATURES TO ADD
1. 30-second beginner placement quiz.
2. Level 0 absolute beginner track.
3. Visual learning path map with progress.
4. Video thumbnails and ruled-note previews.
5. Misconception cards and plain-English glossary.
6. Mini interactive experiments linked to Studio.
7. Institution outreach form with workshop request and brochure CTA.
8. Search/filter lesson library.
9. Certificate progress strip and credential preview.
10. FAQ accordion and compact founder strip.

ANIMATIONS
- Hero: slow orbit motion, coin flip, Bloch sphere rotation, staggered text reveal.
- Path map: progress line draws itself; active node glows softly.
- Cards: gentle hover lift, gold hairline highlight, shadow bloom.
- Video thumbnails: play icon pulse, thumbnail zoom on hover.
- Form: field focus glow and success check animation.
- Notes: page flip reveal when switching tabs.
- Respect prefers-reduced-motion by disabling nonessential animation.

OUTPUT REQUIREMENTS
- Produce a complete React + TypeScript implementation with a single design-token stylesheet or Tailwind classes.
- Keep the UI visually rich but text-light.
- Use semantic HTML, aria labels, keyboard-accessible dropdowns/accordions and focus rings.
- Use custom SVG/CSS illustrations and Lucide-style icons. Do not use emoji as icons.
- Do not use lorem ipsum. Use real Q-Sandbox copy.
- Do not flatten the experience into a single text grid.
- Make the first-time user flow obvious: Start Level 0 → Level 1 → Mini Experiment → Studio → Labs → Certificate.
```

---

## Short version if you want a quicker paste

```text
Redesign the current Q-Sandbox lesson page. It is too simplified and text-only. Bring back the richer pastel-luxury UI from the earlier version: mint glass cards, soft shadows, gold accents, animated Bloch sphere/circuit visuals, icons, video thumbnails and ruled-note previews. Keep it beginner-first: add Level 0 “What even is quantum computing?”, a 30-second placement quiz, a connected visual level path, plain-English names for Levels 1–8, tooltips for technical terms, and short copy only. Replace the plain Level 1–8 text grid with a guided learning journey. Add a “For Schools & Institutions” section with a workshop request form, brochure CTA, 45-minute demo agenda and trust strip. Add useful features: lesson search/filters, note previews, misconception cards, glossary, mini interactive experiments linked to Studio, certificate progress strip and FAQ accordion. Keep text balanced: max 1–2 short sentences per card, every section must have an icon/illustration/thumbnail, and long explanations go behind accordions or tooltips. Use Lucide-style icons and custom SVG quantum illustrations, no emoji-only icons and no generic stock photos. Add subtle animations: orbit motion, progress line draw, card hover lift, play icon pulse and form success animation. Respect reduced motion. Output a complete React + TypeScript implementation with accessible, responsive, premium pastel styling.
```
