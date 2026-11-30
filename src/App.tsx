/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Navbar } from './components/Navbar';
import { Breadcrumbs } from './components/Breadcrumbs';
import { QuantumWorkbench } from './components/QuantumWorkbench';
import { BootcampSchoolsBento } from './components/BootcampSchoolsBento';
import { VideoStudioSection } from './components/VideoStudioSection';
import { SchoolsWorkshopSection } from './components/SchoolsWorkshopSection';
import { PostAiEditorial } from './components/PostAiEditorial';
import { Footer } from './components/Footer';
import { CertificateModal } from './components/CertificateModal';
import { NewsletterSignupCard } from './components/NewsletterSignupCard';
import { QuantumCareersHub } from './components/QuantumCareersHub';
import { AboutFounderSection } from './components/AboutFounderSection';
import { ExperienceLevelModal } from './components/ExperienceLevelModal';
import { QuantumBasicsLevelOne } from './components/QuantumBasicsLevelOne';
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
  CareerAccessRecord,
  DeviceBootcampRecord,
  ExperienceLevel,
  generateAdvancedCredentialId,
  generateCredentialId,
  loadCareerAccessRecord,
  loadDeviceBootcampRecord,
  loadExperienceLevel,
  saveDeviceBootcampRecord,
  saveExperienceLevel,
} from './lib/deviceCredential';
import {
  SITE_ORIGIN,
  normalizeAppPath,
  resolveRoute,
} from './lib/routes';

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(url: string) {
  let el = document.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

function upsertDynamicBreadcrumbSchema(
  breadcrumbs: { label: string; path: string }[],
  canonicalUrl: string,
  title: string,
  description: string
) {
  let script = document.getElementById('qsandbox-dynamic-ld');
  if (!script) {
    script = document.createElement('script');
    script.id = 'qsandbox-dynamic-ld';
    script.setAttribute('type', 'application/ld+json');
    document.head.appendChild(script);
  }

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: title,
        url: canonicalUrl,
        description,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.label,
          item:
            item.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${item.path}`,
        })),
      },
    ],
  };

  script.textContent = JSON.stringify(schema);
}

export default function App() {
  const initialPreset = buildPreset('superposition');

  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizeAppPath(window.location.pathname)
  );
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
  const [careerAccess, setCareerAccess] = useState<CareerAccessRecord | null>(() =>
    loadCareerAccessRecord()
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | null>(() =>
    loadExperienceLevel()
  );
  const [isLevelModalOpen, setIsLevelModalOpen] = useState<boolean>(
    () => loadExperienceLevel() === null
  );
  const [bootcampTrackFilter, setBootcampTrackFilter] = useState<
    'all' | 'foundations' | 'advanced'
  >(() => {
    const saved = loadExperienceLevel();
    if (saved === 'level3') return 'advanced';
    if (saved === 'level2') return 'foundations';
    return 'all';
  });
  const [activeTestModuleId, setActiveTestModuleId] = useState<number | null>(null);
  const [testFeedback, setTestFeedback] = useState<BootcampVerificationResult | null>(null);
  const [isCertificateOpen, setIsCertificateOpen] = useState<boolean>(false);

  const activeRoute = resolveRoute(currentPath);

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

  // Sync browser history back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeAppPath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Dynamically sync SEO tags, canonical URL, and BreadcrumbList JSON-LD on route change
  useEffect(() => {
    const canonicalUrl =
      activeRoute.canonicalPath === '/'
        ? `${SITE_ORIGIN}/`
        : `${SITE_ORIGIN}${activeRoute.canonicalPath}`;

    document.title = activeRoute.title;
    upsertCanonicalLink(canonicalUrl);
    upsertMetaTag('name', 'description', activeRoute.description);
    upsertMetaTag('name', 'keywords', activeRoute.keywords);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:title', activeRoute.title);
    upsertMetaTag('property', 'og:description', activeRoute.description);
    upsertMetaTag('name', 'twitter:title', activeRoute.title);
    upsertMetaTag('name', 'twitter:description', activeRoute.description);
    upsertDynamicBreadcrumbSchema(
      activeRoute.breadcrumbs,
      canonicalUrl,
      activeRoute.title,
      activeRoute.description
    );
  }, [activeRoute]);

  // Persist device record cleanly
  useEffect(() => {
    saveDeviceBootcampRecord(deviceRecord);
  }, [deviceRecord]);

  const navigateTo = (targetPath: string, scrollTargetId?: string) => {
    const normalized = normalizeAppPath(targetPath);
    const route = resolveRoute(normalized);
    if (normalizeAppPath(window.location.pathname) !== route.canonicalPath) {
      window.history.pushState({}, '', route.canonicalPath);
    }
    setCurrentPath(route.canonicalPath);

    if (scrollTargetId) {
      setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
    navigateTo('/simulator/quantum-circuit-drawer', 'workbench');
  };

  // Start a verified Bootcamp Module Test with a blank target-sized circuit on the Simulator page
  const handleStartModuleTest = (mod: BootcampModule) => {
    setNumQubits(mod.numQubits);
    setGrid(createEmptyGrid(mod.numQubits, MAX_STEPS));
    setInspectQubit(mod.inspectQubit);
    setActiveTestModuleId(mod.id);
    setTestFeedback(null);
    setActiveBannerMessage(`Assessment Mode: Module ${mod.id}`);
    navigateTo('/simulator/quantum-circuit-drawer', 'workbench');
  };

  const handleStartModuleTestById = (moduleId: number) => {
    const mod = BOOTCAMP_MODULES.find((m) => m.id === moduleId);
    if (mod) {
      handleStartModuleTest(mod);
    }
  };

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
        const allTenDoneNow = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((id) =>
          nextCompleted.includes(id)
        );
        const justUnlockedCredential =
          (allDoneNow && !prev.credentialId) ||
          (allTenDoneNow && !prev.advancedCredentialId);

        const nextRecord: DeviceBootcampRecord = {
          ...prev,
          completedModules: nextCompleted,
          credentialId: allDoneNow
            ? prev.credentialId || generateCredentialId(prev.deviceId)
            : prev.credentialId,
          credentialIssuedAt: allDoneNow
            ? prev.credentialIssuedAt || new Date().toISOString()
            : prev.credentialIssuedAt,
          advancedCredentialId: allTenDoneNow
            ? prev.advancedCredentialId || generateAdvancedCredentialId(prev.deviceId)
            : prev.advancedCredentialId,
          advancedIssuedAt: allTenDoneNow
            ? prev.advancedIssuedAt || new Date().toISOString()
            : prev.advancedIssuedAt,
        };

        if (justUnlockedCredential) {
          setTimeout(() => setIsCertificateOpen(true), 450);
        }

        return nextRecord;
      });
    }
  };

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

  const handleSelectExperienceLevel = (level: ExperienceLevel) => {
    setExperienceLevel(level);
    saveExperienceLevel(level);
    setIsLevelModalOpen(false);

    if (level === 'level1') {
      navigateTo('/basics/quantum-from-zero');
    } else if (level === 'level2') {
      setBootcampTrackFilter('foundations');
      if (activeRoute.id !== 'home') {
        navigateTo('/simulator/quantum-circuit-drawer');
      }
    } else {
      setBootcampTrackFilter('advanced');
      navigateTo('/bootcamp/self-paced-quantum-labs');
    }
  };

  const handleDismissLevelModal = () => {
    if (!experienceLevel) {
      setExperienceLevel('level2');
      saveExperienceLevel('level2');
    }
    setIsLevelModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F1FAEE] text-[#1D3557] flex flex-col font-sans antialiased">
      {/* Multi-Page Sticky Top Navbar */}
      <Navbar activePageId={activeRoute.id} onNavigate={(p) => navigateTo(p)} />

      {/* SEO Breadcrumb Trail (visible on every page with clickable ancestor links & q-sandbox.vercel.app canonical URL) */}
      <Breadcrumbs
        items={activeRoute.breadcrumbs}
        canonicalPath={activeRoute.canonicalPath}
        onNavigate={(p) => navigateTo(p)}
      />

      <main className="flex-1">
        {/* LEVEL 1 COMPLETE BEGINNERS PAGE: /basics/quantum-from-zero */}
        {activeRoute.id === 'basics' && (
          <QuantumBasicsLevelOne
            onAdvanceToLevel2={() => handleSelectExperienceLevel('level2')}
            onStartBootcampLab1={() => handleStartModuleTestById(1)}
            onOpenLevel3Careers={() => navigateTo('/careers/quantum-computing-futures')}
          />
        )}

        {/* HOME PAGE: / */}
        {activeRoute.id === 'home' && (
          <>
            <QuantumWorkbench
              compactHero={false}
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
              onJumpToVideos={() =>
                navigateTo('/lessons/quantum-video-masterclass')
              }
              onJumpToBootcamp={() =>
                navigateTo('/bootcamp/self-paced-quantum-labs')
              }
              onJumpToBasics={() => navigateTo('/basics/quantum-from-zero')}
            />

            {/* Quick Directory, 10-Lab Bootcamp & Skills Preview */}
            <BootcampSchoolsBento
              deviceRecord={deviceRecord}
              activeTestModuleId={activeTestModuleId}
              trackFilter={bootcampTrackFilter}
              onChangeTrackFilter={setBootcampTrackFilter}
              onStartModuleTest={handleStartModuleTest}
              onOpenCertificate={() => setIsCertificateOpen(true)}
              onLaunchClassroomDemo={handleLaunchClassroomDemo}
              onNavigate={(p) => navigateTo(p)}
            />

            {/* Name + Gmail Newsletter Gate opening Quantum Careers Landing Page */}
            <NewsletterSignupCard
              sourcePage="/"
              careerAccess={careerAccess}
              onUnlocked={(record) => {
                setCareerAccess(record);
                navigateTo('/careers/quantum-computing-futures');
              }}
              onOpenCareersPage={() =>
                navigateTo('/careers/quantum-computing-futures')
              }
            />

            {/* About Me / Founder Section */}
            <AboutFounderSection
              onOpenNewsletter={() =>
                navigateTo('/careers/quantum-computing-futures')
              }
            />
          </>
        )}

        {/* DEDICATED SIMULATOR PAGE: /simulator/quantum-circuit-drawer */}
        {activeRoute.id === 'simulator' && (
          <>
            <QuantumWorkbench
              compactHero={true}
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
              onJumpToVideos={() =>
                navigateTo('/lessons/quantum-video-masterclass')
              }
              onJumpToBootcamp={() =>
                navigateTo('/bootcamp/self-paced-quantum-labs')
              }
              onJumpToBasics={() => navigateTo('/basics/quantum-from-zero')}
            />
          </>
        )}

        {/* DEDICATED BOOTCAMP PAGE: /bootcamp/self-paced-quantum-labs */}
        {activeRoute.id === 'bootcamp' && (
          <BootcampSchoolsBento
            deviceRecord={deviceRecord}
            activeTestModuleId={activeTestModuleId}
            trackFilter={bootcampTrackFilter}
            onChangeTrackFilter={setBootcampTrackFilter}
            onStartModuleTest={handleStartModuleTest}
            onOpenCertificate={() => setIsCertificateOpen(true)}
            onLaunchClassroomDemo={handleLaunchClassroomDemo}
            onNavigate={(p) => navigateTo(p)}
          />
        )}

        {/* DEDICATED VIDEO LESSONS PAGE: /lessons/quantum-video-masterclass */}
        {activeRoute.id === 'lessons' && (
          <VideoStudioSection
            onPracticeLevelInSimulator={handlePracticeLevelInSimulator}
          />
        )}

        {/* DEDICATED SCHOOLS & CBSE PAGE: /schools/cbse-quantum-computing-lab */}
        {activeRoute.id === 'schools' && (
          <SchoolsWorkshopSection
            onLaunchClassroomDemo={handleLaunchClassroomDemo}
            onNavigate={(p) => navigateTo(p)}
          />
        )}

        {/* DEDICATED POST-AI GUIDE PAGE: /guides/post-ai-bubble-quantum-careers */}
        {activeRoute.id === 'guides' && (
          <>
            <PostAiEditorial
              onJumpToSimulator={() =>
                navigateTo('/simulator/quantum-circuit-drawer', 'workbench')
              }
            />
            <NewsletterSignupCard
              sourcePage="/guides/post-ai-bubble-quantum-careers"
              careerAccess={careerAccess}
              onUnlocked={(record) => {
                setCareerAccess(record);
                navigateTo('/careers/quantum-computing-futures');
              }}
              onOpenCareersPage={() =>
                navigateTo('/careers/quantum-computing-futures')
              }
            />
          </>
        )}

        {/* DEDICATED QUANTUM CAREERS & CREATOR NEWSLETTER PAGE: /careers/quantum-computing-futures */}
        {activeRoute.id === 'careers' && (
          <QuantumCareersHub
            careerAccess={careerAccess}
            onUnlockedCareerAccess={(record) => setCareerAccess(record)}
            onLaunchModuleById={handleStartModuleTestById}
          />
        )}

        {/* DEDICATED ABOUT ME / FOUNDER PAGE: /about/bpk-siddharth */}
        {activeRoute.id === 'about' && (
          <>
            <AboutFounderSection
              onOpenNewsletter={() =>
                navigateTo('/careers/quantum-computing-futures')
              }
            />
            <NewsletterSignupCard
              sourcePage="/about/bpk-siddharth"
              careerAccess={careerAccess}
              onUnlocked={(record) => {
                setCareerAccess(record);
                navigateTo('/careers/quantum-computing-futures');
              }}
              onOpenCareersPage={() =>
                navigateTo('/careers/quantum-computing-futures')
              }
            />
          </>
        )}
      </main>

      {/* Multi-Page Footer with q-sandbox.vercel.app Links */}
      <Footer
        onNavigate={(p) => navigateTo(p)}
        onLoadPreset={handleLoadPreset}
        onLaunchModuleById={handleStartModuleTestById}
      />

      {/* Device Credential Certificate Modal */}
      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        record={deviceRecord}
        onUpdateHolderName={handleUpdateHolderName}
      />

      {/* First-Visit Experience Level Onboarding Modal */}
      <ExperienceLevelModal
        isOpen={isLevelModalOpen}
        currentLevel={experienceLevel}
        onSelectLevel={handleSelectExperienceLevel}
        onClose={handleDismissLevelModal}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
