export interface DeviceBootcampRecord {
  deviceId: string;
  holderName: string;
  completedModules: number[];
  revealedModules: number[];
  credentialId: string | null;
  credentialIssuedAt: string | null;
  advancedCredentialId: string | null;
  advancedIssuedAt: string | null;
}

export type ExperienceLevel = 'level0' | 'level1' | 'level2' | 'level3';

export type PlacementChoice = 'nothing' | 'bits' | 'gates';

export interface CareerAccessRecord {
  unlocked: boolean;
  name: string;
  email: string;
  interestedTrack: string;
  unlockedAt: string;
}

const STORAGE_KEY = 'qsandbox_device_credential_v1';
const LEGACY_COMPLETED_KEY = 'qsandbox_bootcamp_completed_v1';
const CAREER_ACCESS_KEY = 'qsandbox_career_unlock_v1';
const EXPERIENCE_LEVEL_KEY = 'qsandbox_experience_level_v1';
const PLACEMENT_CHOICE_KEY = 'qsandbox_placement_choice_v1';
const COMPLETED_CHAPTERS_KEY = 'qsandbox_completed_chapters_v1';

function generateHexToken(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function createDefaultUserName(): string {
  return `User_${generateHexToken(6)}`;
}

function createDeviceId(): string {
  return `DEV-${generateHexToken(4)}-${generateHexToken(4)}`;
}

export function generateCredentialId(deviceId: string): string {
  const shortDev = deviceId.replace(/[^A-Z0-9]/g, '').slice(-6);
  return `QSB-2026-${shortDev}-5LAB`;
}

export function generateAdvancedCredentialId(deviceId: string): string {
  const shortDev = deviceId.replace(/[^A-Z0-9]/g, '').slice(-6);
  return `QSB-2026-${shortDev}-10ADV`;
}

export const DEFAULT_UX_PREFERENCES: UserUxPreferences = {
  soundEnabled: false,
  motionIntensity: 'full',
  showMath: false,
  seenGlossaryTerms: [],
};

export function createDefaultDeviceBootcampRecord(): DeviceBootcampRecord {
  return {
    deviceId: 'DEV-QSANDBOX',
    holderName: 'User_QS7B42',
    completedModules: [],
    revealedModules: [],
    credentialId: null,
    credentialIssuedAt: null,
    advancedCredentialId: null,
    advancedIssuedAt: null,
  };
}

export function loadDeviceBootcampRecord(): DeviceBootcampRecord {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return createDefaultDeviceBootcampRecord();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DeviceBootcampRecord>;
      const deviceId = parsed.deviceId || createDeviceId();
      const completedModules = Array.isArray(parsed.completedModules)
        ? parsed.completedModules
        : [];
      const revealedModules = Array.isArray(parsed.revealedModules)
        ? parsed.revealedModules
        : [];
      const allFiveDone = [1, 2, 3, 4, 5].every((id) =>
        completedModules.includes(id)
      );
      const allTenDone = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((id) =>
        completedModules.includes(id)
      );
      const rawHolder = typeof parsed.holderName === 'string' ? parsed.holderName.trim() : '';
      const resolvedHolderName =
        rawHolder && rawHolder !== 'Quantum Explorer'
          ? rawHolder
          : createDefaultUserName();

      const loadedRecord: DeviceBootcampRecord = {
        deviceId,
        holderName: resolvedHolderName,
        completedModules,
        revealedModules,
        credentialId:
          parsed.credentialId || (allFiveDone ? generateCredentialId(deviceId) : null),
        credentialIssuedAt:
          parsed.credentialIssuedAt || (allFiveDone ? new Date().toISOString() : null),
        advancedCredentialId:
          parsed.advancedCredentialId ||
          (allTenDone ? generateAdvancedCredentialId(deviceId) : null),
        advancedIssuedAt:
          parsed.advancedIssuedAt || (allTenDone ? new Date().toISOString() : null),
      };
      if (resolvedHolderName !== rawHolder) {
        saveDeviceBootcampRecord(loadedRecord);
      }
      return loadedRecord;
    }

    localStorage.removeItem(LEGACY_COMPLETED_KEY);
  } catch {
    // Fallback cleanly if storage is unavailable
  }

  const fresh: DeviceBootcampRecord = {
    deviceId: createDeviceId(),
    holderName: createDefaultUserName(),
    completedModules: [],
    revealedModules: [],
    credentialId: null,
    credentialIssuedAt: null,
    advancedCredentialId: null,
    advancedIssuedAt: null,
  };
  saveDeviceBootcampRecord(fresh);
  return fresh;
}

export function saveDeviceBootcampRecord(record: DeviceBootcampRecord): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadCareerAccessRecord(): CareerAccessRecord | null {
  try {
    const raw = localStorage.getItem(CAREER_ACCESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CareerAccessRecord;
    if (parsed && parsed.unlocked && parsed.email) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveCareerAccessRecord(record: CareerAccessRecord): void {
  try {
    localStorage.setItem(CAREER_ACCESS_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage errors
  }
}

export function loadExperienceLevel(): ExperienceLevel | null {
  try {
    const raw = localStorage.getItem(EXPERIENCE_LEVEL_KEY);
    if (raw === 'level0' || raw === 'level1' || raw === 'level2' || raw === 'level3') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveExperienceLevel(level: ExperienceLevel): void {
  try {
    localStorage.setItem(EXPERIENCE_LEVEL_KEY, level);
  } catch {
    // Ignore storage errors
  }
}

export function loadPlacementChoice(): PlacementChoice | null {
  try {
    const raw = localStorage.getItem(PLACEMENT_CHOICE_KEY);
    if (raw === 'nothing' || raw === 'bits' || raw === 'gates') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function savePlacementChoice(choice: PlacementChoice): void {
  try {
    localStorage.setItem(PLACEMENT_CHOICE_KEY, choice);
  } catch {
    // Ignore storage errors
  }
}

export function loadCompletedChapters(): number[] {
  try {
    const raw = localStorage.getItem(COMPLETED_CHAPTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((n): n is number => typeof n === 'number');
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function saveCompletedChapters(chapters: number[]): void {
  try {
    localStorage.setItem(COMPLETED_CHAPTERS_KEY, JSON.stringify(chapters));
  } catch {
    // Ignore storage errors
  }
}

export interface LastActivitySnapshot {
  lastPath: string;
  lastLevel: ExperienceLevel | null;
  lastLessonId: number | null;
  lastLabId: number | null;
  lastTitle: string;
  updatedAt: string;
}

export interface SavedCircuitSnapshot {
  numQubits: number;
  inspectQubit: number;
  encodedCircuit: string;
  updatedAt: string;
}

export type MotionIntensity = 'full' | 'gentle' | 'off';

export interface UserUxPreferences {
  soundEnabled: boolean;
  motionIntensity: MotionIntensity;
  showMath: boolean;
  seenGlossaryTerms: string[];
}

const LAST_ACTIVITY_KEY = 'qsandbox_last_activity_v1';
const SAVED_CIRCUIT_KEY = 'qsandbox_saved_circuit_v1';
const UX_PREFERENCES_KEY = 'qsandbox_ux_preferences_v1';

export function loadLastActivity(): LastActivitySnapshot | null {
  try {
    const raw = localStorage.getItem(LAST_ACTIVITY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastActivitySnapshot>;
    if (parsed && typeof parsed.lastPath === 'string' && parsed.lastTitle) {
      return {
        lastPath: parsed.lastPath,
        lastLevel: parsed.lastLevel ?? null,
        lastLessonId: typeof parsed.lastLessonId === 'number' ? parsed.lastLessonId : null,
        lastLabId: typeof parsed.lastLabId === 'number' ? parsed.lastLabId : null,
        lastTitle: parsed.lastTitle,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveLastActivity(snapshot: LastActivitySnapshot): void {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedCircuit(): SavedCircuitSnapshot | null {
  try {
    const raw = localStorage.getItem(SAVED_CIRCUIT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCircuitSnapshot>;
    if (
      parsed &&
      typeof parsed.numQubits === 'number' &&
      typeof parsed.encodedCircuit === 'string'
    ) {
      return {
        numQubits: Math.max(2, Math.min(4, parsed.numQubits)),
        inspectQubit: typeof parsed.inspectQubit === 'number' ? parsed.inspectQubit : 0,
        encodedCircuit: parsed.encodedCircuit,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveCircuitSnapshot(snapshot: SavedCircuitSnapshot): void {
  try {
    localStorage.setItem(SAVED_CIRCUIT_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage errors
  }
}

export function loadUxPreferences(): UserUxPreferences {
  try {
    const raw = localStorage.getItem(UX_PREFERENCES_KEY);
    if (!raw) return { ...DEFAULT_UX_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<UserUxPreferences>;
    return {
      soundEnabled: Boolean(parsed.soundEnabled),
      motionIntensity:
        parsed.motionIntensity === 'gentle' || parsed.motionIntensity === 'off'
          ? parsed.motionIntensity
          : 'full',
      showMath: Boolean(parsed.showMath),
      seenGlossaryTerms: Array.isArray(parsed.seenGlossaryTerms)
        ? parsed.seenGlossaryTerms.filter((t): t is string => typeof t === 'string')
        : [],
    };
  } catch {
    return { ...DEFAULT_UX_PREFERENCES };
  }
}

export function saveUxPreferences(prefs: UserUxPreferences): void {
  try {
    localStorage.setItem(UX_PREFERENCES_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export interface StreakState {
  currentDays: number;
  freezesLeft: number;
  lastVisitDate: string;
}

const STREAK_STORAGE_KEY = 'qsandbox_streak_v1';
const AUTOGRADER_RUNS_KEY = 'qsandbox_autograder_runs_v1';
export const FREE_WEEKLY_AUTOGRADER_LIMIT = 3;

export function createDefaultStreakState(): StreakState {
  return {
    currentDays: 0,
    freezesLeft: 1,
    lastVisitDate: '',
  };
}

function formatLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadAndRecordDailyStreak(): StreakState {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return createDefaultStreakState();
  }
  const today = new Date();
  const todayKey = formatLocalIsoDate(today);
  const yesterday = new Date(today.getTime() - 86400000);
  const yesterdayKey = formatLocalIsoDate(yesterday);
  const twoDaysAgo = new Date(today.getTime() - 2 * 86400000);
  const twoDaysAgoKey = formatLocalIsoDate(twoDaysAgo);

  try {
    const raw = localStorage.getItem(STREAK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StreakState>;
      const prevDays = typeof parsed.currentDays === 'number' && parsed.currentDays > 0 ? parsed.currentDays : 1;
      const prevFreezes = typeof parsed.freezesLeft === 'number' && parsed.freezesLeft >= 0 ? parsed.freezesLeft : 1;
      const lastDate = typeof parsed.lastVisitDate === 'string' ? parsed.lastVisitDate : '';

      if (lastDate === todayKey) {
        return { currentDays: prevDays, freezesLeft: prevFreezes, lastVisitDate: todayKey };
      }

      let nextState: StreakState;
      if (lastDate === yesterdayKey) {
        nextState = {
          currentDays: prevDays + 1,
          freezesLeft: prevFreezes,
          lastVisitDate: todayKey,
        };
      } else if (lastDate === twoDaysAgoKey && prevFreezes > 0) {
        nextState = {
          currentDays: prevDays + 1,
          freezesLeft: prevFreezes - 1,
          lastVisitDate: todayKey,
        };
      } else {
        nextState = {
          currentDays: 1,
          freezesLeft: 1,
          lastVisitDate: todayKey,
        };
      }
      localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(nextState));
      return nextState;
    }
  } catch {
    // Ignore storage errors
  }

  const initial: StreakState = {
    currentDays: 1,
    freezesLeft: 1,
    lastVisitDate: todayKey,
  };
  try {
    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // Ignore storage errors
  }
  return initial;
}

export interface WeeklyAutograderState {
  weekKey: string;
  usedCount: number;
}

function getIsoWeekKey(date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function loadWeeklyAutograderRuns(): WeeklyAutograderState {
  const currentWeek = getIsoWeekKey();
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return { weekKey: currentWeek, usedCount: 0 };
  }
  try {
    const raw = localStorage.getItem(AUTOGRADER_RUNS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<WeeklyAutograderState>;
      if (parsed.weekKey === currentWeek && typeof parsed.usedCount === 'number') {
        return { weekKey: currentWeek, usedCount: Math.max(0, parsed.usedCount) };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return { weekKey: currentWeek, usedCount: 0 };
}

export function incrementWeeklyAutograderRuns(): WeeklyAutograderState {
  const current = loadWeeklyAutograderRuns();
  const next: WeeklyAutograderState = {
    weekKey: current.weekKey,
    usedCount: current.usedCount + 1,
  };
  try {
    localStorage.setItem(AUTOGRADER_RUNS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function calculateCertificateProgressPct(
  completedChaptersCount: number,
  completedLabsCount: number
): number {
  const chapterRatio = Math.min(1, Math.max(0, completedChaptersCount) / 9);
  const labRatio = Math.min(1, Math.max(0, completedLabsCount) / 5);
  return Math.min(100, Math.round(Math.max(chapterRatio, labRatio) * 100));
}

export function formatCertificateHolderName(rawName: string | null | undefined): string {
  const cleaned = (rawName || '').trim();
  if (!cleaned || cleaned === 'Quantum Explorer') {
    return 'Your name here';
  }
  return cleaned;
}

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'qsandbox_theme_v1';

export function loadThemeMode(): ThemeMode {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'light';
  }
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemeMode(mode: ThemeMode): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors
  }
}

export type ProfileRole = 'Student' | 'Educator' | 'Self-Learner' | 'Researcher';
export type AvatarStyle = 'navy' | 'cyan' | 'gold' | 'violet' | 'emerald';
export type ScienceAvatarId =
  | 'ufo'
  | 'beaker'
  | 'rocket'
  | 'atom'
  | 'planet'
  | 'dna'
  | 'telescope';
export type AccentPalette = 'ocean' | 'gold' | 'cobalt' | 'emerald';
export type FontScale = 'compact' | 'comfortable' | 'large';

export interface UserProfilePreferences {
  roleLabel: ProfileRole;
  gradeOrOrg: string;
  bio: string;
  avatarStyle: AvatarStyle;
  avatarId: ScienceAvatarId;
  accentPalette: AccentPalette;
  fontScale: FontScale;
  weeklyGoalLabs: number;
}

export const DEFAULT_PROFILE_PREFERENCES: UserProfilePreferences = {
  roleLabel: 'Student',
  gradeOrOrg: '',
  bio: '',
  avatarStyle: 'navy',
  avatarId: 'atom',
  accentPalette: 'ocean',
  fontScale: 'comfortable',
  weeklyGoalLabs: 3,
};

const VALID_SCIENCE_AVATAR_IDS: ScienceAvatarId[] = [
  'ufo',
  'beaker',
  'rocket',
  'atom',
  'planet',
  'dna',
  'telescope',
];

const PROFILE_PREFS_KEY = 'qsandbox_profile_prefs_v1';
const DAILY_ACTIVITY_KEY = 'qsandbox_daily_activity_v1';

export function loadProfilePreferences(): UserProfilePreferences {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return { ...DEFAULT_PROFILE_PREFERENCES };
  }
  try {
    const raw = localStorage.getItem(PROFILE_PREFS_KEY);
    if (!raw) return { ...DEFAULT_PROFILE_PREFERENCES };
    const parsed = JSON.parse(raw) as Partial<UserProfilePreferences>;
    return {
      roleLabel:
        parsed.roleLabel === 'Educator' ||
        parsed.roleLabel === 'Self-Learner' ||
        parsed.roleLabel === 'Researcher'
          ? parsed.roleLabel
          : 'Student',
      gradeOrOrg: typeof parsed.gradeOrOrg === 'string' ? parsed.gradeOrOrg.slice(0, 64) : '',
      bio: typeof parsed.bio === 'string' ? parsed.bio.slice(0, 180) : '',
      avatarStyle:
        parsed.avatarStyle === 'cyan' ||
        parsed.avatarStyle === 'gold' ||
        parsed.avatarStyle === 'violet' ||
        parsed.avatarStyle === 'emerald'
          ? parsed.avatarStyle
          : 'navy',
      avatarId:
        typeof parsed.avatarId === 'string' &&
        (VALID_SCIENCE_AVATAR_IDS as string[]).includes(parsed.avatarId)
          ? (parsed.avatarId as ScienceAvatarId)
          : 'atom',
      accentPalette:
        parsed.accentPalette === 'gold' ||
        parsed.accentPalette === 'cobalt' ||
        parsed.accentPalette === 'emerald'
          ? parsed.accentPalette
          : 'ocean',
      fontScale:
        parsed.fontScale === 'compact' || parsed.fontScale === 'large'
          ? parsed.fontScale
          : 'comfortable',
      weeklyGoalLabs:
        typeof parsed.weeklyGoalLabs === 'number' &&
        parsed.weeklyGoalLabs >= 1 &&
        parsed.weeklyGoalLabs <= 10
          ? Math.round(parsed.weeklyGoalLabs)
          : 3,
    };
  } catch {
    return { ...DEFAULT_PROFILE_PREFERENCES };
  }
}

export function saveProfilePreferences(prefs: UserProfilePreferences): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return;
  }
  try {
    localStorage.setItem(PROFILE_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function loadDailyActivityLog(): Record<string, number> {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return {};
  }
  try {
    const raw = localStorage.getItem(DAILY_ACTIVITY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && v > 0) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function recordDailyActivityEvent(amount = 1): Record<string, number> {
  const existing = loadDailyActivityLog();
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return existing;
  }
  const todayKey = formatLocalIsoDate(new Date());
  const next: Record<string, number> = {
    ...existing,
    [todayKey]: (existing[todayKey] || 0) + Math.max(1, amount),
  };
  // Keep recent 60 days so localStorage stays lean
  const sortedKeys = Object.keys(next).sort();
  if (sortedKeys.length > 60) {
    for (const oldKey of sortedKeys.slice(0, sortedKeys.length - 60)) {
      delete next[oldKey];
    }
  }
  try {
    localStorage.setItem(DAILY_ACTIVITY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function getInitialsFromName(rawName: string | null | undefined): string {
  const cleaned = (rawName || '').trim();
  if (!cleaned || cleaned === 'Quantum Explorer') return 'QE';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface StudioRunHistoryEntry {
  id: string;
  label: string;
  timestamp: string;
  numQubits: number;
  inspectQubit: number;
  gateCount: number;
  encodedCircuit: string;
  totalShots: number;
  lastCollapsedLabel: string;
  topOutcomes: { label: string; pct: number; count?: number }[];
  openQasm: string;
}

export interface StudioLayoutPrefs {
  sidebarCollapsed: boolean;
  splitRatio: number; // 0.38 to 0.72 (left workbench width share)
}

const STUDIO_RUN_HISTORY_KEY = 'qsandbox_studio_run_history_v1';
const STUDIO_LAYOUT_PREFS_KEY = 'qsandbox_studio_layout_v1';
const MAX_STUDIO_RUN_HISTORY = 20;

export function loadStudioRunHistory(): StudioRunHistoryEntry[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return [];
  }
  try {
    const raw = localStorage.getItem(STUDIO_RUN_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is StudioRunHistoryEntry =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.encodedCircuit === 'string' &&
          typeof item.numQubits === 'number' &&
          Array.isArray(item.topOutcomes)
      )
      .slice(0, MAX_STUDIO_RUN_HISTORY);
  } catch {
    return [];
  }
}

export function saveStudioRunHistory(entries: StudioRunHistoryEntry[]): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(
      STUDIO_RUN_HISTORY_KEY,
      JSON.stringify(entries.slice(0, MAX_STUDIO_RUN_HISTORY))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStudioLayoutPrefs(): StudioLayoutPrefs {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return { sidebarCollapsed: false, splitRatio: 0.56 };
  }
  try {
    const raw = localStorage.getItem(STUDIO_LAYOUT_PREFS_KEY);
    if (!raw) return { sidebarCollapsed: false, splitRatio: 0.56 };
    const parsed = JSON.parse(raw) as Partial<StudioLayoutPrefs>;
    const ratio =
      typeof parsed.splitRatio === 'number' && Number.isFinite(parsed.splitRatio)
        ? Math.max(0.38, Math.min(0.72, parsed.splitRatio))
        : 0.56;
    return {
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
      splitRatio: ratio,
    };
  } catch {
    return { sidebarCollapsed: false, splitRatio: 0.56 };
  }
}

export function saveStudioLayoutPrefs(prefs: StudioLayoutPrefs): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STUDIO_LAYOUT_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function resetAllLocalQSandboxData(): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    const keysToRemove = [
      STORAGE_KEY,
      LEGACY_COMPLETED_KEY,
      EXPERIENCE_LEVEL_KEY,
      PLACEMENT_CHOICE_KEY,
      COMPLETED_CHAPTERS_KEY,
      LAST_ACTIVITY_KEY,
      SAVED_CIRCUIT_KEY,
      STREAK_STORAGE_KEY,
      AUTOGRADER_RUNS_KEY,
      DAILY_ACTIVITY_KEY,
      STUDIO_RUN_HISTORY_KEY,
      STUDIO_LAYOUT_PREFS_KEY,
    ];
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}
