import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  LogOut,
  Mail,
  Moon,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Target,
  Type,
  User,
  Verified,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAuth } from './AuthGate';
import { BreadcrumbItem } from '../lib/routes';
import { COURSE_LEVELS } from '../lib/courseCurriculum';
import { BOOTCAMP_MODULES, BootcampModule } from '../lib/quantumEngine';
import {
  AccentPalette,
  AvatarStyle,
  DeviceBootcampRecord,
  ExperienceLevel,
  FontScale,
  MotionIntensity,
  ProfileRole,
  ScienceAvatarId,
  StreakState,
  ThemeMode,
  UserProfilePreferences,
  UserUxPreferences,
  calculateCertificateProgressPct,
  createDefaultUserName,
  formatCertificateHolderName,
} from '../lib/deviceCredential';
import { Breadcrumbs } from './Breadcrumbs';
import { SCIENCE_AVATARS, ScienceAvatar } from './ScienceAvatar';

interface ProfilePageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  deviceRecord: DeviceBootcampRecord;
  completedChapters: number[];
  experienceLevel: ExperienceLevel | null;
  streakState: StreakState;
  weeklyAutograderRuns: number;
  dailyActivityLog: Record<string, number>;
  themeMode: ThemeMode;
  uxPrefs: UserUxPreferences;
  profilePrefs: UserProfilePreferences;
  onToggleTheme: () => void;
  onUpdateHolderName: (name: string) => void;
  onUpdateProfilePrefs: (patch: Partial<UserProfilePreferences>) => void;
  onUpdateUxPrefs: (patch: Partial<UserUxPreferences>) => void;
  onChangeExperienceLevel: (level: ExperienceLevel) => void;
  onStartModuleTest: (mod: BootcampModule) => void;
  onOpenCertificate: () => void;
  onResetAllData: () => void;
}

type ProfileTab = 'stats' | 'edit' | 'personalize';

const AVATAR_STYLE_OPTIONS: {
  id: AvatarStyle;
  label: string;
  bgClass: string;
  ringClass: string;
}[] = [
  {
    id: 'navy',
    label: 'Mint & Sky',
    bgClass: 'bg-pastel-mint text-on-pastel',
    ringClass: 'ring-pastel-sky',
  },
  {
    id: 'cyan',
    label: 'Sky Blue',
    bgClass: 'bg-pastel-sky text-on-pastel',
    ringClass: 'ring-pastel-mint',
  },
  {
    id: 'gold',
    label: 'Warm Butter',
    bgClass: 'bg-pastel-butter text-on-pastel',
    ringClass: 'ring-pastel-peach',
  },
  {
    id: 'violet',
    label: 'Soft Lilac',
    bgClass: 'bg-pastel-lilac text-on-pastel',
    ringClass: 'ring-pastel-sky',
  },
  {
    id: 'emerald',
    label: 'Soft Peach',
    bgClass: 'bg-pastel-peach text-on-pastel',
    ringClass: 'ring-pastel-butter',
  },
];

const ACCENT_PALETTES: {
  id: AccentPalette;
  label: string;
  swatchHex: string;
  desc: string;
}[] = [
  { id: 'ocean', label: 'Ocean Mint', swatchHex: '#A8DADC', desc: 'Calm scientific default' },
  { id: 'gold', label: 'Solar Butter', swatchHex: '#FFE7A8', desc: 'Warm academic highlight' },
  { id: 'cobalt', label: 'Sky Blue', swatchHex: '#CDEBFF', desc: 'Crisp high-focus pastel' },
  { id: 'emerald', label: 'Lilac Prism', swatchHex: '#DCCBFF', desc: 'Gentle violet highlight' },
];

const FONT_SCALE_OPTIONS: { id: FontScale; label: string; sample: string }[] = [
  { id: 'compact', label: 'Compact', sample: 'Dense workspace layout' },
  { id: 'comfortable', label: 'Comfortable', sample: 'Balanced default size' },
  { id: 'large', label: 'Large', sample: 'Extra reading comfort' },
];

const ROLE_OPTIONS: ProfileRole[] = ['Student', 'Educator', 'Self-Learner', 'Researcher'];

const EXPERIENCE_OPTIONS: { id: ExperienceLevel; label: string; desc: string }[] = [
  { id: 'level0', label: 'Level 0 · New to Quantum', desc: 'Everyday visual analogies' },
  { id: 'level1', label: 'Level 1 · Basic Bits', desc: 'Guided lessons & video notes' },
  { id: 'level2', label: 'Level 2 · Gate Explorer', desc: 'Circuit Studio & Foundations' },
  { id: 'level3', label: 'Level 3 · Advanced', desc: 'Oracles & error syndromes' },
];

const SAVED_SNAPSHOTS = [
  { title: 'Bell State Pair', meta: '2 Qubits · H → CNOT', modId: 3 },
  { title: 'Hadamard Coin Toss', meta: '1 Qubit · H', modId: 2 },
  { title: 'Phase Flip Check', meta: '1 Qubit · H → Z → H', modId: 6 },
];

function formatShortDateLabel(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[(m - 1 + 12) % 12]} ${d}`;
}

function getLocalIsoOffset(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const ProfilePageView: React.FC<ProfilePageViewProps> = ({
  breadcrumbs,
  onNavigate,
  deviceRecord,
  completedChapters,
  experienceLevel,
  streakState,
  weeklyAutograderRuns,
  dailyActivityLog,
  themeMode,
  uxPrefs,
  profilePrefs,
  onToggleTheme,
  onUpdateHolderName,
  onUpdateProfilePrefs,
  onUpdateUxPrefs,
  onChangeExperienceLevel,
  onStartModuleTest,
  onOpenCertificate,
  onResetAllData,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('stats');
  const [inlineEditOpen, setInlineEditOpen] = useState<boolean>(false);
  const [inlineAvatarOpen, setInlineAvatarOpen] = useState<boolean>(false);

  const [draftName, setDraftName] = useState<string>(deviceRecord.holderName);
  const [draftRole, setDraftRole] = useState<ProfileRole>(profilePrefs.roleLabel);
  const [draftOrg, setDraftOrg] = useState<string>(profilePrefs.gradeOrOrg);
  const [draftBio, setDraftBio] = useState<string>(profilePrefs.bio);
  const [draftAvatarStyle, setDraftAvatarStyle] = useState<AvatarStyle>(profilePrefs.avatarStyle);
  const [draftAvatarId, setDraftAvatarId] = useState<ScienceAvatarId>(profilePrefs.avatarId);
  const [draftWeeklyGoal, setDraftWeeklyGoal] = useState<number>(profilePrefs.weeklyGoalLabs);
  const [profileSavedBanner, setProfileSavedBanner] = useState<boolean>(false);

  useEffect(() => {
    setDraftName(deviceRecord.holderName);
  }, [deviceRecord.holderName]);

  useEffect(() => {
    setDraftRole(profilePrefs.roleLabel);
    setDraftOrg(profilePrefs.gradeOrOrg);
    setDraftBio(profilePrefs.bio);
    setDraftAvatarStyle(profilePrefs.avatarStyle);
    setDraftAvatarId(profilePrefs.avatarId);
    setDraftWeeklyGoal(profilePrefs.weeklyGoalLabs);
  }, [
    profilePrefs.roleLabel,
    profilePrefs.gradeOrOrg,
    profilePrefs.bio,
    profilePrefs.avatarStyle,
    profilePrefs.avatarId,
    profilePrefs.weeklyGoalLabs,
  ]);

  const [hoveredRadarIdx, setHoveredRadarIdx] = useState<number | null>(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const { user: authUser, signOut } = useAuth();
  const [confirmResetStep, setConfirmResetStep] = useState<boolean>(false);

  const completedLabsCount = deviceRecord.completedModules.length;
  const completedChaptersCount = completedChapters.length;
  const totalChaptersCount = COURSE_LEVELS.length;
  const totalLabsCount = BOOTCAMP_MODULES.length;
  const certPct = calculateCertificateProgressPct(completedChaptersCount, completedLabsCount);

  const totalXp = useMemo(() => {
    const chapterXp = COURSE_LEVELS.filter((lvl) => completedChapters.includes(lvl.id)).reduce(
      (sum, lvl) => sum + lvl.xpReward,
      0
    );
    const labXp = completedLabsCount * 50;
    return chapterXp + labXp;
  }, [completedChapters, completedLabsCount]);

  const combinedMasteryPct = useMemo(() => {
    const totalItems = totalLabsCount + totalChaptersCount;
    const doneItems = completedLabsCount + completedChaptersCount;
    return totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;
  }, [completedChaptersCount, completedLabsCount, totalChaptersCount, totalLabsCount]);

  const foundationsCount = useMemo(
    () => [1, 2, 3, 4, 5].filter((id) => deviceRecord.completedModules.includes(id)).length,
    [deviceRecord.completedModules]
  );

  // 5-Domain Radar Metrics
  const radarDomains = useMemo(() => {
    const hasLab = (id: number) => deviceRecord.completedModules.includes(id);
    const hasCh = (id: number) => completedChapters.includes(id);

    const groups = [
      {
        label: 'Superposition',
        done: [hasCh(1), hasCh(2), hasLab(1)].filter(Boolean).length,
        total: 3,
      },
      {
        label: 'Gates & Phase',
        done: [hasCh(3), hasCh(4), hasCh(5), hasLab(2), hasLab(6)].filter(Boolean).length,
        total: 5,
      },
      {
        label: 'Entanglement',
        done: [hasLab(3), hasLab(5), hasLab(10)].filter(Boolean).length,
        total: 3,
      },
      {
        label: 'Protocols',
        done: [hasLab(4), hasLab(7)].filter(Boolean).length,
        total: 2,
      },
      {
        label: 'Architecture',
        done: [hasCh(6), hasCh(7), hasCh(8), hasLab(8), hasLab(9)].filter(Boolean).length,
        total: 5,
      },
    ];

    return groups.map((g) => ({
      ...g,
      pct: Math.round((g.done / g.total) * 100),
    }));
  }, [completedChapters, deviceRecord.completedModules]);

  // 14-Day Activity Data
  const activitySeries = useMemo(() => {
    const days: { iso: string; label: string; count: number; isToday: boolean }[] = [];
    for (let i = 13; i >= 0; i--) {
      const iso = getLocalIsoOffset(i);
      days.push({
        iso,
        label: formatShortDateLabel(iso),
        count: dailyActivityLog[iso] || (i === 0 && streakState.currentDays > 0 ? 1 : 0),
        isToday: i === 0,
      });
    }
    return days;
  }, [dailyActivityLog, streakState.currentDays]);

  const total14DayActions = useMemo(
    () => activitySeries.reduce((acc, d) => acc + d.count, 0),
    [activitySeries]
  );

  const maxDailyCount = useMemo(
    () => Math.max(4, profilePrefs.weeklyGoalLabs, ...activitySeries.map((d) => d.count)),
    [activitySeries, profilePrefs.weeklyGoalLabs]
  );

  const displayName =
    deviceRecord.holderName && deviceRecord.holderName !== 'Quantum Explorer'
      ? deviceRecord.holderName
      : 'User_QS7B42';

  const avatarCfg =
    AVATAR_STYLE_OPTIONS.find((a) => a.id === profilePrefs.avatarStyle) || AVATAR_STYLE_OPTIONS[0];
  const activeScienceAvatar =
    SCIENCE_AVATARS.find((a) => a.id === profilePrefs.avatarId) || SCIENCE_AVATARS[3];

  const handleSelectAvatarId = (id: ScienceAvatarId) => {
    setDraftAvatarId(id);
    onUpdateProfilePrefs({ avatarId: id });
  };

  const handleSelectAvatarStyle = (style: AvatarStyle) => {
    setDraftAvatarStyle(style);
    onUpdateProfilePrefs({ avatarStyle: style });
  };

  const handleSaveInlineName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || deviceRecord.holderName || createDefaultUserName();
    onUpdateHolderName(cleaned);
    setInlineEditOpen(false);
    setProfileSavedBanner(true);
    window.setTimeout(() => setProfileSavedBanner(false), 2400);
  };

  const handleSaveProfileForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim() || deviceRecord.holderName || createDefaultUserName();
    onUpdateHolderName(cleanedName);
    onUpdateProfilePrefs({
      roleLabel: draftRole,
      gradeOrOrg: draftOrg.trim().slice(0, 64),
      bio: draftBio.trim().slice(0, 180),
      avatarStyle: draftAvatarStyle,
      avatarId: draftAvatarId,
      weeklyGoalLabs: draftWeeklyGoal,
    });
    setProfileSavedBanner(true);
    window.setTimeout(() => setProfileSavedBanner(false), 2600);
  };

  const handleDownloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      holderName: displayName,
      deviceId: deviceRecord.deviceId,
      role: profilePrefs.roleLabel,
      organization: profilePrefs.gradeOrOrg,
      avatarId: profilePrefs.avatarId,
      completedLabs: deviceRecord.completedModules,
      completedChapters,
      totalXp,
      streakDays: streakState.currentDays,
      credentialId: deviceRecord.credentialId,
      advancedCredentialId: deviceRecord.advancedCredentialId,
      preferences: {
        themeMode,
        ...profilePrefs,
        ...uxPrefs,
      },
    };
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `QSandbox-Profile-${deviceRecord.deviceId}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // ignore download errors
    }
  };

  const nextPendingLab = useMemo(
    () => BOOTCAMP_MODULES.find((m) => !deviceRecord.completedModules.includes(m.id)) || BOOTCAMP_MODULES[0],
    [deviceRecord.completedModules]
  );

  // SVG Donut math
  const outerR = 64;
  const innerR = 46;
  const outerC = 2 * Math.PI * outerR;
  const innerC = 2 * Math.PI * innerR;
  const outerOffset = outerC * (1 - completedLabsCount / totalLabsCount);
  const innerOffset = innerC * (1 - completedChaptersCount / totalChaptersCount);

  // SVG Radar Polygon geometry
  const radarCenter = 120;
  const radarMaxR = 78;
  const radarPoints = radarDomains.map((d, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / radarDomains.length;
    const ratio = Math.max(0.1, d.pct / 100);
    return {
      x: radarCenter + Math.cos(angle) * radarMaxR * ratio,
      y: radarCenter + Math.sin(angle) * radarMaxR * ratio,
      labelX: radarCenter + Math.cos(angle) * (radarMaxR + 22),
      labelY: radarCenter + Math.sin(angle) * (radarMaxR + 18),
      axisX: radarCenter + Math.cos(angle) * radarMaxR,
      axisY: radarCenter + Math.sin(angle) * radarMaxR,
      domain: d,
    };
  });
  const radarPolygonString = radarPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* =====================================================================
          1. LEARNER IDENTITY & DEVICE RECORD HEADER
          ===================================================================== */}
      <section
        aria-labelledby="profile-heading"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 space-y-6">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex items-start sm:items-center gap-5">
              <button
                type="button"
                onClick={() => setInlineAvatarOpen((v) => !v)}
                aria-label={`Change science avatar (${activeScienceAvatar.label})`}
                title={`${activeScienceAvatar.label} · Click to change avatar`}
                className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 ring-2 cursor-pointer transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-offset-2 focus-visible:ring-pastel-sky ${avatarCfg.bgClass} ${avatarCfg.ringClass}`}
              >
                <ScienceAvatar avatarId={profilePrefs.avatarId} className="w-11 h-11" />
              </button>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-mono-sm font-bold uppercase tracking-wider text-light-tertiary dark:text-pastel-peach">
                    DEVICE RECORD
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-pastel-sky">
                    · ID: {deviceRecord.deviceId}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    · {profilePrefs.roleLabel}
                    {profilePrefs.gradeOrOrg ? ` · ${profilePrefs.gradeOrOrg}` : ''}
                  </span>
                </div>
                <h1
                  id="profile-heading"
                  className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface truncate"
                >
                  {displayName}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance max-w-xl">
                  {profilePrefs.bio ||
                    'Progress, circuit snapshots, and website preferences are saved automatically in your browser.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setInlineEditOpen((v) => !v);
                  setInlineAvatarOpen(false);
                }}
                className="min-h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:border-pastel-sky transition-colors cursor-pointer whitespace-nowrap"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Name &amp; Info</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInlineAvatarOpen((v) => !v);
                  setInlineEditOpen(false);
                }}
                aria-expanded={inlineAvatarOpen}
                className={`min-h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                  inlineAvatarOpen
                    ? 'border-pastel-butter bg-pastel-butter/20 text-light-on-surface dark:text-dark-on-surface'
                    : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-butter'
                }`}
              >
                <ScienceAvatar avatarId={profilePrefs.avatarId} className="w-4 h-4" />
                <span>Choose Avatar</span>
              </button>
              <button
                type="button"
                onClick={onOpenCertificate}
                className="min-h-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Award className="w-4 h-4" />
                <span>Device Credentials</span>
              </button>
            </div>
          </div>

          {/* Inline Quick Name Editor */}
          {inlineEditOpen && (
            <form
              onSubmit={handleSaveInlineName}
              className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-xl animate-panel-enter"
            >
              <label htmlFor="holder-name-input" className="sr-only">
                Certificate Holder Name
              </label>
              <input
                id="holder-name-input"
                type="text"
                maxLength={48}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Enter your display name"
                className="flex-1 min-h-10 px-4 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:border-pastel-mint focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-10 px-5 py-2 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer"
              >
                Save Name
              </button>
            </form>
          )}

          {/* Inline Science Avatar & Backdrop Picker */}
          {inlineAvatarOpen && (
            <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-4 animate-panel-enter">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-butter">
                    Science Avatar Collection (7)
                  </span>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Pick a science emblem and badge backdrop — updates instantly across QSandbox.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
                    Backdrop:
                  </span>
                  {AVATAR_STYLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectAvatarStyle(opt.id)}
                      title={opt.label}
                      aria-label={`Select ${opt.label} backdrop`}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${opt.bgClass} ${
                        profilePrefs.avatarStyle === opt.id
                          ? 'ring-2 ring-offset-2 ring-light-primary dark:ring-pastel-mint dark:ring-offset-dark-surface scale-110'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {SCIENCE_AVATARS.map((av) => {
                  const selected = profilePrefs.avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => handleSelectAvatarId(av.id)}
                      aria-pressed={selected}
                      className={`p-3 rounded-xl border text-center flex flex-col items-center gap-2 cursor-pointer transition-all ${
                        selected
                          ? 'border-light-primary dark:border-pastel-mint bg-pastel-mint/15 ring-1 ring-pastel-mint'
                          : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-pastel-sky'
                      }`}
                    >
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center ${avatarCfg.bgClass}`}
                      >
                        <ScienceAvatar avatarId={av.id} className="w-8 h-8" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface leading-tight">
                          {av.label}
                        </div>
                        <div className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight mt-0.5">
                          {av.tagline}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Segmented Hairline Profile Sub-Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-wrap items-center gap-6" role="tablist">
              {(
                [
                  { id: 'stats', label: 'Overview & Charts', icon: BarChart3 },
                  { id: 'edit', label: 'Edit Profile', icon: User },
                  { id: 'personalize', label: 'Personalize Website', icon: Sliders },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 py-2 border-b-2 font-label text-label-md cursor-pointer transition-colors whitespace-nowrap ${
                      active
                        ? 'border-light-primary dark:border-pastel-mint text-light-on-surface dark:text-dark-on-surface'
                        : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {profileSavedBanner && (
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>Saved locally</span>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. OPEN EDITORIAL STATS STRIP (4 Hairline-Divided Metrics)
          ===================================================================== */}
      <section
        aria-label="Learning Statistics"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant dark:divide-dark-outline-variant">
            <div className="py-6 pr-6 space-y-1">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-butter">
                Daily Streak
              </span>
              <div className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {String(streakState.currentDays).padStart(2, '0')} Days
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {weeklyAutograderRuns} verifier runs this week
              </p>
            </div>

            <div className="py-6 sm:px-6 space-y-1">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-sky">
                Lessons Completed
              </span>
              <div className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {completedChaptersCount} / {totalChaptersCount}
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Video Masterclass
              </p>
            </div>

            <div className="py-6 sm:px-6 space-y-1">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-mint">
                Labs Verified
              </span>
              <div className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {completedLabsCount} / {totalLabsCount}
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                10-Lab Bootcamp
              </p>
            </div>

            <div className="py-6 sm:pl-6 space-y-1">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-lilac">
                Overall Mastery
              </span>
              <div className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {combinedMasteryPct}%
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {totalXp.toLocaleString()} XP · Cert {certPct}%
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. TAB 1: STITCH ASYMMETRIC WORKSPACE + VISUAL CHARTS & GRAPHS
          ===================================================================== */}
      {activeTab === 'stats' && (
        <>
          <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              {/* Left 5 Cols: Experience Level & Saved Circuits */}
              <div className="lg:col-span-5 space-y-8">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Experience Level
                    </h2>
                    <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                      {(experienceLevel || 'level2').replace('level', 'Level ')}
                    </span>
                  </div>

                  <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                    {EXPERIENCE_OPTIONS.map((opt) => {
                      const active = (experienceLevel || 'level2') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeExperienceLevel(opt.id)}
                          className={`w-full text-left py-3 px-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            active
                              ? 'bg-light-surface-container-low dark:bg-dark-surface-container'
                              : 'hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/50'
                          }`}
                        >
                          <div>
                            <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                              {opt.label}
                            </div>
                            <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {opt.desc}
                            </div>
                          </div>
                          <span
                            className={`font-mono text-mono-sm ${
                              active
                                ? 'text-light-primary dark:text-pastel-mint'
                                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            }`}
                          >
                            {active ? '✓' : '○'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Saved Circuit Snapshots */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Saved Circuit Snapshots
                    </h2>
                    <a
                      href="/studio"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('/studio');
                      }}
                      className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky hover:underline"
                    >
                      New Circuit →
                    </a>
                  </div>

                  <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                    {SAVED_SNAPSHOTS.map((snap) => (
                      <div
                        key={snap.title}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                            {snap.title}
                          </div>
                          <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {snap.meta}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const mod =
                              BOOTCAMP_MODULES.find((m) => m.id === snap.modId) ||
                              BOOTCAMP_MODULES[0];
                            onStartModuleTest(mod);
                          }}
                          className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint hover:underline cursor-pointer"
                        >
                          Open →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 7 Cols: Device Credentials & Certificate Preview */}
              <div
                id="credentials-section"
                className="lg:col-span-7 lg:border-l lg:border-light-outline-variant lg:dark:border-dark-outline-variant lg:pl-8 space-y-6"
              >
                <div className="space-y-1">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-peach">
                    Verified in Browser
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Device Credentials
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Complete verified labs and video lessons to unlock printable browser-signed
                    credentials under your name.
                  </p>
                </div>

                {/* Credential Tracks (Hairline-divided) */}
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="py-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-pastel-mint text-on-pastel flex items-center justify-center">
                          <Verified className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                            Foundations Quantum Credential
                          </div>
                          <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Requires Labs 1–5 + Core Lessons
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-mono-sm font-bold text-light-tertiary dark:text-pastel-butter tabular-nums">
                        {foundationsCount} / 5 Labs
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-pastel-mint transition-all duration-300"
                        style={{ width: `${(foundationsCount / 5) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="py-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-pastel-lilac text-on-pastel flex items-center justify-center">
                          <Award className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                            Advanced Engineering Credential
                          </div>
                          <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Requires All 10 Labs + Full Path
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {completedLabsCount} / {totalLabsCount} Labs
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-pastel-lilac transition-all duration-300"
                        style={{ width: `${(completedLabsCount / totalLabsCount) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Credential Preview Strip */}
                <div className="border-l-4 border-pastel-mint pl-5 py-2 space-y-2">
                  <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-mint">
                    Certificate Preview
                  </span>
                  <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Issued to: {displayName}
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Device ID {deviceRecord.deviceId} · Verified locally in browser · Continue in the
                    10-Lab Bootcamp to unlock your printable credential.
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onStartModuleTest(nextPendingLab)}
                      className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary dark:text-pastel-mint hover:underline cursor-pointer"
                    >
                      <span>Continue Lab {String(nextPendingLab.id).padStart(2, '0')} →</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenCertificate}
                      className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary dark:text-pastel-sky hover:underline cursor-pointer"
                    >
                      <span>Open Full Certificate →</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* VISUAL PROGRESS CHARTS & GRAPHS BAND */}
          <section className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40 py-10">
            <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl space-y-10">
              {/* Row 1: Mastery Donut + 5-Axis Radar Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
                {/* Chart 1: Dual-Ring Mastery Donut */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        Curriculum Mastery
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Labs (outer) &amp; guided chapters (inner)
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-mono-sm font-bold text-light-secondary dark:text-pastel-mint">
                      {combinedMasteryPct}%
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                    <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                      <svg
                        viewBox="0 0 160 160"
                        className="w-full h-full -rotate-90"
                        role="img"
                        aria-label={`Curriculum mastery ${combinedMasteryPct}%`}
                      >
                        <circle
                          cx="80"
                          cy="80"
                          r={outerR}
                          fill="none"
                          strokeWidth="12"
                          className="stroke-light-outline-variant dark:stroke-dark-surface-container-high"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r={outerR}
                          fill="none"
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeDasharray={outerC}
                          strokeDashoffset={outerOffset}
                          className="stroke-pastel-mint transition-all duration-500"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r={innerR}
                          fill="none"
                          strokeWidth="10"
                          className="stroke-light-outline-variant dark:stroke-dark-surface-container-high"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r={innerR}
                          fill="none"
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={innerC}
                          strokeDashoffset={innerOffset}
                          className="stroke-pastel-butter transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="font-mono tabular-nums text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
                          {combinedMasteryPct}%
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Mastery
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                            <span className="w-2.5 h-2.5 rounded-full bg-pastel-mint" />
                            Bootcamp Labs
                          </span>
                          <span className="font-mono tabular-nums">
                            {completedLabsCount}/{totalLabsCount}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pl-4">
                          5/5 Core · 10/10 Honors
                        </p>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                            <span className="w-2.5 h-2.5 rounded-full bg-pastel-butter" />
                            Video Chapters
                          </span>
                          <span className="font-mono tabular-nums">
                            {completedChaptersCount}/{totalChaptersCount}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pl-4">
                          Video lessons &amp; ruled notes
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chart 2: 5-Axis Quantum Skill Radar Graph */}
                <div className="lg:col-span-7 lg:border-l lg:border-light-outline-variant lg:dark:border-dark-outline-variant lg:pl-8 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        Quantum Skill Profile
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Live balance across quantum pillars
                      </p>
                    </div>
                    {hoveredRadarIdx !== null && (
                      <span className="font-mono tabular-nums text-mono-sm text-light-secondary dark:text-pastel-butter">
                        {radarDomains[hoveredRadarIdx].label}: {radarDomains[hoveredRadarIdx].done}/
                        {radarDomains[hoveredRadarIdx].total} ({radarDomains[hoveredRadarIdx].pct}%)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-6 flex items-center justify-center">
                      <svg
                        viewBox="0 0 240 240"
                        className="w-full max-w-[240px] overflow-visible"
                        role="img"
                        aria-label="Quantum skill radar chart"
                      >
                        {[0.25, 0.5, 0.75, 1].map((scale) => {
                          const ringPts = radarDomains
                            .map((_, idx) => {
                              const angle =
                                -Math.PI / 2 + (idx * 2 * Math.PI) / radarDomains.length;
                              return `${(radarCenter + Math.cos(angle) * radarMaxR * scale).toFixed(1)},${(
                                radarCenter +
                                Math.sin(angle) * radarMaxR * scale
                              ).toFixed(1)}`;
                            })
                            .join(' ');
                          return (
                            <polygon
                              key={scale}
                              points={ringPts}
                              fill="none"
                              strokeWidth="1"
                              strokeDasharray={scale < 1 ? '3 3' : undefined}
                              className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                            />
                          );
                        })}

                        {radarPoints.map((pt, i) => (
                          <line
                            key={`axis-${i}`}
                            x1={radarCenter}
                            y1={radarCenter}
                            x2={pt.axisX}
                            y2={pt.axisY}
                            strokeWidth="1"
                            className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                          />
                        ))}

                        <polygon
                          points={radarPolygonString}
                          strokeWidth="2"
                          className="fill-pastel-sky/30 stroke-pastel-mint transition-all duration-500"
                        />

                        {radarPoints.map((pt, i) => (
                          <g
                            key={`node-${pt.domain.label}`}
                            onMouseEnter={() => setHoveredRadarIdx(i)}
                            onMouseLeave={() => setHoveredRadarIdx(null)}
                            className="cursor-pointer"
                          >
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={hoveredRadarIdx === i ? 6 : 4.5}
                              className="fill-pastel-butter stroke-light-surface dark:stroke-dark-surface stroke-2 transition-all"
                            />
                            <text
                              x={pt.labelX}
                              y={pt.labelY}
                              textAnchor="middle"
                              dominantBaseline="middle"
                              className="text-[10px] font-label font-semibold fill-light-on-surface dark:fill-dark-on-surface"
                            >
                              {pt.domain.label}
                            </text>
                          </g>
                        ))}
                      </svg>
                    </div>

                    <div className="md:col-span-6 space-y-3">
                      {radarDomains.map((d, idx) => (
                        <div
                          key={d.label}
                          onMouseEnter={() => setHoveredRadarIdx(idx)}
                          onMouseLeave={() => setHoveredRadarIdx(null)}
                          className="space-y-1 cursor-default"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                              {d.label}
                            </span>
                            <span className="font-mono tabular-nums text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {d.done}/{d.total} · {d.pct}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                            <div
                              className="h-full rounded-full bg-pastel-sky transition-all duration-500"
                              style={{ width: `${Math.max(d.pct > 0 ? 6 : 0, d.pct)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: 14-Day Learning Activity Bar Chart */}
              <div className="pt-8 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-light-secondary dark:text-pastel-mint" />
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        14-Day Learning Activity
                      </h3>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      Chapters completed, verifier runs, and circuit practice over two weeks
                    </p>
                  </div>

                  <div className="flex items-center gap-4 font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span>
                      14-day total:{' '}
                      <strong className="text-light-on-surface dark:text-dark-on-surface">
                        {total14DayActions}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Target: <strong className="text-pastel-butter">{profilePrefs.weeklyGoalLabs}</strong>/day
                    </span>
                  </div>
                </div>

                <div className="relative pt-2">
                  <svg
                    viewBox="0 0 700 180"
                    className="w-full h-44 sm:h-48 overflow-visible"
                    role="img"
                    aria-label="14-day learning activity bar chart"
                  >
                    {[0, 0.5, 1].map((frac) => {
                      const y = 142 - frac * 116;
                      const val = Math.round(maxDailyCount * frac);
                      return (
                        <g key={frac}>
                          <line
                            x1="28"
                            y1={y}
                            x2="692"
                            y2={y}
                            strokeWidth="1"
                            strokeDasharray={frac > 0 ? '4 4' : undefined}
                            className="stroke-light-outline-variant dark:stroke-dark-outline-variant"
                          />
                          <text
                            x="20"
                            y={y + 3}
                            textAnchor="end"
                            className="text-[10px] font-mono fill-light-on-surface-variant dark:fill-dark-on-surface-variant"
                          >
                            {val}
                          </text>
                        </g>
                      );
                    })}

                    {(() => {
                      const goalRatio = Math.min(1, profilePrefs.weeklyGoalLabs / maxDailyCount);
                      const goalY = 142 - goalRatio * 116;
                      return (
                        <line
                          x1="28"
                          y1={goalY}
                          x2="692"
                          y2={goalY}
                          strokeWidth="1.25"
                          strokeDasharray="6 4"
                          className="stroke-pastel-butter"
                        />
                      );
                    })()}

                    {activitySeries.map((day, idx) => {
                      const colWidth = 656 / 14;
                      const barW = 28;
                      const barX = 34 + idx * colWidth + (colWidth - barW) / 2;
                      const rawH = (day.count / maxDailyCount) * 116;
                      const barH = day.count > 0 ? Math.max(8, rawH) : 3;
                      const barY = 142 - barH;
                      const isHovered = hoveredBarIdx === idx;

                      return (
                        <g
                          key={day.iso}
                          onMouseEnter={() => setHoveredBarIdx(idx)}
                          onMouseLeave={() => setHoveredBarIdx(null)}
                          className="cursor-pointer"
                        >
                          <rect
                            x={barX}
                            y={barY}
                            width={barW}
                            height={barH}
                            rx={5}
                            className={`transition-all duration-200 ${
                              day.count === 0
                                ? 'fill-light-outline-variant/60 dark:fill-dark-surface-container-high'
                                : day.isToday
                                ? 'fill-pastel-butter'
                                : isHovered
                                ? 'fill-pastel-mint'
                                : 'fill-pastel-sky'
                            }`}
                          />
                          {(idx % 2 === 0 || day.isToday || isHovered) && (
                            <text
                              x={barX + barW / 2}
                              y="162"
                              textAnchor="middle"
                              className={`text-[10px] font-mono ${
                                day.isToday
                                  ? 'font-bold fill-light-primary dark:fill-pastel-butter'
                                  : 'fill-light-on-surface-variant dark:fill-dark-on-surface-variant'
                              }`}
                            >
                              {day.isToday ? 'Today' : day.label}
                            </text>
                          )}
                          {isHovered && (
                            <g>
                              <rect
                                x={Math.min(620, Math.max(30, barX - 24))}
                                y={Math.max(4, barY - 28)}
                                width="84"
                                height="22"
                                rx="6"
                                className="fill-light-primary dark:fill-pastel-mint"
                              />
                              <text
                                x={Math.min(662, Math.max(72, barX + 18))}
                                y={Math.max(18, barY - 14)}
                                textAnchor="middle"
                                className="text-[10px] font-mono font-bold fill-white dark:fill-on-pastel"
                              >
                                {day.label}: {day.count}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              {/* Row 3: 10-Lab Milestone Completion Grid */}
              <div className="pt-8 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      Milestone Completion Map
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Click any bootcamp lab to open and verify it inside Circuit Studio
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/labs')}
                    className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint hover:underline cursor-pointer"
                  >
                    View Full Bootcamp →
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {BOOTCAMP_MODULES.map((mod) => {
                    const passed = deviceRecord.completedModules.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => onStartModuleTest(mod)}
                        className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                          passed
                            ? 'bg-pastel-mint/20 border-pastel-mint'
                            : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky'
                        }`}
                      >
                        <div className="flex items-center justify-between font-mono text-mono-sm mb-1">
                          <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Lab {String(mod.id).padStart(2, '0')}
                          </span>
                          {passed ? (
                            <span className="inline-flex items-center gap-1 font-bold text-light-secondary dark:text-pastel-mint">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Done
                            </span>
                          ) : (
                            <span className="text-light-secondary dark:text-pastel-sky">Open</span>
                          )}
                        </div>
                        <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface line-clamp-1">
                          {mod.skillTag}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* =====================================================================
          TAB 2: EDIT PROFILE
          ===================================================================== */}
      {activeTab === 'edit' && (
        <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start animate-panel-enter">
            <form onSubmit={handleSaveProfileForm} className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                    Learner Identity Details
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    Updates across your Profile, top bar, and printable Device Certificates.
                  </p>
                </div>
                {profileSavedBanner && (
                  <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                    <Check className="w-4 h-4" />
                    <span>Saved</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="qsb-profile-name"
                    className="block font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    Display &amp; Certificate Name
                  </label>
                  <input
                    id="qsb-profile-name"
                    type="text"
                    maxLength={48}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Enter your display name"
                    className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-pastel-mint"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="qsb-profile-org"
                    className="block font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    School / Class / Organization
                  </label>
                  <input
                    id="qsb-profile-org"
                    type="text"
                    maxLength={64}
                    value={draftOrg}
                    onChange={(e) => setDraftOrg(e.target.value)}
                    placeholder="e.g. Class 11 Science · Independent"
                    className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-pastel-mint"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="block font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  Learning Role
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ROLE_OPTIONS.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setDraftRole(role)}
                      className={`py-2 px-3 rounded-lg border font-label text-label-md cursor-pointer transition-colors ${
                        draftRole === role
                          ? 'bg-pastel-mint border-pastel-mint text-on-pastel'
                          : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="qsb-profile-bio"
                  className="block font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  Personal Learning Goal / Bio
                </label>
                <textarea
                  id="qsb-profile-bio"
                  rows={2}
                  maxLength={180}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  placeholder="e.g. Exploring Bell pairs and quantum algorithms before university..."
                  className="w-full px-3.5 py-2.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-pastel-mint"
                />
              </div>

              {/* Science Avatar Picker (7 Options) */}
              <div className="space-y-2.5 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="block font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                    Science Avatar
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {SCIENCE_AVATARS.find((a) => a.id === draftAvatarId)?.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {SCIENCE_AVATARS.map((av) => {
                    const selected = draftAvatarId === av.id;
                    const activeBg =
                      AVATAR_STYLE_OPTIONS.find((s) => s.id === draftAvatarStyle) ||
                      AVATAR_STYLE_OPTIONS[0];
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setDraftAvatarId(av.id)}
                        aria-pressed={selected}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                          selected
                            ? 'border-light-primary dark:border-pastel-mint bg-pastel-mint/15 ring-1 ring-pastel-mint'
                            : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-pastel-sky'
                        }`}
                      >
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${activeBg.bgClass}`}
                        >
                          <ScienceAvatar avatarId={av.id} className="w-7 h-7" />
                        </span>
                        <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface leading-tight truncate">
                          {av.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-2">
                  <span className="block font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                    Avatar Backdrop Color
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {AVATAR_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraftAvatarStyle(opt.id)}
                        title={opt.label}
                        aria-label={`Select ${opt.label} backdrop`}
                        className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                          opt.bgClass
                        } ${
                          draftAvatarStyle === opt.id
                            ? 'ring-2 ring-offset-2 ring-light-primary dark:ring-pastel-mint dark:ring-offset-dark-surface scale-105'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        <ScienceAvatar avatarId={draftAvatarId} className="w-6 h-6" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                    <span className="inline-flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-pastel-butter" />
                      <span>Daily Target Events</span>
                    </span>
                    <span className="font-bold tabular-nums">{draftWeeklyGoal} / day</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={draftWeeklyGoal}
                    onChange={(e) => setDraftWeeklyGoal(Number(e.target.value))}
                    className="w-full accent-pastel-mint cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="min-h-10 inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Profile Changes</span>
                </button>
              </div>
            </form>

            {/* Right 5 Cols: Live Certificate Preview */}
            <aside className="lg:col-span-5 lg:border-l lg:border-light-outline-variant lg:dark:border-dark-outline-variant lg:pl-8 space-y-5">
              <div className="space-y-1">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-sky">
                  Live Credential Preview
                </span>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  How Your Name Appears
                </h3>
              </div>

              <div className="border-l-4 border-pastel-mint pl-5 py-3 space-y-2.5 bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 rounded-r-xl">
                <p className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Certificate of Quantum Mastery
                </p>
                <div className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant dark:border-dark-outline-variant pb-2">
                  {formatCertificateHolderName(draftName)}
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {completedLabsCount >= 5
                    ? `Verified Credential ID: ${deviceRecord.credentialId}`
                    : `${Math.max(0, 5 - completedLabsCount)} more core labs to unlock Foundations credential`}
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenCertificate}
                className="w-full min-h-10 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-mint font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
              >
                <Award className="w-4 h-4 text-pastel-butter" />
                <span>Open Full Certificate Modal</span>
              </button>
            </aside>
          </div>
        </section>
      )}

      {/* =====================================================================
          TAB 3: PERSONALIZE WEBSITE
          ===================================================================== */}
      {activeTab === 'personalize' && (
        <section className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start animate-panel-enter">
            {/* Left 7 Cols: Visual Appearance Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Appearance &amp; Reading Comfort
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  Personalize theme, pastel highlight, reading size, and studio motion across QSandbox.
                </p>
              </div>

              {/* Theme Mode */}
              <div className="space-y-2.5">
                <span className="block font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  Website Theme Mode
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (themeMode !== 'light') onToggleTheme();
                    }}
                    className={`p-4 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                      themeMode === 'light'
                        ? 'border-light-primary bg-light-surface-container-low ring-2 ring-pastel-mint'
                        : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-pastel-butter text-on-pastel flex items-center justify-center shrink-0">
                      <Sun className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                        Daylight Canvas
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Crisp sage-white for bright rooms
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (themeMode !== 'dark') onToggleTheme();
                    }}
                    className={`p-4 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                      themeMode === 'dark'
                        ? 'border-pastel-mint bg-dark-surface-container ring-2 ring-pastel-mint/40'
                        : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-light-primary text-pastel-butter flex items-center justify-center shrink-0">
                      <Moon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                        Night Observatory
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Deep midnight navy for low glare
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Accent Palette */}
              <div className="space-y-2.5">
                <span className="block font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  Accent Highlights Palette
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ACCENT_PALETTES.map((p) => {
                    const selected = profilePrefs.accentPalette === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onUpdateProfilePrefs({ accentPalette: p.id })}
                        className={`p-3 rounded-xl border text-left space-y-1.5 cursor-pointer transition-all ${
                          selected
                            ? 'border-pastel-mint bg-pastel-mint/15'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="w-5 h-5 rounded-full border border-white/60"
                            style={{ backgroundColor: p.swatchHex }}
                          />
                          {selected && <Check className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-mint" />}
                        </div>
                        <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                          {p.label}
                        </div>
                        <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">
                          {p.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Scale */}
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  <Type className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                  <span>Text Reading Size</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {FONT_SCALE_OPTIONS.map((opt) => {
                    const selected = profilePrefs.fontScale === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateProfilePrefs({ fontScale: opt.id })}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                          selected
                            ? 'bg-pastel-mint border-pastel-mint text-on-pastel'
                            : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky'
                        }`}
                      >
                        <div className="font-label text-label-md">{opt.label}</div>
                        <div className="font-body text-body-sm opacity-80 mt-0.5">{opt.sample}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Starting Comfort Track */}
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  <BookOpen className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
                  <span>Starting Comfort Track</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {EXPERIENCE_OPTIONS.map((opt) => {
                    const active = (experienceLevel || 'level0') === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChangeExperienceLevel(opt.id)}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                          active
                            ? 'border-pastel-mint bg-pastel-mint/15'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky'
                        }`}
                      >
                        <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                          {opt.label}
                        </div>
                        <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Motion, Sound, Math & Local Data Portability */}
            <div className="lg:col-span-5 lg:border-l lg:border-light-outline-variant lg:dark:border-dark-outline-variant lg:pl-8 space-y-6">
              <div className="space-y-5">
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Studio &amp; Sensory Controls
                </h3>

                {/* Animation Intensity */}
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                    <Sparkles className="w-3.5 h-3.5 text-pastel-butter" />
                    <span>Animation Intensity</span>
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['full', 'gentle', 'off'] as MotionIntensity[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onUpdateUxPrefs({ motionIntensity: mode })}
                        className={`py-2 px-3 rounded-lg border font-label text-label-md capitalize cursor-pointer ${
                          uxPrefs.motionIntensity === mode
                            ? 'bg-pastel-mint border-pastel-mint text-on-pastel'
                            : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggle: Sound Effects */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="space-y-0.5">
                    <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface inline-flex items-center gap-1.5">
                      {uxPrefs.soundEnabled ? (
                        <Volume2 className="w-4 h-4 text-light-secondary dark:text-pastel-mint" />
                      ) : (
                        <VolumeX className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                      )}
                      <span>Studio Sound Chimes</span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Gentle audio feedback on gate drops &amp; lab verification
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={uxPrefs.soundEnabled}
                    onClick={() => onUpdateUxPrefs({ soundEnabled: !uxPrefs.soundEnabled })}
                    className={`min-h-9 px-4 rounded-lg border font-label text-label-md cursor-pointer transition-colors ${
                      uxPrefs.soundEnabled
                        ? 'bg-pastel-mint border-pastel-mint text-on-pastel'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {uxPrefs.soundEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                {/* Toggle: Show Math */}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="space-y-0.5">
                    <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Show Equations by Default
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Display Dirac notation &amp; Bloch angles automatically
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={uxPrefs.showMath}
                    onClick={() => onUpdateUxPrefs({ showMath: !uxPrefs.showMath })}
                    className={`min-h-9 px-4 rounded-lg border font-label text-label-md cursor-pointer transition-colors ${
                      uxPrefs.showMath
                        ? 'bg-pastel-mint border-pastel-mint text-on-pastel'
                        : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {uxPrefs.showMath ? 'Shown' : 'Hidden'}
                  </button>
                </div>
              </div>

              {/* Local Data Export & Safe Reset */}
              <div className="pt-5 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-4">
                <div className="space-y-1">
                  <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Your Browser Data
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    All progress stays strictly on your device. Export a JSON snapshot anytime.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="flex-1 min-h-10 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-sky font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Progress JSON</span>
                  </button>

                  {!confirmResetStep ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetStep(true)}
                      className="min-h-10 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-pastel-coral text-red-600 dark:text-pastel-coral font-label text-label-md cursor-pointer whitespace-nowrap hover:bg-pastel-coral/15"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Reset Progress</span>
                    </button>
                  ) : (
                    <div className="w-full flex items-center gap-2 pt-1 animate-panel-enter">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllData();
                          setConfirmResetStep(false);
                        }}
                        className="flex-1 min-h-9 px-3 py-1.5 rounded-lg bg-pastel-coral text-on-pastel font-label text-label-md cursor-pointer"
                      >
                        Confirm Clear All Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetStep(false)}
                        className="min-h-9 px-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {/* Signed-In Account & Sign Out */}
              {authUser?.email && (
                <div className="pt-5 border-t border-light-outline-variant dark:border-dark-outline-variant space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Mail className="w-4 h-4 text-light-secondary dark:text-pastel-sky shrink-0" />
                      <div className="min-w-0">
                        <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Signed in as
                        </div>
                        <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {authUser.email}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void signOut()}
                      className="min-h-10 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant hover:border-pastel-coral hover:text-light-error dark:hover:text-pastel-coral font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
