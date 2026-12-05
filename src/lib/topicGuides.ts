import { TopicGuideSlug } from './routes';

export interface TopicGuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface TopicGuideContent {
  slug: TopicGuideSlug;
  eyebrow: string;
  h1: string;
  subtitle: string;
  readingTime: string;
  sketchKey:
    | 'coin_vs_qubit'
    | 'superposition'
    | 'first_contact'
    | 'circuits'
    | 'open_lab'
    | 'capstone';
  imageAlt: string;
  highlightBoxTitle: string;
  highlightBoxBody: string;
  tryInStudioLabel: string;
  presetToLaunch?: 'superposition' | 'bell' | 'teleportation';
  relatedLinks: { label: string; path: string; note: string }[];
  sections: TopicGuideSection[];
  showSchoolFaq?: boolean;
}

export const TOPIC_GUIDES: Record<TopicGuideSlug, TopicGuideContent> = {
  'what-is-a-qubit': {
    slug: 'what-is-a-qubit',
    eyebrow: 'Beginner Concept · Level 0–1',
    h1: 'What Is a Qubit? The Spinning Coin Analogy Explained',
    subtitle:
      'Every normal phone and laptop runs on rigid 0/1 switches. A qubit behaves more like a coin spinning cleanly across a table before you catch it.',
    readingTime: '4 min read',
    sketchKey: 'coin_vs_qubit',
    imageAlt:
      'Illustration comparing a flat classical 0 or 1 bit switch against a spinning qubit coin and 3D Bloch sphere.',
    highlightBoxTitle: 'Try a single qubit live in 10 seconds',
    highlightBoxBody:
      'Open Circuit Studio with one Hadamard (H) gate loaded on wire q[0], spin the Coin Flip Lab, and watch 1,000 simulated measurements settle near 50/50.',
    tryInStudioLabel: 'Test a Qubit in Studio',
    presetToLaunch: 'superposition',
    relatedLinks: [
      {
        label: 'Open Circuit Studio',
        path: '/studio',
        note: 'Place H, X, Z, and Measure gates on live wires.',
      },
      {
        label: '10-Lab Bootcamp',
        path: '/labs',
        note: 'Verify Lab 1 to prove you understand qubit states.',
      },
      {
        label: 'Superposition Explained Simply',
        path: '/superposition-explained',
        note: 'Read how spinning coins become wave interference.',
      },
      {
        label: 'Level 0 Visual Playground',
        path: '/basics',
        note: 'Play with interactive switch vs. coin widgets.',
      },
    ],
    sections: [
      {
        heading: 'From classical light switches to quantum bits',
        paragraphs: [
          'Inside every classical smartphone, Chromebook, or school desktop sit billions of microscopic transistors. Each transistor stores a single classical bit, which can be in only one of two crisp positions: 0 (off) or 1 (on). Think of a regular wall switch sitting firmly up or down.',
          'A qubit — short for quantum bit — follows different physical rules because it lives at the atomic scale. Scientists build qubits out of trapped ions, superconducting loops cooled colder than outer space, or single particles of light called photons. Before you measure a qubit, it does not have to stay frozen at strictly 0 or strictly 1.',
        ],
      },
      {
        heading: 'Why the spinning coin analogy works so well',
        paragraphs: [
          'Imagine holding a coin flat on your desk showing Heads (0) or Tails (1). That frozen coin is a classical bit. Now flick the coin so it spins upright in a smooth silver blur. While it spins, is it Heads or Tails? Neither yet — it holds possibilities for both.',
          'When you slap your palm down onto the spinning coin, it stops spinning and snaps cleanly to a single face: 0 or 1. Quantum physicists call that moment measurement. Before you look, the qubit holds continuous amplitudes for both states; the instant a detector reads it, you always receive one clean binary answer.',
        ],
        bullets: [
          'Classical Bit: Frozen 0 or 1 at every point in time.',
          'Spinning Qubit: Weighted blend of |0⟩ and |1⟩ possibilities before measurement.',
          'Bloch Sphere: A 3D globe where North Pole is |0⟩, South Pole is |1⟩, and the equator holds 50/50 spinning states.',
        ],
      },
      {
        heading: 'Two common myths Class 9–12 students hear',
        paragraphs: [
          'First, a qubit does not print "0.5" on screen when you read it out. Any single measurement (one shot) yields strictly 0 or strictly 1. To measure probabilities like 50% vs 50%, engineers repeat the exact same circuit 1,000 times ("shots") and count how often each result appears.',
          'Second, a qubit is not two ordinary bits glued together. Its true power comes from phase — the direction and wave angle along the Bloch sphere equator — which lets two quantum paths reinforce or cancel each other like ripples in a pond.',
        ],
      },
      {
        heading: 'Build and measure your first qubit right now',
        paragraphs: [
          'You do not need Python, Qiskit, or differential equations to experiment with qubits today. Inside QSandbox Circuit Studio, drag an H (Hadamard) gate onto wire q[0], watch the Bloch sphere vector tilt to the equator, and click Run 1,000 Shots to watch probability bars match real quantum statistics.',
        ],
      },
    ],
  },

  'superposition-explained': {
    slug: 'superposition-explained',
    eyebrow: 'Core Concept · Interference & Shots',
    h1: 'Superposition Explained Simply (No Heavy Maths Needed)',
    subtitle:
      'Superposition is often described as "being in two places at once." In reality, it works like overlapping musical waves that can boost or cancel answers.',
    readingTime: '5 min read',
    sketchKey: 'superposition',
    imageAlt:
      'Diagram illustrating wave crests amplifying and opposite troughs canceling out in quantum superposition.',
    highlightBoxTitle: 'See Double-H Interference Live',
    highlightBoxBody:
      'Drop two Hadamard (H) gates back-to-back on wire q[0] in Circuit Studio. Instead of double randomness, opposite waves cancel |1⟩ back to 100% |0⟩.',
    tryInStudioLabel: 'Test Superposition in Studio',
    presetToLaunch: 'superposition',
    relatedLinks: [
      {
        label: 'Open Circuit Studio',
        path: '/studio',
        note: 'Compare 1 Hadamard gate vs. 2 Hadamard gates live.',
      },
      {
        label: '10 Quantum Computing Labs',
        path: '/labs',
        note: 'Complete Lab 1 and Lab 4 on interference.',
      },
      {
        label: 'What Is a Qubit?',
        path: '/what-is-a-qubit',
        note: 'Start with the spinning coin visual before gates.',
      },
      {
        label: 'Video Lessons & Ruled Notes',
        path: '/learn',
        note: 'Watch Level 2 & Level 4 video explainers.',
      },
    ],
    sections: [
      {
        heading: 'Beyond "both 0 and 1 at the same time"',
        paragraphs: [
          'Popular science headlines often call superposition "being 0 and 1 simultaneously." While catchy, that phrase hides the real mechanism that makes quantum computers useful. A classical random coin flip also gives 50% Heads and 50% Tails, yet nobody builds supercomputers out of coin tosses.',
          'What separates quantum superposition from an ordinary coin flip is wave amplitude. Just like water waves on a lake or sound waves inside noise-canceling headphones, quantum states can carry positive or negative phase signs. That sign determines whether paths reinforce each other or vanish.',
        ],
      },
      {
        heading: 'How the Hadamard (H) gate creates superposition',
        paragraphs: [
          'In Circuit Studio, every wire starts calmly at the North Pole |0⟩. When you place an H (Hadamard) gate on q[0], the gate rotates the qubit smoothly onto the equator of the Bloch sphere. Now measuring q[0] produces 0 half the time and 1 half the time.',
          'Now try the experiment that surprises almost every first-time learner: place a second H gate right after the first H gate ([H][H]). If H were just an ordinary coin-shaker, shaking twice would still give 50/50 randomness. Instead, QSandbox reports 100% |0⟩ and 0% |1⟩.',
        ],
        bullets: [
          'Constructive interference: Paths leading to |0⟩ arrive in sync (+ and +) and add up to 100%.',
          'Destructive interference: Paths leading to |1⟩ arrive out of phase (+ and −) and cancel to 0%.',
          'Quantum speedup secret: Quantum algorithms steer phase so wrong answers cancel out before measurement.',
        ],
      },
      {
        heading: 'Why measurement ends superposition',
        paragraphs: [
          'Place a Measure gate between the two H gates ([H][Measure][H]) and watch what happens in QSandbox: the clean 100% |0⟩ answer breaks down into 50/50 randomness again. Measuring mid-circuit forces the wave to snap to a classical 0 or 1, erasing the phase link needed for cancellation.',
          'Understanding that one rule — keep superposition unmeasured until interference finishes — unlocks almost every major quantum algorithm, from Grover search to error correction.',
        ],
      },
    ],
  },

  'quantum-computing-for-beginners': {
    slug: 'quantum-computing-for-beginners',
    eyebrow: 'Beginner Roadmap · India & Global',
    h1: 'Quantum Computing for Beginners: A Zero-Jargon Guide',
    subtitle:
      'Never studied linear algebra or quantum mechanics yet? Here is a clear 4-step path designed for Class 9–12 students and curious first-time learners.',
    readingTime: '5 min read',
    sketchKey: 'first_contact',
    imageAlt:
      'Visual roadmap connecting Level 0 everyday analogies, guided video lessons, Circuit Studio, and verified student labs.',
    highlightBoxTitle: 'Take the 30-second beginner path',
    highlightBoxBody:
      'Start at Level 0 with spinning coins and wave sliders, then open your first 2-qubit entanglement circuit inside Circuit Studio — all free in the browser.',
    tryInStudioLabel: 'Launch Beginner Circuit Studio',
    presetToLaunch: 'bell',
    relatedLinks: [
      {
        label: 'Start Level 0: First Contact',
        path: '/basics',
        note: 'Begin with interactive analogies and zero maths.',
      },
      {
        label: 'Open Circuit Studio',
        path: '/studio',
        note: 'Try H, CNOT, and Measure in your browser.',
      },
      {
        label: 'Explore 10-Lab Bootcamp',
        path: '/labs',
        note: 'Unlock printable Foundations & Advanced credentials.',
      },
      {
        label: 'Quantum Careers Atlas',
        path: '/careers',
        note: 'See university degrees and roles across India & abroad.',
      },
    ],
    sections: [
      {
        heading: 'Why traditional tutorials lose beginners in five minutes',
        paragraphs: [
          'Most online quantum computing courses begin by asking high school learners to install Python, set up virtual environments, and multiply 4×4 complex matrices before they ever see a qubit behave. If you are in Class 9, 10, 11, or 12, that friction makes quantum computing feel locked behind university doors.',
          'QSandbox flips that sequence upside down: build physical intuition first, play directly with live gates and 3D Bloch spheres second, and connect formulas only when you already understand what the circuit is doing.',
        ],
      },
      {
        heading: 'Your step-by-step path from zero to verified circuits',
        paragraphs: [
          'Follow this calm four-stage progression at your own pace — whether you have fifteen minutes after school or an entire weekend:',
        ],
        bullets: [
          'Step 1 — Level 0 Analogies (/basics): Compare rigid light switches against spinning coins, cancel waves interactively, and answer 3 quick quiz checks.',
          'Step 2 — Curated Videos & Ruled Notes (/learn): Watch 24 short explainers from 3Blue1Brown, MinutePhysics, Veritasium, and IBM researchers paired with notebook summaries.',
          'Step 3 — Circuit Studio (/studio): Drag and drop H, X, Y, Z, S, T, CNOT, and Measure gates across 2–4 wires with instant 1,000-shot probability sampling.',
          'Step 4 — 10-Lab Bootcamp (/labs): Solve ten self-paced missions verified in your browser to mint a Device Credential certificate.',
        ],
      },
      {
        heading: 'What physics and maths actually help later?',
        paragraphs: [
          'If you already enjoy Class 10 wave optics, trigonometry, or Class 11–12 vectors and probability, you already hold every conceptual tool needed for single-qubit gates. When you decide to step toward university engineering or India’s National Quantum Mission programs, Qiskit and Cirq code will map directly onto the exact gates you already mastered visually in QSandbox.',
        ],
      },
    ],
  },

  'quantum-computing-for-schools': {
    slug: 'quantum-computing-for-schools',
    eyebrow: 'CBSE Class 9–12 · ATL & Colleges',
    h1: 'Quantum Computing for Schools & CBSE Class 9–12 Labs',
    subtitle:
      'Run a 45-minute interactive quantum computing period on existing school Chromebooks and lab PCs — zero installs, zero logins, zero student data collected.',
    readingTime: '4 min read',
    sketchKey: 'circuits',
    imageAlt:
      'Classroom illustration showing students exploring live Bloch spheres and two-qubit Bell states together on school screens.',
    highlightBoxTitle: 'Deploy a 45-minute classroom lab today',
    highlightBoxBody:
      'Preview the complete Bell-state classroom demonstration inside Circuit Studio or request a tailored workshop for your Physics, CS, or ATL club.',
    tryInStudioLabel: 'Preview Bell-State Class Demo',
    presetToLaunch: 'bell',
    showSchoolFaq: true,
    relatedLinks: [
      {
        label: 'Schools & Institutions Workshop Form',
        path: '/institutions',
        note: 'Book a 45-min demo or copy our workshop agenda.',
      },
      {
        label: 'Open Circuit Studio',
        path: '/studio',
        note: 'Run directly on a smartboard or student browser.',
      },
      {
        label: 'Student Science Fair Project Ideas',
        path: '/quantum-computing-project-ideas',
        note: 'Browse ready-to-present ATL & exhibition topics.',
      },
      {
        label: '10-Lab Student Bootcamp',
        path: '/labs',
        note: 'Track individual student device progress without accounts.',
      },
    ],
    sections: [
      {
        heading: 'Built for real Indian school computer labs',
        paragraphs: [
          'School IT policies rarely allow installing Python packages, terminal tools, or third-party desktop compilers across forty lab computers. Even worse, cloud quantum platforms require individual student logins, email verification, and waiting queues that eat up an entire 45-minute period.',
          'QSandbox loads cleanly inside Chrome, Edge, or Safari in seconds. Every simulation — from Bloch sphere statevectors to 1,000-shot Monte Carlo sampling — executes locally inside the student’s browser with zero logins and zero student PII stored.',
        ],
      },
      {
        heading: 'How a 45-minute CBSE or ATL workshop flows',
        paragraphs: [
          'Teachers can run the entire session in one Physics, Computer Science, or Atal Tinkering Lab period:',
        ],
        bullets: [
          'Minutes 0–10: Show Classical Bit Switch vs. Spinning Qubit Coin (/basics) on the projector.',
          'Minutes 10–25: Have students drop an H gate in Circuit Studio (/studio), spin the 3D Bloch sphere, and sample 1,000 shots.',
          'Minutes 25–38: Pair H and CNOT across two wires to create Bell Entanglement (50% |00⟩ and 50% |11⟩, never |01⟩).',
          'Minutes 38–45: Challenge students to pass Lab 1 in the Bootcamp (/labs) and export their Device Credential.',
        ],
      },
      {
        heading: 'Connecting to NCERT Physics & future careers',
        paragraphs: [
          'Classroom teachers connect QSandbox directly to CBSE Class 11–12 concepts: wave superposition, Young’s double-slit constructive and destructive interference, and probability distributions. Students finish the period curious and confident — ready to explore hardware physics, cryptography, and quantum software tracks.',
        ],
      },
    ],
  },

  'online-quantum-circuit-simulator': {
    slug: 'online-quantum-circuit-simulator',
    eyebrow: 'Tool Overview · 2–4 Qubit Engine',
    h1: 'Online Quantum Circuit Simulator: Inside QSandbox Studio',
    subtitle:
      'Design multi-qubit circuits visually with H, X, Y, Z, S, T, CNOT, and Measure gates, inspect every time step, and sample 1,000 quantum shots live.',
    readingTime: '4 min read',
    sketchKey: 'open_lab',
    imageAlt:
      'Visual diagram of QSandbox Circuit Studio showing left gate palette, center quantum wires, Bloch sphere inspector, and transport bar.',
    highlightBoxTitle: 'Full-viewport studio ready in one click',
    highlightBoxBody:
      'Jump straight into the interactive 2–4 qubit workbench with keyboard shortcuts 1–8, step-by-step playhead scrubbing, and shareable circuit URLs.',
    tryInStudioLabel: 'Launch Circuit Studio Now',
    presetToLaunch: 'teleportation',
    relatedLinks: [
      {
        label: 'Open Circuit Studio',
        path: '/studio',
        note: 'Start dragging gates onto 2–4 qubit wires.',
      },
      {
        label: 'Verify in 10-Lab Bootcamp',
        path: '/labs',
        note: 'Test your circuits against 10 real grading checks.',
      },
      {
        label: 'Superposition Explained',
        path: '/superposition-explained',
        note: 'Learn why Hadamard interference works.',
      },
      {
        label: 'Schools & CBSE Deployment',
        path: '/institutions',
        note: 'Use the online simulator across your computer lab.',
      },
    ],
    sections: [
      {
        heading: 'Designed like a calm instrument, not a cluttered IDE',
        paragraphs: [
          'Traditional circuit tools pack tiny cryptic symbols, terminal traces, and dense complex matrices onto crowded screens. QSandbox Circuit Studio separates the workspace into three quiet zones: a clear 8-gate library on the left (keys 1–8), flexible 2-to-4 qubit wires in the center, and an animated state inspector on the right.',
          'Every gate displays its full, unclipped name alongside a crisp plain-English summary. If you want exact complex amplitudes and Bloch coordinates (x, y, z), click "Show math" at any time — otherwise keep your screen calm and intuitive.',
        ],
      },
      {
        heading: 'What gates and visualizers are included?',
        paragraphs: [
          'QSandbox runs an exact multi-qubit complex statevector simulation directly in your browser across up to 4 qubits (16 basis amplitudes):',
        ],
        bullets: [
          '8 Core Quantum Gates: Hadamard (H), Pauli-X (NOT), Pauli-Y, Pauli-Z, Phase (S), π/8 Gate (T), Controlled-NOT (CNOT), and Measure.',
          '3D Bloch Sphere Inspector: Spring-animated state vector for any selected wire, flagging entangled ("Mixed / Linked") qubits automatically.',
          '1,000-Shot Monte Carlo Sampler: Watch sampled counts appear beside exact theoretical probability bars.',
          'Coin Flip Lab & Step Scrubbing: Step backward and forward through steps t1–t8 with Undo support and shareable circuit links.',
        ],
      },
      {
        heading: 'Built-in lab grading and shareable URLs',
        paragraphs: [
          'Every circuit you build can be copied into a shareable URL (?c=...) so classmates or teachers open the exact same gates on their screen. When you switch to Bootcamp assessment mode from /labs, QSandbox checks your circuit’s physical output rather than one rigid wiring pattern — giving gentle distance hints like "2 gates away" if a wire needs adjusting.',
        ],
      },
    ],
  },

  'quantum-computing-project-ideas': {
    slug: 'quantum-computing-project-ideas',
    eyebrow: 'Science Fairs · ATL · Class 9–12',
    h1: 'Quantum Computing Project Ideas for Students',
    subtitle:
      'Practical science exhibition, CBSE investigatory project, and Atal Tinkering Lab (ATL) ideas you can build, test, and demonstrate live inside QSandbox.',
    readingTime: '5 min read',
    sketchKey: 'capstone',
    imageAlt:
      'Visual illustration of student quantum circuits, Bell state demos, and verifiable Device Credential projects.',
    highlightBoxTitle: 'Verify your project circuits in 10 Labs',
    highlightBoxBody:
      'Each student project pairs directly with verifiable QSandbox labs so you can back up your poster or presentation with 1,000-shot data and a Device Credential.',
    tryInStudioLabel: 'Build Project Circuits in Studio',
    presetToLaunch: 'bell',
    relatedLinks: [
      {
        label: 'Explore 10-Lab Bootcamp',
        path: '/labs',
        note: 'Turn any lab mission into a science fair demo.',
      },
      {
        label: 'Open Circuit Studio',
        path: '/studio',
        note: 'Export shareable links for your presentation slides.',
      },
      {
        label: 'CBSE & ATL School Guide',
        path: '/quantum-computing-for-schools',
        note: 'Resources for teachers mentoring student exhibits.',
      },
      {
        label: 'Quantum Careers Roadmap',
        path: '/careers',
        note: 'Connect school projects to engineering tracks.',
      },
    ],
    sections: [
      {
        heading: '1. True Random Coin vs. Deterministic Quantum Interference',
        paragraphs: [
          'Difficulty: Beginner (Class 9–10) · Matching Lab: Lab 1 & Lab 4. Demonstrate on stage why one H gate behaves like an unbiased 50/50 coin across 1,000 shots, whereas two consecutive H gates cancel wrong paths out to produce 100% |0⟩.',
          'Include charts comparing 10 shots, 100 shots, and 1,000 shots in QSandbox to explain the Law of Large Numbers and Young’s Double-Slit wave interference in simple terms.',
        ],
      },
      {
        heading: '2. The "Linked Twin Coins" Bell-State Experiment',
        paragraphs: [
          'Difficulty: Intermediate (Class 10–12) · Matching Lab: Lab 5. Combine H on q[0] and CNOT targeting q[1] to create an entangled Bell pair. Show your audience why |01⟩ and |10⟩ drop to 0% while |00⟩ and |11⟩ share 50/50 odds.',
          'Pair this demo with Coin Flip Lab screenshots and the Bloch sphere turning red to indicate a mixed/linked single-qubit state.',
        ],
      },
      {
        heading: '3. Three-Qubit Quantum Teleportation & Superdense Coding',
        paragraphs: [
          'Difficulty: Intermediate–Advanced (Class 11–College) · Matching Lab: Lab 7 & Lab 8. Load the Teleportation preset in Circuit Studio or build Lab 7 from scratch to move an unknown qubit state across wires using shared entanglement rather than copying.',
        ],
      },
      {
        heading: '4. Detecting Bit-Flip Noise with Error Correction Syndromes',
        paragraphs: [
          'Difficulty: Advanced (Class 11–College) · Matching Lab: Lab 9. Build a 3-qubit repetition encoder and syndrome check to prove how engineers spot flipped qubits without destroying quantum data — one of the hottest engineering challenges in fault-tolerant hardware today.',
        ],
      },
    ],
  },
};
