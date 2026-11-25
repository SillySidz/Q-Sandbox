/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Navbar, AppView } from './components/Navbar';
import { QuantumWorkbench } from './components/QuantumWorkbench';
import { BootcampSchoolsBento } from './components/BootcampSchoolsBento';
import { VideoStudioSection } from './components/VideoStudioSection';
import { PostAiEditorial } from './components/PostAiEditorial';
import { Footer } from './components/Footer';
import { CertificateModal } from './components/CertificateModal';
import {
  BOOTCAMP_MODULES,
  BootcampModule,
  BootcampVerificationResult,
  CircuitGrid,
  MAX_STEPS,
  buildPreset,
  createEmptyGrid,
} from './lib/quantumEngine';
import {
  DeviceBootcampRecord,
  generateCredentialId,
  loadDeviceBootcampRecord,
  saveDeviceBootcampRecord,
} from './lib/deviceCredential';

const VIEW_SEO: Record<AppView, { title: string; description: string; sectionId: string }> = {
  simulator: {
    title: 'Q-Sandbox: Free Online Quantum Circuit Simulator for Students',
    description:
      "Thousands of students are already building quantum circuits in their browser—don't get left behind with outdated textbooks. Drag, drop, and simulate qubits live with zero setup.",
    sectionId: 'simulator',
  },
  videos: {
    title: 'Curated Quantum Computing Video Masterclasses & Notes | Q-Sandbox',
    description:
      'Watch 24 curated open-source quantum computing video lectures from IBM Research, MinutePhysics, and Kurzgesagt alongside ruled notebook notes and interactive labs.',
    sectionId: 'videos',
  },
  bootcamp: {
    title: 'Free Self-Paced Quantum Computing Bootcamp for High Schoolers (2026)',
    description:
      'Your peers are adding deep-tech quantum projects to their resumes while others wait for college. Complete 5 hands-on circuit labs free in your browser—no prerequisites required.',
    sectionId: 'bootcamp',
  },
  schools: {
    title: 'Quantum Computing for Schools & Turnkey Workshops | Q-Sandbox',
    description:
      'Deploy an instant quantum computing lab for CBSE students on any school computer—no Python setup or cloud queues. Built for Class 9 to 12 workshops.',
    sectionId: 'schools',
  },
  'post-ai': {
    title: 'As the AI Bubble Cools, Why Top Students Are Moving to Quantum Computing',
    description:
      'Routine coding is being automated and AI hype is hitting a wall. Discover why smart high schoolers are building probabilistic thinking and quantum logic before the crowd catches up.',
    sectionId: 'post-ai-guide',
  },
};

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function App() {
  const initialPreset = buildPreset('superposition');

  const [activeView, setActiveView] = useState<AppView>('simulator');
  const [numQubits, setNumQubits] = useState<number>(initialPreset.numQubits);
  const [grid, setGrid] = useState<CircuitGrid>(initialPreset.grid);
  const [inspectQubit, setInspectQubit] = useState<number>(initialPreset.inspectQubit);
  const [activeBannerMessage, setActiveBannerMessage] = useState<string | null>(
    'Preset Loaded: Superposition (H Gate)'
  );

  // Per-device Bootcamp Assessment & Credential State
  const [deviceRecord, setDeviceRecord] = useState<DeviceBootcampRecord>(() =>
    loadDeviceBootcampRecord()
  );
  const [activeTestModuleId, setActiveTestModuleId] = useState<number | null>(null);
  const [testFeedback, setTestFeedback] = useState<BootcampVerificationResult | null>(null);
  const [isCertificateOpen, setIsCertificateOpen] = useState<boolean>(false);

  const activeTestModule =
    activeTestModuleId !== null
      ? BOOTCAMP_MODULES.find((m) => m.id === activeTestModuleId) ?? null
      : null;

  const isCurrentTestPassed =
    activeTestModule !== null &&
    deviceRecord.completedModules.includes(activeTestModule.id);

  const isCurrentAnswerRevealed =
    activeTestModule !== null &&
    deviceRecord.revealedModules.includes(activeTestModule.id);

  const allTestsCompleted =
    [1, 2, 3, 4, 5].every((id) => deviceRecord.completedModules.includes(id)) &&
    Boolean(deviceRecord.credentialId);

  // Dynamically sync SEO tags when switching views
  useEffect(() => {
    const seo = VIEW_SEO[activeView];
    document.title = seo.title;
    upsertMetaTag('name', 'description', seo.description);
    upsertMetaTag('property', 'og:title', seo.title);
    upsertMetaTag('property', 'og:description', seo.description);
    upsertMetaTag('name', 'twitter:title', seo.title);
    upsertMetaTag('name', 'twitter:description', seo.description);
  }, [activeView]);

  // Persist device record cleanly
  useEffect(() => {
    saveDeviceBootcampRecord(deviceRecord);
  }, [deviceRecord]);

  const scrollToSection = (sectionId: string) => {
    if (sectionId === 'simulator') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectView = (view: AppView) => {
    setActiveView(view);
    scrollToSection(VIEW_SEO[view].sectionId);
  };

  const handleJumpToWorkbench = () => {
    setActiveView('simulator');
    scrollToSection('workbench');
  };

  const handleChangeNumQubits = (nextCount: number) => {
    const clamped = Math.max(2, Math.min(4, nextCount));
    const nextGrid = createEmptyGrid(clamped, MAX_STEPS);

    for (let q = 0; q < clamped; q++) {
      for (let s = 0; s < MAX_STEPS; s++) {
        const cell = grid[q]?.[s];
        if (!cell) continue;
        if (cell.type === 'CNOT') {
          const target = cell.targetQubit ?? (q + 1 < clamped ? q + 1 : 0);
          if (target < clamped && target !== q) {
            nextGrid[q][s] = { type: 'CNOT', targetQubit: target };
          }
        } else {
          nextGrid[q][s] = { ...cell };
        }
      }
    }

    setNumQubits(clamped);
    setGrid(nextGrid);
    if (inspectQubit >= clamped) {
      setInspectQubit(0);
    }
    setTestFeedback(null);
    setActiveBannerMessage(`${clamped}-Qubit Register Active`);
  };

  const handleLoadPreset = (presetId: 'superposition' | 'bell' | 'teleportation') => {
    const preset = buildPreset(presetId);
    setActiveTestModuleId(null);
    setTestFeedback(null);
    setNumQubits(preset.numQubits);
    setGrid(preset.grid);
    setInspectQubit(preset.inspectQubit);
    setActiveBannerMessage(`Preset: ${preset.label}`);
    setActiveView('simulator');
    scrollToSection('workbench');
  };

  // Start a verified Bootcamp Module Test with a blank target-sized circuit
  const handleStartModuleTest = (mod: BootcampModule) => {
    setNumQubits(mod.numQubits);
    setGrid(createEmptyGrid(mod.numQubits, MAX_STEPS));
    setInspectQubit(mod.inspectQubit);
    setActiveTestModuleId(mod.id);
    setTestFeedback(null);
    setActiveBannerMessage(`Assessment Mode: Module ${mod.id}`);
    setActiveView('simulator');
    scrollToSection('workbench');
  };

  const handleStartModuleTestById = (moduleId: number) => {
    const mod = BOOTCAMP_MODULES.find((m) => m.id === moduleId);
    if (mod) {
      handleStartModuleTest(mod);
    }
  };

  // Verify the student's circuit against the active module's quantum criteria
  const handleVerifyTest = () => {
    if (!activeTestModule) return;
    const result = activeTestModule.verifyCircuit(grid, numQubits);
    setTestFeedback(result);

    if (result.passed) {
      setDeviceRecord((prev) => {
        const nextCompleted = prev.completedModules.includes(activeTestModule.id)
          ? prev.completedModules
          : [...prev.completedModules, activeTestModule.id].sort((a, b) => a - b);

        const allDoneNow = [1, 2, 3, 4, 5].every((id) =>
          nextCompleted.includes(id)
        );
        const justUnlockedCredential = allDoneNow && !prev.credentialId;

        const nextRecord: DeviceBootcampRecord = {
          ...prev,
          completedModules: nextCompleted,
          credentialId: allDoneNow
            ? prev.credentialId || generateCredentialId(prev.deviceId)
            : prev.credentialId,
          credentialIssuedAt: allDoneNow
            ? prev.credentialIssuedAt || new Date().toISOString()
            : prev.credentialIssuedAt,
        };

        if (justUnlockedCredential) {
          setTimeout(() => setIsCertificateOpen(true), 450);
        }

        return nextRecord;
      });
    }
  };

  // Give Up: reveal the step-by-step answer and physics explanation (does NOT mark as complete)
  const handleGiveUpTest = () => {
    if (!activeTestModule) return;
    setDeviceRecord((prev) => {
      if (prev.revealedModules.includes(activeTestModule.id)) return prev;
      return {
        ...prev,
        revealedModules: [...prev.revealedModules, activeTestModule.id],
      };
    });
  };

  // After giving up, student can click to load the answer gates into the workbench to study/verify
  const handleApplyTestSolution = () => {
    if (!activeTestModule) return;
    setNumQubits(activeTestModule.numQubits);
    setGrid(activeTestModule.buildGrid());
    setInspectQubit(activeTestModule.inspectQubit);
    setTestFeedback(null);
    setActiveBannerMessage(`Solution Loaded for Module ${activeTestModule.id}`);
  };

  const handleExitTest = () => {
    setActiveTestModuleId(null);
    setTestFeedback(null);
    setActiveBannerMessage('Free Sandbox Mode');
  };

  const handleUpdateHolderName = (name: string) => {
    setDeviceRecord((prev) => ({
      ...prev,
      holderName: name,
    }));
  };

  const handlePracticeLevelInSimulator = (levelId: number) => {
    const map: Record<number, number> = {
      1: 1,
      2: 1,
      3: 2,
      4: 2,
      5: 2,
      6: 3,
      7: 4,
      8: 5,
    };
    const modId = map[levelId] || 1;
    handleStartModuleTestById(modId);
  };

  const handleLaunchClassroomDemo = () => {
    handleLoadPreset('bell');
    setActiveBannerMessage('CBSE Class 9–12 Demo: Bell State Entanglement');
  };

  return (
    <div className="min-h-screen bg-[#F1FAEE] text-[#1D3557] flex flex-col font-sans antialiased">
      {/* Minimal Sticky Top Navbar */}
      <Navbar
        activeView={activeView}
        onSelectView={handleSelectView}
        onJumpToWorkbench={handleJumpToWorkbench}
      />

      <main className="flex-1">
        {/* Section 1: Expanded Hero Showcase + Interactive Quantum Circuit Workbench */}
        <QuantumWorkbench
          numQubits={numQubits}
          grid={grid}
          inspectQubit={inspectQubit}
          activeBannerMessage={activeBannerMessage}
          activeTestModule={activeTestModule}
          isCurrentTestPassed={isCurrentTestPassed}
          isCurrentAnswerRevealed={isCurrentAnswerRevealed}
          testFeedback={testFeedback}
          allTestsCompleted={allTestsCompleted}
          onChangeNumQubits={handleChangeNumQubits}
          onChangeGrid={(next) => {
            setGrid(next);
            setTestFeedback(null);
          }}
          onChangeInspectQubit={setInspectQubit}
          onLoadPreset={handleLoadPreset}
          onVerifyTest={handleVerifyTest}
          onGiveUpTest={handleGiveUpTest}
          onApplyTestSolution={handleApplyTestSolution}
          onExitTest={handleExitTest}
          onOpenCertificate={() => setIsCertificateOpen(true)}
          onJumpToVideos={() => handleSelectView('videos')}
          onJumpToBootcamp={() => handleSelectView('bootcamp')}
        />

        {/* Section 2: 2-Column Bento Grid (Verified 5-Lab Bootcamp Tests & CBSE School Workshops) */}
        <BootcampSchoolsBento
          deviceRecord={deviceRecord}
          activeTestModuleId={activeTestModuleId}
          onStartModuleTest={handleStartModuleTest}
          onOpenCertificate={() => setIsCertificateOpen(true)}
          onLaunchClassroomDemo={handleLaunchClassroomDemo}
        />

        {/* Section 3: Curated Video Masterclasses & Handwritten Notes */}
        <VideoStudioSection onPracticeLevelInSimulator={handlePracticeLevelInSimulator} />

        {/* Section 4: Top-of-Funnel Post-AI Bubble Guide */}
        <PostAiEditorial onJumpToSimulator={handleJumpToWorkbench} />
      </main>

      {/* Minimal Footer with Q-Sandbox Logo */}
      <Footer
        onSelectView={handleSelectView}
        onLoadPreset={handleLoadPreset}
        onLaunchModuleById={handleStartModuleTestById}
      />

      {/* Device Credential Certificate Modal (Unlocked when all 5 lab tests pass) */}
      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        record={deviceRecord}
        onUpdateHolderName={handleUpdateHolderName}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
