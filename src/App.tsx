/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePageView } from './components/HomePageView';
import { BasicsPageView } from './components/BasicsPageView';
import { StudioPageView } from './components/StudioPageView';
import { LabsPageView } from './components/LabsPageView';
import { LearnPageView } from './components/LearnPageView';
import { InstitutionsPageView } from './components/InstitutionsPageView';
import { CareersPageView } from './components/CareersPageView';
import { AboutPageView } from './components/AboutPageView';
import { CertificateModal } from './components/CertificateModal';
import { ExperienceLevelModal } from './components/ExperienceLevelModal';
import {
  BOOTCAMP_MODULES,
  BootcampModule,
  BootcampVerificationResult,
  CircuitGrid,
  MAX_STEPS,
  buildPreset,
  createEmptyGrid,
  decodeCircuitCompact,
  encodeCircuitCompact,
  evaluateLabWithGentleGuidance,
  parseShareableCircuitFromUrl,
} from './lib/quantumEngine';
import {
  CareerAccessRecord,
  DeviceBootcampRecord,
  ExperienceLevel,
  LastActivitySnapshot,
  PlacementChoice,
  UserUxPreferences,
  generateAdvancedCredentialId,
  generateCredentialId,
  loadCareerAccessRecord,
  loadCompletedChapters,
  loadDeviceBootcampRecord,
  loadExperienceLevel,
  loadLastActivity,
  loadPlacementChoice,
  loadSavedCircuit,
  loadUxPreferences,
  saveCircuitSnapshot,
  saveCompletedChapters,
  saveDeviceBootcampRecord,
  saveExperienceLevel,
  saveLastActivity,
  savePlacementChoice,
  saveUxPreferences,
} from './lib/deviceCredential';
import { playUiSound } from './lib/soundEffects';
import {
  SITE_ORIGIN,
  normalizeAppPath,
  resolveRoute,
} from './lib/routes';

function getInitialAppPath(): string {
  if (typeof window === 'undefined') return '/';
  if (window.location.hash && window.location.hash.startsWith('#/')) {
    return normalizeAppPath(window.location.hash);
  }
  return normalizeAppPath(window.location.pathname);
}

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

interface InitialCircuitSetup {
  numQubits: number;
  inspectQubit: number;
  grid: CircuitGrid;
  banner: string | null;
  restored: boolean;
}

function resolveInitialCircuit(): InitialCircuitSetup {
  if (typeof window !== 'undefined') {
    const shared = parseShareableCircuitFromUrl(window.location.search);
    if (shared) {
      return {
        numQubits: shared.numQubits,
        inspectQubit: shared.inspectQubit,
        grid: shared.grid,
        banner: 'Shared circuit loaded from link.',
        restored: false,
      };
    }

    const saved = loadSavedCircuit();
    if (saved) {
      const decoded = decodeCircuitCompact(saved.encodedCircuit, saved.numQubits);
      if (decoded) {
        return {
          numQubits: saved.numQubits,
          inspectQubit: Math.min(saved.inspectQubit, saved.numQubits - 1),
          grid: decoded,
          banner: null,
          restored: true,
        };
      }
    }
  }

  const preset = buildPreset('superposition');
  return {
    numQubits: preset.numQubits,
    inspectQubit: preset.inspectQubit,
    grid: preset.grid,
    banner: 'Preset Loaded: Superposition (H Gate)',
    restored: false,
  };
}

export default function App() {
  const initialSetupRef = useRef<InitialCircuitSetup | null>(null);
  if (!initialSetupRef.current) {
    initialSetupRef.current = resolveInitialCircuit();
  }
  const initialSetup = initialSetupRef.current;

  const [currentPath, setCurrentPath] = useState<string>(() => getInitialAppPath());
  const [numQubits, setNumQubits] = useState<number>(initialSetup.numQubits);
  const [grid, setGrid] = useState<CircuitGrid>(initialSetup.grid);
  const [inspectQubit, setInspectQubit] = useState<number>(initialSetup.inspectQubit);
  const [activeBannerMessage, setActiveBannerMessage] = useState<string | null>(
    initialSetup.banner
  );
  const [restoredFromLastSession, setRestoredFromLastSession] = useState<boolean>(
    initialSetup.restored
  );

  // Per-device Bootcamp Assessment, Resume & UX Preferences State
  const [deviceRecord, setDeviceRecord] = useState<DeviceBootcampRecord>(() =>
    loadDeviceBootcampRecord()
  );
  const [careerAccess, setCareerAccess] = useState<CareerAccessRecord | null>(() =>
    loadCareerAccessRecord()
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | null>(() =>
    loadExperienceLevel()
  );
  const [placementChoice, setPlacementChoice] = useState<PlacementChoice | null>(() =>
    loadPlacementChoice()
  );
  const [completedChapters, setCompletedChapters] = useState<number[]>(() =>
    loadCompletedChapters()
  );
  const [lastActivity, setLastActivity] = useState<LastActivitySnapshot | null>(() =>
    loadLastActivity()
  );
  const [uxPrefs, setUxPrefs] = useState<UserUxPreferences>(() => loadUxPreferences());

  const [isLevelModalOpen, setIsLevelModalOpen] = useState<boolean>(false);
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
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [justPassedLabKey, setJustPassedLabKey] = useState<number>(0);
  const [savedIndicatorVisible, setSavedIndicatorVisible] = useState<boolean>(false);
  const savedTimerRef = useRef<number | null>(null);

  const activeRoute = resolveRoute(currentPath);

  const triggerSavedNotice = useCallback(() => {
    setSavedIndicatorVisible(true);
    if (savedTimerRef.current) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setSavedIndicatorVisible(false);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  // Sync UX Preferences to localStorage & document motion attribute
  useEffect(() => {
    saveUxPreferences(uxPrefs);
    document.documentElement.dataset.motion = uxPrefs.motionIntensity;
  }, [uxPrefs]);

  const handleUpdateUxPrefs = useCallback((patch: Partial<UserUxPreferences>) => {
    setUxPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const recordActivity = useCallback(
    (patch: Partial<LastActivitySnapshot> & { lastPath: string; lastTitle: string }) => {
      setLastActivity((prev) => {
        const next: LastActivitySnapshot = {
          lastPath: patch.lastPath,
          lastLevel:
            patch.lastLevel !== undefined ? patch.lastLevel : prev?.lastLevel ?? experienceLevel,
          lastLessonId:
            patch.lastLessonId !== undefined ? patch.lastLessonId : prev?.lastLessonId ?? null,
          lastLabId: patch.lastLabId !== undefined ? patch.lastLabId : prev?.lastLabId ?? null,
          lastTitle: patch.lastTitle,
          updatedAt: new Date().toISOString(),
        };
        saveLastActivity(next);
        return next;
      });
    },
    [experienceLevel]
  );

  // Auto-save circuit edits locally
  const firstCircuitRenderRef = useRef(true);
  useEffect(() => {
    if (firstCircuitRenderRef.current) {
      firstCircuitRenderRef.current = false;
      return;
    }
    saveCircuitSnapshot({
      numQubits,
      inspectQubit,
      encodedCircuit: encodeCircuitCompact(grid, numQubits),
      updatedAt: new Date().toISOString(),
    });
  }, [grid, inspectQubit, numQubits]);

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

  // Sync browser history back/forward & hash changes
  useEffect(() => {
    const syncFromLocation = () => {
      setCurrentPath(getInitialAppPath());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, []);

  // Dynamically sync SEO tags, canonical URL, and BreadcrumbList JSON-LD on route change
  useEffect(() => {
    const currentNormalized = normalizeAppPath(window.location.pathname);
    if (currentNormalized !== activeRoute.canonicalPath) {
      const nextUrl = `${activeRoute.canonicalPath}${window.location.search || ''}`;
      window.history.replaceState({}, '', nextUrl);
    }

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

  useEffect(() => {
    saveDeviceBootcampRecord(deviceRecord);
  }, [deviceRecord]);

  const navigateTo = (targetPath: string) => {
    const normalized = normalizeAppPath(targetPath);
    const route = resolveRoute(normalized);
    if (normalizeAppPath(window.location.pathname) !== route.canonicalPath) {
      window.history.pushState({}, '', route.canonicalPath);
    }
    setCurrentPath(route.canonicalPath);
    if (route.id !== 'studio') {
      setIsFocusMode(false);
    }

    if (route.id === 'basics') {
      recordActivity({
        lastPath: '/basics',
        lastLevel: 'level0',
        lastTitle: 'Level 0 · First Contact',
      });
    } else if (route.id === 'studio') {
      recordActivity({
        lastPath: '/studio',
        lastTitle: activeTestModule
          ? `Lab ${activeTestModule.id}: ${activeTestModule.skillTag}`
          : 'Circuit Studio',
      });
    } else if (route.id === 'labs') {
      recordActivity({
        lastPath: '/labs',
        lastTitle: '10-Lab Quantum Bootcamp',
      });
    } else if (route.id === 'learn') {
      recordActivity({
        lastPath: '/learn',
        lastLevel: experienceLevel || 'level1',
        lastTitle: 'Guided Learning Path',
      });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRevertRestoredCircuit = () => {
    const starter = buildPreset('superposition');
    setRestoredFromLastSession(false);
    setNumQubits(starter.numQubits);
    setGrid(starter.grid);
    setInspectQubit(starter.inspectQubit);
    setTestFeedback(null);
    triggerSavedNotice();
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

    setRestoredFromLastSession(false);
    setNumQubits(clamped);
    setGrid(nextGrid);
    if (inspectQubit >= clamped) {
      setInspectQubit(0);
    }
    setTestFeedback(null);
    setActiveBannerMessage(`${clamped}-Qubit Register Active`);
    triggerSavedNotice();
  };

  const handleLoadPreset = (presetId: 'superposition' | 'bell' | 'teleportation') => {
    const preset = buildPreset(presetId);
    setRestoredFromLastSession(false);
    setActiveTestModuleId(null);
    setTestFeedback(null);
    setNumQubits(preset.numQubits);
    setGrid(preset.grid);
    setInspectQubit(preset.inspectQubit);
    setActiveBannerMessage(`Preset: ${preset.label}`);
    triggerSavedNotice();
    if (activeRoute.id !== 'studio') {
      navigateTo('/studio');
    }
  };

  const handleStartModuleTest = (mod: BootcampModule) => {
    setRestoredFromLastSession(false);
    setNumQubits(mod.numQubits);
    setGrid(createEmptyGrid(mod.numQubits, MAX_STEPS));
    setInspectQubit(mod.inspectQubit);
    setActiveTestModuleId(mod.id);
    setTestFeedback(null);
    setActiveBannerMessage(`Assessment Mode: Lab ${mod.id}`);
    recordActivity({
      lastPath: '/studio',
      lastLabId: mod.id,
      lastTitle: `Lab ${mod.id}: ${mod.skillTag}`,
    });
    navigateTo('/studio');
  };

  const handleStartModuleTestById = (moduleId: number) => {
    const mod = BOOTCAMP_MODULES.find((m) => m.id === moduleId);
    if (mod) {
      handleStartModuleTest(mod);
    }
  };

  const handleVerifyTest = () => {
    if (!activeTestModule) return;
    const result = evaluateLabWithGentleGuidance(activeTestModule, grid, numQubits);
    setTestFeedback(result);

    if (result.passed) {
      setJustPassedLabKey((k) => k + 1);
      playUiSound('success', uxPrefs.soundEnabled);
      triggerSavedNotice();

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
          setTimeout(() => setIsCertificateOpen(true), 520);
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
    setRestoredFromLastSession(false);
    setNumQubits(activeTestModule.numQubits);
    setGrid(activeTestModule.buildGrid());
    setInspectQubit(activeTestModule.inspectQubit);
    setTestFeedback(null);
    setActiveBannerMessage(`Solution Loaded for Lab ${activeTestModule.id}`);
    triggerSavedNotice();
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
    triggerSavedNotice();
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
    const preset = buildPreset('bell');
    setRestoredFromLastSession(false);
    setActiveTestModuleId(null);
    setTestFeedback(null);
    setNumQubits(preset.numQubits);
    setGrid(preset.grid);
    setInspectQubit(preset.inspectQubit);
    setActiveBannerMessage('CBSE Class 9–12 Demo: Bell State Entanglement');
    navigateTo('/studio');
  };

  const handleSelectExperienceLevel = (
    level: ExperienceLevel,
    placement?: PlacementChoice
  ) => {
    setExperienceLevel(level);
    saveExperienceLevel(level);
    if (placement) {
      setPlacementChoice(placement);
      savePlacementChoice(placement);
    }
    triggerSavedNotice();
    setIsLevelModalOpen(false);

    if (level === 'level0') {
      navigateTo('/basics');
    } else if (level === 'level1') {
      navigateTo('/learn');
    } else if (level === 'level2') {
      setBootcampTrackFilter('foundations');
      navigateTo('/studio');
    } else {
      setBootcampTrackFilter('advanced');
      navigateTo('/labs');
    }
  };

  const handleSelectPlacement = (choice: PlacementChoice, goNow = false) => {
    setPlacementChoice(choice);
    savePlacementChoice(choice);
    const mappedLevel: ExperienceLevel =
      choice === 'nothing' ? 'level0' : choice === 'bits' ? 'level1' : 'level2';
    setExperienceLevel(mappedLevel);
    saveExperienceLevel(mappedLevel);
    triggerSavedNotice();
    if (!goNow) return;
    if (choice === 'nothing') {
      navigateTo('/basics');
    } else if (choice === 'bits') {
      navigateTo('/learn');
    } else {
      navigateTo('/studio');
    }
  };

  const handleToggleChapterComplete = (level: number) => {
    setCompletedChapters((prev) => {
      const next = prev.includes(level)
        ? prev.filter((item) => item !== level)
        : [...prev, level].sort((a, b) => a - b);
      saveCompletedChapters(next);
      return next;
    });
    triggerSavedNotice();
  };

  const handleSelectLesson = (lessonId: number, title: string) => {
    recordActivity({
      lastPath: '/learn',
      lastLevel: experienceLevel || 'level1',
      lastLessonId: lessonId,
      lastTitle: title,
    });
  };

  const handleResumeActivity = () => {
    if (!lastActivity) {
      navigateTo('/studio');
      return;
    }
    if (lastActivity.lastLabId && lastActivity.lastPath === '/studio') {
      handleStartModuleTestById(lastActivity.lastLabId);
      return;
    }
    navigateTo(lastActivity.lastPath);
  };

  const isStudioRoute = activeRoute.id === 'studio';

  return (
    <div
      className={`bg-[#F6FBF8] text-[#123A57] flex flex-col font-sans antialiased ${
        isStudioRoute ? 'min-h-screen lg:h-screen lg:overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Accessible Skip Links for keyboard and screen reader users */}
      <div className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:top-2 focus-within:left-2 focus-within:z-50 focus-within:flex focus-within:gap-2">
        <a
          href="#main-workspace"
          className="px-4 py-2.5 rounded-xl bg-[#123A57] text-white text-xs font-bold shadow-lg"
        >
          Skip to main content
        </a>
        <a
          href="/studio"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/studio');
          }}
          className="px-4 py-2.5 rounded-xl bg-[#457B9D] text-white text-xs font-bold shadow-lg"
        >
          Skip to Studio
        </a>
      </div>

      {!(isStudioRoute && isFocusMode) && (
        <Header
          activePageId={activeRoute.id}
          completedLabsCount={deviceRecord.completedModules.length}
          totalLabsCount={BOOTCAMP_MODULES.length}
          experienceLevel={experienceLevel}
          savedIndicatorVisible={savedIndicatorVisible}
          onNavigate={navigateTo}
          onOpenLevelSelector={() => setIsLevelModalOpen(true)}
        />
      )}

      <main
        id="main-workspace"
        tabIndex={-1}
        className={`outline-none ${
          isStudioRoute ? 'flex-1 min-h-0 overflow-hidden' : 'flex-1'
        }`}
      >
        {activeRoute.id === 'home' && (
          <HomePageView
            experienceLevel={experienceLevel}
            placementChoice={placementChoice}
            completedLabsCount={deviceRecord.completedModules.length}
            lastActivity={lastActivity}
            uxPrefs={uxPrefs}
            onUpdateUxPrefs={handleUpdateUxPrefs}
            onResumeActivity={handleResumeActivity}
            onNavigate={navigateTo}
            onSelectPlacement={handleSelectPlacement}
            onOpenLevelSelector={() => setIsLevelModalOpen(true)}
            onLaunchClassroomDemo={handleLaunchClassroomDemo}
            onLaunchPreset={handleLoadPreset}
          />
        )}

        {activeRoute.id === 'basics' && (
          <BasicsPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
            onAdvanceToLevel2={() => handleSelectExperienceLevel('level2')}
            onStartLab1={() => handleStartModuleTestById(1)}
          />
        )}

        {activeRoute.id === 'studio' && (
          <StudioPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
            numQubits={numQubits}
            grid={grid}
            inspectQubit={inspectQubit}
            activeBannerMessage={activeBannerMessage}
            activeTestModule={activeTestModule}
            isCurrentTestPassed={isCurrentTestPassed}
            isCurrentAnswerRevealed={isCurrentAnswerRevealed}
            testFeedback={testFeedback}
            allTestsCompleted={allTestsCompleted}
            uxPrefs={uxPrefs}
            onUpdateUxPrefs={handleUpdateUxPrefs}
            restoredFromLastSession={restoredFromLastSession}
            onRevertRestoredCircuit={handleRevertRestoredCircuit}
            onDismissRestoredBanner={() => setRestoredFromLastSession(false)}
            savedIndicatorVisible={savedIndicatorVisible}
            isFocusMode={isFocusMode}
            onToggleFocusMode={() => setIsFocusMode((v) => !v)}
            justPassedLabKey={justPassedLabKey}
            onChangeNumQubits={handleChangeNumQubits}
            onChangeGrid={(next) => {
              setGrid(next);
              setTestFeedback(null);
              triggerSavedNotice();
            }}
            onChangeInspectQubit={setInspectQubit}
            onLoadPreset={handleLoadPreset}
            onVerifyTest={handleVerifyTest}
            onGiveUpTest={handleGiveUpTest}
            onApplyTestSolution={handleApplyTestSolution}
            onExitTest={handleExitTest}
            onOpenCertificate={() => setIsCertificateOpen(true)}
          />
        )}

        {activeRoute.id === 'labs' && (
          <LabsPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
            deviceRecord={deviceRecord}
            activeTestModuleId={activeTestModuleId}
            trackFilter={bootcampTrackFilter}
            onChangeTrackFilter={setBootcampTrackFilter}
            onStartModuleTest={handleStartModuleTest}
            onOpenCertificate={() => setIsCertificateOpen(true)}
          />
        )}

        {activeRoute.id === 'learn' && (
          <LearnPageView
            breadcrumbs={activeRoute.breadcrumbs}
            completedChapters={completedChapters}
            completedLabsCount={deviceRecord.completedModules.length}
            totalLabsCount={BOOTCAMP_MODULES.length}
            uxPrefs={uxPrefs}
            onUpdateUxPrefs={handleUpdateUxPrefs}
            onSelectLesson={handleSelectLesson}
            onToggleChapterComplete={handleToggleChapterComplete}
            onNavigate={navigateTo}
            onPracticeLevelInSimulator={handlePracticeLevelInSimulator}
            onOpenCertificate={() => setIsCertificateOpen(true)}
          />
        )}

        {activeRoute.id === 'schools' && (
          <InstitutionsPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
            onLaunchClassroomDemo={handleLaunchClassroomDemo}
          />
        )}

        {activeRoute.id === 'careers' && (
          <CareersPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
            careerAccess={careerAccess}
            onUnlockedCareerAccess={setCareerAccess}
            onLaunchModuleById={handleStartModuleTestById}
          />
        )}

        {activeRoute.id === 'about' && (
          <AboutPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
          />
        )}
      </main>

      {!isStudioRoute && <Footer onNavigate={navigateTo} />}

      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        record={deviceRecord}
        onUpdateHolderName={handleUpdateHolderName}
      />

      <ExperienceLevelModal
        isOpen={isLevelModalOpen}
        currentLevel={experienceLevel}
        onSelectLevel={handleSelectExperienceLevel}
        onClose={() => setIsLevelModalOpen(false)}
      />

      <Analytics />
    </div>
  );
}
