/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AuthGateScreen, AuthProvider, useAuth } from './components/AuthGate';
import { HomePageView } from './components/HomePageView';
import { BasicsPageView } from './components/BasicsPageView';
import { StudioPageView } from './components/StudioPageView';
import { LabsPageView } from './components/LabsPageView';
import { LearnPageView } from './components/LearnPageView';
import { InstitutionsPageView } from './components/InstitutionsPageView';
import { CareersPageView } from './components/CareersPageView';
import { AboutPageView } from './components/AboutPageView';
import { ProfilePageView } from './components/ProfilePageView';
import { TopicGuidePageView } from './components/TopicGuidePageView';
import { ToolsHubPageView } from './components/ToolsHubPageView';
import { QuantumPasswordCheckerView } from './components/QuantumPasswordCheckerView';
import { OpenQasmVisualizerView } from './components/OpenQasmVisualizerView';
import { AccessibilityPageView } from './components/AccessibilityPageView';
import { NotFoundPageView } from './components/NotFoundPageView';
import {
  BOOTCAMP_MODULES,
  BootcampModule,
  BootcampVerificationResult,
  CircuitGrid,
  MAX_STEPS,
  StudioPresetId,
  buildPreset,
  createEmptyGrid,
  decodeCircuitCompact,
  encodeCircuitCompact,
  evaluateLabWithGentleGuidance,
  parseShareableCircuitFromUrl,
} from './lib/quantumEngine';
import {
  CareerAccessRecord,
  DEFAULT_PROFILE_PREFERENCES,
  DEFAULT_UX_PREFERENCES,
  DeviceBootcampRecord,
  ExperienceLevel,
  LastActivitySnapshot,
  PlacementChoice,
  StreakState,
  ThemeMode,
  UserProfilePreferences,
  UserUxPreferences,
  createDefaultDeviceBootcampRecord,
  createDefaultStreakState,
  generateAdvancedCredentialId,
  generateCredentialId,
  incrementWeeklyAutograderRuns,
  loadAndRecordDailyStreak,
  loadCareerAccessRecord,
  loadCompletedChapters,
  loadDailyActivityLog,
  loadDeviceBootcampRecord,
  loadExperienceLevel,
  loadLastActivity,
  loadPlacementChoice,
  loadProfilePreferences,
  loadSavedCircuit,
  loadThemeMode,
  loadUxPreferences,
  loadWeeklyAutograderRuns,
  recordDailyActivityEvent,
  resetAllLocalQSandboxData,
  saveCircuitSnapshot,
  saveCompletedChapters,
  saveDeviceBootcampRecord,
  saveExperienceLevel,
  saveLastActivity,
  savePlacementChoice,
  saveProfilePreferences,
  saveThemeMode,
  saveUxPreferences,
} from './lib/deviceCredential';
import { playUiSound } from './lib/soundEffects';
import { normalizeAppPath, resolveRoute } from './lib/routes';
import { applyClientSeo } from './lib/seo';
import { TOPIC_GUIDES } from './lib/topicGuides';

const CertificateModal = lazy(() =>
  import('./components/CertificateModal').then((m) => ({
    default: m.CertificateModal,
  }))
);
const ExperienceLevelModal = lazy(() =>
  import('./components/ExperienceLevelModal').then((m) => ({
    default: m.ExperienceLevelModal,
  }))
);

function getInitialAppPath(initialPath?: string): string {
  if (initialPath) {
    return normalizeAppPath(initialPath);
  }
  if (typeof window === 'undefined') return '/';
  if (window.location.hash && window.location.hash.startsWith('#/')) {
    return normalizeAppPath(window.location.hash);
  }
  return normalizeAppPath(window.location.pathname);
}

interface AppProps {
  initialPath?: string;
}

function AppContent({ initialPath }: AppProps = {}) {
  const {
    isAuthenticated,
    authReady,
    authPromptOpen,
    pendingPath,
    requestAuth,
    closeAuthPrompt,
    consumePendingPath,
  } = useAuth();
  const starterPreset = useRef(buildPreset('bell')).current;

  const [currentPath, setCurrentPath] = useState<string>(() =>
    getInitialAppPath(initialPath)
  );
  const [numQubits, setNumQubits] = useState<number>(starterPreset.numQubits);
  const [grid, setGrid] = useState<CircuitGrid>(starterPreset.grid);
  const [inspectQubit, setInspectQubit] = useState<number>(
    starterPreset.inspectQubit
  );
  const [activeBannerMessage, setActiveBannerMessage] = useState<string | null>(
    'Demo Circuit Loaded: Bell State Entanglement'
  );
  const [restoredFromLastSession, setRestoredFromLastSession] =
    useState<boolean>(false);

  // Per-device Bootcamp Assessment, Resume & UX Preferences State (SSR-deterministic initial values)
  const [deviceRecord, setDeviceRecord] = useState<DeviceBootcampRecord>(() =>
    createDefaultDeviceBootcampRecord()
  );
  const [careerAccess, setCareerAccess] = useState<CareerAccessRecord | null>(null);
  const [experienceLevel, setExperienceLevel] =
    useState<ExperienceLevel | null>(null);
  const [placementChoice, setPlacementChoice] =
    useState<PlacementChoice | null>(null);
  const [completedChapters, setCompletedChapters] = useState<number[]>([]);
  const [lastActivity, setLastActivity] =
    useState<LastActivitySnapshot | null>(null);
  const [uxPrefs, setUxPrefs] = useState<UserUxPreferences>(() => ({
    ...DEFAULT_UX_PREFERENCES,
  }));
  const [profilePrefs, setProfilePrefs] = useState<UserProfilePreferences>(() => ({
    ...DEFAULT_PROFILE_PREFERENCES,
  }));
  const [dailyActivityLog, setDailyActivityLog] = useState<Record<string, number>>({});

  const [isClient, setIsClient] = useState<boolean>(false);
  const hasHydratedRef = useRef<boolean>(false);

  const [isLevelModalOpen, setIsLevelModalOpen] = useState<boolean>(false);
  const [bootcampTrackFilter, setBootcampTrackFilter] = useState<
    'all' | 'foundations' | 'advanced'
  >('all');
  const [activeTestModuleId, setActiveTestModuleId] = useState<number | null>(
    null
  );
  const [testFeedback, setTestFeedback] =
    useState<BootcampVerificationResult | null>(null);
  const [isCertificateOpen, setIsCertificateOpen] = useState<boolean>(false);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [justPassedLabKey, setJustPassedLabKey] = useState<number>(0);
  const [streakState, setStreakState] = useState<StreakState>(() =>
    createDefaultStreakState()
  );
  const [weeklyAutograderRuns, setWeeklyAutograderRuns] = useState<number>(0);
  const [savedNoticeText, setSavedNoticeText] = useState<string>(
    'Saved on this device ✓'
  );
  const [lastCompletedClause, setLastCompletedClause] = useState<string | null>(
    null
  );
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [savedIndicatorVisible, setSavedIndicatorVisible] =
    useState<boolean>(false);
  const savedTimerRef = useRef<number | null>(null);

  const activeRoute = resolveRoute(currentPath);

  const triggerSavedNotice = useCallback((customText?: string) => {
    setSavedNoticeText(customText || 'Saved on this device ✓');
    setSavedIndicatorVisible(true);
    if (savedTimerRef.current) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setSavedIndicatorVisible(false);
    }, customText ? 3600 : 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  // Hydrate browser-only localStorage & URL circuit state strictly after initial mount
  useEffect(() => {
    setIsClient(true);
    setDeviceRecord(loadDeviceBootcampRecord());
    setCareerAccess(loadCareerAccessRecord());
    const savedExp = loadExperienceLevel();
    setExperienceLevel(savedExp);
    if (savedExp === 'level3') setBootcampTrackFilter('advanced');
    else if (savedExp === 'level2') setBootcampTrackFilter('foundations');

    setPlacementChoice(loadPlacementChoice());
    setCompletedChapters(loadCompletedChapters());
    setLastActivity(loadLastActivity());
    setUxPrefs(loadUxPreferences());
    setProfilePrefs(loadProfilePreferences());
    setDailyActivityLog(loadDailyActivityLog());
    setStreakState(loadAndRecordDailyStreak());
    setWeeklyAutograderRuns(loadWeeklyAutograderRuns().usedCount);
    setThemeMode(loadThemeMode());

    const shared = parseShareableCircuitFromUrl(
      window.location.search,
      window.location.hash
    );
    if (shared) {
      setNumQubits(shared.numQubits);
      setInspectQubit(shared.inspectQubit);
      setGrid(shared.grid);
      setActiveBannerMessage('Shared circuit loaded from link.');
      setRestoredFromLastSession(false);
    } else {
      const savedCircuit = loadSavedCircuit();
      if (savedCircuit) {
        const decoded = decodeCircuitCompact(
          savedCircuit.encodedCircuit,
          savedCircuit.numQubits
        );
        if (decoded) {
          setNumQubits(savedCircuit.numQubits);
          setInspectQubit(
            Math.min(savedCircuit.inspectQubit, savedCircuit.numQubits - 1)
          );
          setGrid(decoded);
          setActiveBannerMessage(null);
          setRestoredFromLastSession(true);
        }
      }
    }

    hasHydratedRef.current = true;
  }, []);

  // Sync Theme Mode to localStorage & html.dark class
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
    saveThemeMode(themeMode);
  }, [themeMode]);

  const handleToggleTheme = useCallback(() => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Sync UX Preferences to localStorage & document motion attribute
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    saveUxPreferences(uxPrefs);
    document.documentElement.dataset.motion = uxPrefs.motionIntensity;
  }, [uxPrefs]);

  // Sync Profile Preferences (font scale + accent palette + identity)
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    saveProfilePreferences(profilePrefs);
    document.documentElement.dataset.fontScale = profilePrefs.fontScale;
    document.documentElement.dataset.accent = profilePrefs.accentPalette;
  }, [profilePrefs]);

  const handleUpdateUxPrefs = useCallback(
    (patch: Partial<UserUxPreferences>) => {
      setUxPrefs((prev) => ({ ...prev, ...patch }));
      triggerSavedNotice();
    },
    [triggerSavedNotice]
  );

  const handleUpdateProfilePrefs = useCallback(
    (patch: Partial<UserProfilePreferences>) => {
      setProfilePrefs((prev) => ({ ...prev, ...patch }));
      triggerSavedNotice();
    },
    [triggerSavedNotice]
  );

  const handleResetAllLocalData = useCallback(() => {
    resetAllLocalQSandboxData();
    const freshDevice = loadDeviceBootcampRecord();
    setDeviceRecord(freshDevice);
    setCompletedChapters([]);
    setLastActivity(null);
    setExperienceLevel(null);
    setPlacementChoice(null);
    setWeeklyAutograderRuns(0);
    setDailyActivityLog({});
    setStreakState(loadAndRecordDailyStreak());
    triggerSavedNotice('Progress cleared on this device');
  }, [triggerSavedNotice]);

  const recordActivity = useCallback(
    (
      patch: Partial<LastActivitySnapshot> & {
        lastPath: string;
        lastTitle: string;
      }
    ) => {
      setLastActivity((prev) => {
        const next: LastActivitySnapshot = {
          lastPath: patch.lastPath,
          lastLevel:
            patch.lastLevel !== undefined
              ? patch.lastLevel
              : prev?.lastLevel ?? experienceLevel,
          lastLessonId:
            patch.lastLessonId !== undefined
              ? patch.lastLessonId
              : prev?.lastLessonId ?? null,
          lastLabId:
            patch.lastLabId !== undefined
              ? patch.lastLabId
              : prev?.lastLabId ?? null,
          lastTitle: patch.lastTitle,
          updatedAt: new Date().toISOString(),
        };
        saveLastActivity(next);
        return next;
      });
    },
    [experienceLevel]
  );

  // Auto-save circuit edits locally after hydration (signed-in users only)
  const skipFirstSaveRef = useRef(true);
  useEffect(() => {
    if (!hasHydratedRef.current || !isAuthenticated) return;
    if (skipFirstSaveRef.current) {
      skipFirstSaveRef.current = false;
      return;
    }
    saveCircuitSnapshot({
      numQubits,
      inspectQubit,
      encodedCircuit: encodeCircuitCompact(grid, numQubits),
      updatedAt: new Date().toISOString(),
    });
  }, [grid, inspectQubit, isAuthenticated, numQubits]);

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

  // Dynamically sync SEO tags, canonical URL, and JSON-LD schema on client route change
  useEffect(() => {
    const currentNormalized = normalizeAppPath(window.location.pathname);
    if (
      activeRoute.id !== 'notFound' &&
      currentNormalized !== activeRoute.canonicalPath
    ) {
      const nextUrl = `${activeRoute.canonicalPath}${window.location.search || ''}`;
      window.history.replaceState({}, '', nextUrl);
    }

    applyClientSeo(activeRoute);
  }, [activeRoute]);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    saveDeviceBootcampRecord(deviceRecord);
  }, [deviceRecord]);

  const navigateTo = (targetPath: string, forceAllow = false) => {
    const normalized = normalizeAppPath(targetPath);
    const route = resolveRoute(normalized);
    const isPublicTarget = route.id === 'home' || route.id === 'studio';
    if (!forceAllow && !isPublicTarget && !isAuthenticated) {
      requestAuth(route.id === 'notFound' ? normalized : route.canonicalPath);
      return;
    }
    if (
      route.id !== 'notFound' &&
      normalizeAppPath(window.location.pathname) !== route.canonicalPath
    ) {
      window.history.pushState({}, '', route.canonicalPath);
    } else if (route.id === 'notFound') {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(route.id === 'notFound' ? normalized : route.canonicalPath);
    if (route.id !== 'studio') {
      setIsFocusMode(false);
    }

    if (route.id === 'basics') {
      recordActivity({
        lastPath: '/basics',
        lastLevel: 'level0',
        lastTitle: 'Level 0 · First Contact',
      });
    } else if (route.id === 'studio' && isAuthenticated) {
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

  const handleLoadPreset = (presetId: StudioPresetId) => {
    const effectivePresetId: StudioPresetId = isAuthenticated ? presetId : 'bell';
    const preset = buildPreset(effectivePresetId);
    setRestoredFromLastSession(false);
    setActiveTestModuleId(null);
    setTestFeedback(null);
    setNumQubits(preset.numQubits);
    setGrid(preset.grid);
    setInspectQubit(preset.inspectQubit);
    setActiveBannerMessage(
      isAuthenticated
        ? `Preset: ${preset.label}`
        : 'Free Demo Circuit: Bell State Entanglement'
    );
    if (isAuthenticated) {
      triggerSavedNotice();
    }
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
    const updatedRuns = incrementWeeklyAutograderRuns();
    setWeeklyAutograderRuns(updatedRuns.usedCount);
    setDailyActivityLog(recordDailyActivityEvent(1));

    const result = evaluateLabWithGentleGuidance(activeTestModule, grid, numQubits);
    setTestFeedback(result);

    if (result.passed) {
      setDailyActivityLog(recordDailyActivityEvent(2));
      setJustPassedLabKey((k) => k + 1);
      playUiSound('success', uxPrefs.soundEnabled);
      triggerSavedNotice('Saved on this device ✓ · +50 XP · 2% closer to your certificate');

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
            ? prev.advancedCredentialId ||
              generateAdvancedCredentialId(prev.deviceId)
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

  const handleOpenParsedCircuitInStudio = (
    nextGrid: CircuitGrid,
    nextNumQubits: number
  ) => {
    setRestoredFromLastSession(false);
    setActiveTestModuleId(null);
    setTestFeedback(null);
    setNumQubits(nextNumQubits);
    setGrid(nextGrid);
    setInspectQubit(0);
    setActiveBannerMessage('Loaded OpenQASM circuit into Studio');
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
    const isAdding = !completedChapters.includes(level);
    setCompletedChapters((prev) => {
      const next = prev.includes(level)
        ? prev.filter((item) => item !== level)
        : [...prev, level].sort((a, b) => a - b);
      saveCompletedChapters(next);
      return next;
    });
    if (isAdding) {
      setDailyActivityLog(recordDailyActivityEvent(2));
      setLastCompletedClause('+50 XP · 2% closer to your certificate');
      triggerSavedNotice('Saved on this device ✓ · +50 XP · 2% closer to your certificate');
    } else {
      triggerSavedNotice();
    }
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

  // Resume intended destination immediately after sign-in + email verification
  useEffect(() => {
    if (!isAuthenticated || !pendingPath) return;
    const dest = consumePendingPath();
    if (dest) {
      navigateTo(dest, true);
    }
  }, [isAuthenticated, pendingPath, consumePendingPath]);

  const isHomeRoute = activeRoute.id === 'home';
  const isStudioRoute = activeRoute.id === 'studio';
  const isPublicRoute = isHomeRoute || isStudioRoute;
  const activeTopicGuide =
    activeRoute.id in TOPIC_GUIDES
      ? TOPIC_GUIDES[activeRoute.id as keyof typeof TOPIC_GUIDES]
      : null;

  const handleOpenLevelSelectorGated = () => {
    if (!isAuthenticated) {
      requestAuth('/basics');
      return;
    }
    setIsLevelModalOpen(true);
  };

  if ((authPromptOpen && !isAuthenticated) || (!isPublicRoute && (!authReady || !isAuthenticated))) {
    return (
      <AuthGateScreen
        themeMode={themeMode}
        onToggleTheme={handleToggleTheme}
        onBackHome={() => {
          closeAuthPrompt();
          navigateTo('/', true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex flex-col font-body antialiased transition-colors duration-200">
      {/* Accessible Skip Links for keyboard and screen reader users */}
      <div className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:top-2 focus-within:left-2 focus-within:z-50 focus-within:flex focus-within:gap-2">
        <a
          href="#main-workspace"
          className="px-4 py-2.5 rounded-md bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel text-xs font-bold shadow-lg"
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
          completedChaptersCount={completedChapters.length}
          totalLabsCount={BOOTCAMP_MODULES.length}
          experienceLevel={experienceLevel}
          holderName={deviceRecord.holderName}
          avatarStyle={profilePrefs.avatarStyle}
          avatarId={profilePrefs.avatarId}
          themeMode={themeMode}
          onToggleTheme={handleToggleTheme}
          savedIndicatorVisible={savedIndicatorVisible}
          savedNoticeText={savedNoticeText}
          onNavigate={navigateTo}
          onOpenLevelSelector={handleOpenLevelSelectorGated}
        />
      )}

      <main
        id="main-workspace"
        tabIndex={-1}
        className="flex-1 outline-none"
      >
        {activeRoute.id === 'home' && (() => {
          const isReturningUser =
            isClient &&
            (experienceLevel !== null ||
              completedChapters.length > 0 ||
              deviceRecord.completedModules.length > 0 ||
              lastActivity !== null);
          const highestChapter =
            completedChapters.length > 0 ? Math.max(...completedChapters) : 0;
          const levelFromExp =
            experienceLevel === 'level3'
              ? 4
              : experienceLevel === 'level2'
              ? 2
              : experienceLevel === 'level1'
              ? 1
              : 0;
          const returningLevelNumber = Math.max(
            1,
            highestChapter,
            levelFromExp,
            deviceRecord.completedModules.length > 0 ? 3 : 0
          );
          const returningPath =
            lastActivity?.lastPath ||
            (deviceRecord.completedModules.length > 0
              ? '/labs'
              : completedChapters.length > 0
              ? '/learn'
              : '/learn');

          return (
            <HomePageView
              experienceLevel={experienceLevel}
              placementChoice={placementChoice}
              completedLabsCount={deviceRecord.completedModules.length}
              lastActivity={lastActivity}
              streakState={streakState}
              isReturningUser={isReturningUser}
              returningLevelNumber={returningLevelNumber}
              returningPath={returningPath}
              uxPrefs={uxPrefs}
              onUpdateUxPrefs={handleUpdateUxPrefs}
              onResumeActivity={handleResumeActivity}
              onNavigate={navigateTo}
              onSelectPlacement={handleSelectPlacement}
              onOpenLevelSelector={handleOpenLevelSelectorGated}
              onLaunchClassroomDemo={handleLaunchClassroomDemo}
              onLaunchPreset={handleLoadPreset}
            />
          );
        })()}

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
            themeMode={themeMode}
            onToggleTheme={handleToggleTheme}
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
            weeklyAutograderRuns={weeklyAutograderRuns}
            onChangeNumQubits={handleChangeNumQubits}
            onChangeGrid={(next) => {
              setGrid(next);
              setTestFeedback(null);
              if (isAuthenticated) {
                triggerSavedNotice();
              }
            }}
            onChangeInspectQubit={setInspectQubit}
            onLoadPreset={handleLoadPreset}
            isGuestDemo={!isAuthenticated}
            onRequireAuth={() => requestAuth('/studio')}
            onSaveCircuit={() => {
              if (!isAuthenticated) {
                requestAuth('/studio');
                return;
              }
              saveCircuitSnapshot({
                numQubits,
                inspectQubit,
                encodedCircuit: encodeCircuitCompact(grid, numQubits),
                updatedAt: new Date().toISOString(),
              });
              triggerSavedNotice('Circuit saved to browser ✓');
            }}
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
            weeklyAutograderRuns={weeklyAutograderRuns}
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
            deviceRecord={deviceRecord}
            streakState={streakState}
            lastCompletedClause={lastCompletedClause}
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

        {activeRoute.id === 'profile' && (
          <ProfilePageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
            deviceRecord={deviceRecord}
            completedChapters={completedChapters}
            experienceLevel={experienceLevel}
            streakState={streakState}
            weeklyAutograderRuns={weeklyAutograderRuns}
            dailyActivityLog={dailyActivityLog}
            themeMode={themeMode}
            uxPrefs={uxPrefs}
            profilePrefs={profilePrefs}
            onToggleTheme={handleToggleTheme}
            onUpdateHolderName={handleUpdateHolderName}
            onUpdateProfilePrefs={handleUpdateProfilePrefs}
            onUpdateUxPrefs={handleUpdateUxPrefs}
            onChangeExperienceLevel={(lvl) => {
              setExperienceLevel(lvl);
              saveExperienceLevel(lvl);
              triggerSavedNotice();
            }}
            onStartModuleTest={handleStartModuleTest}
            onOpenCertificate={() => setIsCertificateOpen(true)}
            onResetAllData={handleResetAllLocalData}
          />
        )}

        {activeTopicGuide && (
          <TopicGuidePageView
            guide={activeTopicGuide}
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
            onLaunchPreset={handleLoadPreset}
          />
        )}

        {activeRoute.id === 'tools' && (
          <ToolsHubPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
          />
        )}

        {activeRoute.id === 'quantum-password-checker' && (
          <QuantumPasswordCheckerView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
          />
        )}

        {activeRoute.id === 'openqasm-visualizer' && (
          <OpenQasmVisualizerView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
            onOpenCircuitInStudio={handleOpenParsedCircuitInStudio}
          />
        )}

        {activeRoute.id === 'accessibility' && (
          <AccessibilityPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
          />
        )}

        {activeRoute.id === 'notFound' && (
          <NotFoundPageView
            breadcrumbs={activeRoute.breadcrumbs}
            onNavigate={navigateTo}
          />
        )}
      </main>

      {!isStudioRoute && <Footer onNavigate={navigateTo} />}

      {isCertificateOpen && (
        <Suspense fallback={null}>
          <CertificateModal
            isOpen={isCertificateOpen}
            onClose={() => setIsCertificateOpen(false)}
            record={deviceRecord}
            onUpdateHolderName={handleUpdateHolderName}
          />
        </Suspense>
      )}

      {isLevelModalOpen && (
        <Suspense fallback={null}>
          <ExperienceLevelModal
            isOpen={isLevelModalOpen}
            currentLevel={experienceLevel}
            onSelectLevel={handleSelectExperienceLevel}
            onClose={() => setIsLevelModalOpen(false)}
          />
        </Suspense>
      )}

      {isClient && <Analytics />}
    </div>
  );
}

export default function App(props: AppProps = {}) {
  return (
    <AuthProvider>
      <AppContent {...props} />
    </AuthProvider>
  );
}
