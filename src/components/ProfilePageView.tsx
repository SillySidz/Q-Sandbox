import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Cpu,
  Download,
  Edit3,
  Flame,
  Moon,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Sun,
  Target,
  Type,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { PageShell } from './PageShell';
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
  StreakState,
  ThemeMode,
  UserProfilePreferences,
  UserUxPreferences,
  calculateCertificateProgressPct,
  formatCertificateHolderName,
  getInitialsFromName,
} from '../lib/deviceCredential';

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
    label: 'Midnight Navy',
    bgClass: 'bg-[#123A57] dark:bg-[#2F6F95] text-white',
    ringClass: 'ring-[#457B9D] dark:ring-[#7FD1D8]',
  },
  {
    id: 'cyan',
    label: 'Quantum Teal',
    bgClass: 'bg-[#457B9D] dark:bg-[#7FD1D8] text-white dark:text-[#08131E]',
    ringClass: 'ring-[#A8DADC] dark:ring-[#7FD1D8]',
  },
  {
    id: 'gold',
    label: 'Amber Gold',
    bgClass: 'bg-[#B38A47] dark:bg-[#FFE7A8] text-white dark:text-[#08131E]',
    ringClass: 'ring-[#C7A66A] dark:ring-[#FFE7A8]',
  },
  {
    id: 'violet',
    label: 'Superposition Violet',
    bgClass: 'bg-[#6455A6] dark:bg-[#C4B5FD] text-white dark:text-[#08131E]',
    ringClass: 'ring-[#8B7CD4] dark:ring-[#C4B5FD]',
  },
  {
    id: 'emerald',
    label: 'Coherence Emerald',
    bgClass: 'bg-[#1B7A5C] dark:bg-[#6EE7B7] text-white dark:text-[#08131E]',
    ringClass: 'ring-[#34D399] dark:ring-[#6EE7B7]',
  },
];

const ACCENT_PALETTES: {
  id: AccentPalette;
  label: string;
  swatchHex: string;
  desc: string;
}[] = [
  { id: 'ocean', label: 'Ocean Teal', swatchHex: '#457B9D', desc: 'Calm scientific default' },
  { id: 'gold', label: 'Solar Gold', swatchHex: '#C7A66A', desc: 'Warm academic highlight' },
  { id: 'cobalt', label: 'Cobalt Wave', swatchHex: '#3B5BDB', desc: 'Crisp high-focus blue' },
  { id: 'emerald', label: 'Sage Emerald', swatchHex: '#1B7A5C', desc: 'Balanced botanical green' },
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

  // Local draft form state for Edit Profile
  const [draftName, setDraftName] = useState<string>(
    deviceRecord.holderName === 'Quantum Explorer' ? '' : deviceRecord.holderName
  );
  const [draftRole, setDraftRole] = useState<ProfileRole>(profilePrefs.roleLabel);
  const [draftOrg, setDraftOrg] = useState<string>(profilePrefs.gradeOrOrg);
  const [draftBio, setDraftBio] = useState<string>(profilePrefs.bio);
  const [draftAvatarStyle, setDraftAvatarStyle] = useState<AvatarStyle>(profilePrefs.avatarStyle);
  const [draftWeeklyGoal, setDraftWeeklyGoal] = useState<number>(profilePrefs.weeklyGoalLabs);
  const [profileSavedBanner, setProfileSavedBanner] = useState<boolean>(false);

  // Interactive chart inspection state
  const [hoveredRadarIdx, setHoveredRadarIdx] = useState<number | null>(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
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
  const advancedCount = useMemo(
    () => [6, 7, 8, 9, 10].filter((id) => deviceRecord.completedModules.includes(id)).length,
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
      : 'Quantum Explorer';

  const initials = getInitialsFromName(deviceRecord.holderName);
  const avatarCfg =
    AVATAR_STYLE_OPTIONS.find((a) => a.id === profilePrefs.avatarStyle) || AVATAR_STYLE_OPTIONS[0];

  const handleSaveProfileForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = draftName.trim() || 'Quantum Explorer';
    onUpdateHolderName(cleanedName);
    onUpdateProfilePrefs({
      roleLabel: draftRole,
      gradeOrOrg: draftOrg.trim().slice(0, 64),
      bio: draftBio.trim().slice(0, 180),
      avatarStyle: draftAvatarStyle,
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

  // Next unfinished lab recommendation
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
    const angle = (-Math.PI / 2) + (i * 2 * Math.PI) / radarDomains.length;
    // Give minimum 12% visual radius so zero-progress still displays clean center geometry cleanly
    const ratio = Math.max(0.1, d.pct / 100);
    return {
      x: radarCenter + Math.cos(angle) * radarMaxR * ratio,
      y: radarCenter + Math.sin(angle) * radarMaxR * ratio,
      labelX: radarCenter + Math.cos(angle) * (radarMaxR + 22),
      labelY: radarCenter + Math.sin(angle) * (radarMaxR + 18),
      axisX: radarCenter + Math.cos(angle) * radarMaxR,
      axisY: radarCenter + Math.sin(angle) * radarMaxR,
      angle,
      domain: d,
    };
  });
  const radarPolygonString = radarPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Personal Workspace"
      heading="Learner Profile & Preferences"
      subtitle="Track your quantum mastery with visual charts, customize your learner name for certificates, and tailor QSandbox’s look and reading comfort."
    >
      <div className="space-y-8">
        {/* Identity Header Banner & KPI Strip */}
        <section className="qsb-glass rounded-[26px] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div
                className={`w-16 h-16 sm:w-18 sm:h-18 rounded-2xl flex items-center justify-center font-display text-2xl font-bold shrink-0 ring-2 ring-offset-2 ring-offset-[#F6FBF8] dark:ring-offset-[#08131E] ${avatarCfg.bgClass} ${avatarCfg.ringClass}`}
              >
                {initials}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                  <span className="font-semibold text-[#123A57] dark:text-[#7FD1D8]">
                    {profilePrefs.roleLabel}
                  </span>
                  {profilePrefs.gradeOrOrg && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{profilePrefs.gradeOrOrg}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px]">{deviceRecord.deviceId}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123A57] dark:text-[#EBF5F7] tracking-tight truncate">
                  {displayName}
                </h2>
                <p className="text-xs sm:text-sm text-[#457B9D] dark:text-[#9CC3D5] max-w-xl">
                  {profilePrefs.bio
                    ? profilePrefs.bio
                    : 'Progress, circuit snapshots, and website preferences are saved automatically in your browser.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className="qsb-btn-press min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#13283B] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>Edit Name &amp; Info</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('personalize')}
                className="qsb-btn-press min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#13283B] hover:border-[#C7A66A] dark:hover:border-[#DFBF84] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
              >
                <Palette className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                <span>Personalize Site</span>
              </button>
              <button
                type="button"
                onClick={onOpenCertificate}
                className="qsb-btn-press min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Award className="w-3.5 h-3.5 text-[#FFE7A8]" />
                <span>Certificate</span>
              </button>
            </div>
          </div>

          {/* 4-Column Flat KPI Strip */}
          <div className="pt-5 border-t border-[#CFE3E2] dark:border-[#233D54] grid grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="space-y-0.5">
              <span className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">Total Quantum XP</span>
              <div className="font-mono tabular-nums text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                {totalXp.toLocaleString()} XP
              </div>
              <span className="text-[11px] text-[#457B9D] dark:text-[#7FD1D8]">
                {combinedMasteryPct}% overall track completion
              </span>
            </div>

            <div className="space-y-0.5 sm:border-l sm:border-[#CFE3E2]/70 dark:sm:border-[#233D54] sm:pl-5">
              <span className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">Bootcamp Labs</span>
              <div className="font-mono tabular-nums text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                {completedLabsCount} / {totalLabsCount}
              </div>
              <span className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                {foundationsCount}/5 Foundations · {advancedCount}/5 Advanced
              </span>
            </div>

            <div className="space-y-0.5 lg:border-l lg:border-[#CFE3E2]/70 dark:lg:border-[#233D54] lg:pl-5">
              <span className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">Video Chapters</span>
              <div className="font-mono tabular-nums text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                {completedChaptersCount} / {totalChaptersCount}
              </div>
              <span className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                Certificate readiness: {certPct}%
              </span>
            </div>

            <div className="space-y-0.5 sm:border-l sm:border-[#CFE3E2]/70 dark:sm:border-[#233D54] sm:pl-5">
              <span className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">Study Streak</span>
              <div className="font-mono tabular-nums text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7] inline-flex items-center gap-2">
                <span>{streakState.currentDays}d</span>
                <Flame className="w-5 h-5 text-[#C7A66A] dark:text-[#FFE7A8]" />
              </div>
              <div className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                {weeklyAutograderRuns} verifier runs this week
              </div>
            </div>
          </div>
        </section>

        {/* Clean Segmented Profile Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Profile workspace sections"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/85 dark:bg-[#0F2030] border border-[#CFE3E2] dark:border-[#233D54]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'stats'}
              onClick={() => setActiveTab('stats')}
              className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'stats'
                  ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white shadow-2xs'
                  : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Progress &amp; Charts</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'edit'}
              onClick={() => setActiveTab('edit')}
              className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'edit'
                  ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white shadow-2xs'
                  : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'personalize'}
              onClick={() => setActiveTab('personalize')}
              className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'personalize'
                  ? 'bg-[#123A57] dark:bg-[#2F6F95] text-white shadow-2xs'
                  : 'text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Personalize Website</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onStartModuleTest(nextPendingLab)}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0F2030] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
          >
            <Cpu className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
            <span>
              {completedLabsCount === totalLabsCount
                ? `Revisit Lab ${nextPendingLab.id}`
                : `Next Lab: #${nextPendingLab.id} ${nextPendingLab.skillTag}`}
            </span>
          </button>
        </div>

        {/* TAB 1: VISUAL PROGRESS & CHARTS */}
        {activeTab === 'stats' && (
          <div className="space-y-8 animate-panel-enter">
            {/* Row 1: Mastery Donut + 5-Axis Radar Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Chart 1: Dual-Ring Mastery Donut */}
              <div className="lg:col-span-5 qsb-glass rounded-[24px] p-6 space-y-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                      Curriculum Mastery
                    </h3>
                    <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                      Labs (outer ring) and guided chapters (inner ring)
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#123A57] dark:text-[#7FD1D8]">
                    {combinedMasteryPct}%
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                  <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                    <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90" role="img" aria-label={`Curriculum mastery ${combinedMasteryPct}%`}>
                      {/* Outer track */}
                      <circle
                        cx="80"
                        cy="80"
                        r={outerR}
                        fill="none"
                        strokeWidth="12"
                        className="stroke-[#E3F0EF] dark:stroke-[#1B344B]"
                      />
                      {/* Outer progress (Labs) */}
                      <circle
                        cx="80"
                        cy="80"
                        r={outerR}
                        fill="none"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={outerC}
                        strokeDashoffset={outerOffset}
                        className="stroke-[#457B9D] dark:stroke-[#7FD1D8] transition-all duration-500"
                      />
                      {/* Inner track */}
                      <circle
                        cx="80"
                        cy="80"
                        r={innerR}
                        fill="none"
                        strokeWidth="10"
                        className="stroke-[#E3F0EF] dark:stroke-[#1B344B]"
                      />
                      {/* Inner progress (Chapters) */}
                      <circle
                        cx="80"
                        cy="80"
                        r={innerR}
                        fill="none"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={innerC}
                        strokeDashoffset={innerOffset}
                        className="stroke-[#C7A66A] dark:stroke-[#FFE7A8] transition-all duration-500"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="font-mono tabular-nums text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                        {combinedMasteryPct}%
                      </span>
                      <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                        Mastery
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 w-full space-y-3.5 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#457B9D] dark:bg-[#7FD1D8]" />
                          Bootcamp Labs
                        </span>
                        <span className="font-mono tabular-nums text-[#123A57] dark:text-[#EBF5F7]">
                          {completedLabsCount}/{totalLabsCount}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] pl-4">
                        5/5 unlocks Core Credential · 10/10 unlocks Honors
                      </p>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                          <span className="w-2.5 h-2.5 rounded-xs bg-[#C7A66A] dark:bg-[#FFE7A8]" />
                          Video Chapters
                        </span>
                        <span className="font-mono tabular-nums text-[#123A57] dark:text-[#EBF5F7]">
                          {completedChaptersCount}/{totalChaptersCount}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] pl-4">
                        Ruled notes &amp; video lessons completed
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chart 2: 5-Axis Quantum Skill Radar Graph */}
              <div className="lg:col-span-7 qsb-glass rounded-[24px] p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                      Quantum Skill Profile
                    </h3>
                    <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                      Live balance across quantum computing pillars (hover or tap points)
                    </p>
                  </div>
                  {hoveredRadarIdx !== null && (
                    <span className="text-xs font-mono tabular-nums text-[#123A57] dark:text-[#FFE7A8]">
                      {radarDomains[hoveredRadarIdx].label}: {radarDomains[hoveredRadarIdx].done}/
                      {radarDomains[hoveredRadarIdx].total} ({radarDomains[hoveredRadarIdx].pct}%)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-6 flex items-center justify-center">
                    <svg viewBox="0 0 240 240" className="w-full max-w-[250px] overflow-visible" role="img" aria-label="Quantum skill radar chart">
                      {/* Concentric guide pentagons */}
                      {[0.25, 0.5, 0.75, 1].map((scale) => {
                        const ringPts = radarDomains
                          .map((_, idx) => {
                            const angle = (-Math.PI / 2) + (idx * 2 * Math.PI) / radarDomains.length;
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
                            className="stroke-[#CFE3E2] dark:stroke-[#233D54]"
                          />
                        );
                      })}

                      {/* Axis spokes */}
                      {radarPoints.map((pt, i) => (
                        <line
                          key={`axis-${i}`}
                          x1={radarCenter}
                          y1={radarCenter}
                          x2={pt.axisX}
                          y2={pt.axisY}
                          strokeWidth="1"
                          className="stroke-[#CFE3E2] dark:stroke-[#233D54]"
                        />
                      ))}

                      {/* Data polygon */}
                      <polygon
                        points={radarPolygonString}
                        strokeWidth="2"
                        className="fill-[#457B9D]/25 dark:fill-[#7FD1D8]/25 stroke-[#123A57] dark:stroke-[#7FD1D8] transition-all duration-500"
                      />

                      {/* Vertex nodes + labels */}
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
                            className="fill-[#C7A66A] dark:fill-[#FFE7A8] stroke-white dark:stroke-[#08131E] stroke-2 transition-all"
                          />
                          <text
                            x={pt.labelX}
                            y={pt.labelY}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            className="text-[10px] font-sans font-semibold fill-[#123A57] dark:fill-[#EBF5F7]"
                          >
                            {pt.domain.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>

                  {/* Clean tabular bar readout next to radar */}
                  <div className="md:col-span-6 space-y-3">
                    {radarDomains.map((d, idx) => (
                      <div
                        key={d.label}
                        onMouseEnter={() => setHoveredRadarIdx(idx)}
                        onMouseLeave={() => setHoveredRadarIdx(null)}
                        className="space-y-1 cursor-default"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#123A57] dark:text-[#EBF5F7]">
                            {d.label}
                          </span>
                          <span className="font-mono tabular-nums text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                            {d.done}/{d.total} · {d.pct}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#E3F0EF] dark:bg-[#193349] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#457B9D] dark:bg-[#7FD1D8] transition-all duration-500"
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
            <div className="qsb-glass rounded-[24px] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
                    <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                      14-Day Learning Activity
                    </h3>
                  </div>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] mt-0.5">
                    Chapters completed, verifier runs, and circuit practice over the past two weeks
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-[#457B9D] dark:text-[#9CC3D5]">
                  <span>14-day total: <strong className="text-[#123A57] dark:text-[#EBF5F7]">{total14DayActions}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Target line: <strong className="text-[#C7A66A] dark:text-[#FFE7A8]">{profilePrefs.weeklyGoalLabs}</strong>/day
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
                  {/* Y-axis horizontal reference lines */}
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
                          className="stroke-[#CFE3E2] dark:stroke-[#233D54]"
                        />
                        <text
                          x="20"
                          y={y + 3}
                          textAnchor="end"
                          className="text-[10px] font-mono fill-[#457B9D] dark:fill-[#9CC3D5]"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Target reference line */}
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
                        className="stroke-[#C7A66A] dark:stroke-[#DFBF84]"
                      />
                    );
                  })()}

                  {/* Bars */}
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
                              ? 'fill-[#CFE3E2]/60 dark:fill-[#1D3549]'
                              : day.isToday
                              ? 'fill-[#C7A66A] dark:fill-[#FFE7A8]'
                              : isHovered
                              ? 'fill-[#123A57] dark:fill-[#7FD1D8]'
                              : 'fill-[#457B9D] dark:fill-[#3B82AC]'
                          }`}
                        />
                        {(idx % 2 === 0 || day.isToday || isHovered) && (
                          <text
                            x={barX + barW / 2}
                            y="162"
                            textAnchor="middle"
                            className={`text-[10px] font-mono ${
                              day.isToday
                                ? 'font-bold fill-[#123A57] dark:fill-[#FFE7A8]'
                                : 'fill-[#457B9D] dark:fill-[#9CC3D5]'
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
                              className="fill-[#123A57] dark:fill-[#EBF5F7]"
                            />
                            <text
                              x={Math.min(662, Math.max(72, barX + 18))}
                              y={Math.max(18, barY - 14)}
                              textAnchor="middle"
                              className="text-[10px] font-mono font-bold fill-white dark:fill-[#08131E]"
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

            {/* Row 3: Track Breakdown & Milestone Matrix */}
            <div className="qsb-glass rounded-[24px] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    Milestone Completion Map
                  </h3>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                    Click any bootcamp lab below to open and verify it inside Circuit Studio
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/labs')}
                  className="text-xs font-semibold text-[#457B9D] dark:text-[#7FD1D8] hover:underline cursor-pointer"
                >
                  View Full Bootcamp &rarr;
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {BOOTCAMP_MODULES.map((mod) => {
                  const passed = deviceRecord.completedModules.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => onStartModuleTest(mod)}
                      className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        passed
                          ? 'bg-[#A8DADC]/20 dark:bg-[#16364D] border-[#457B9D]/45 dark:border-[#7FD1D8]/50'
                          : 'bg-white/80 dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] dark:hover:border-[#7FD1D8]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                        <span className="text-[#457B9D] dark:text-[#9CC3D5]">Lab {mod.id}</span>
                        {passed ? (
                          <span className="inline-flex items-center gap-1 font-bold text-[#123A57] dark:text-[#7FD1D8]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Done
                          </span>
                        ) : (
                          <span className="text-[#457B9D]/80 dark:text-[#9CC3D5]/70">Open</span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] line-clamp-1">
                        {mod.skillTag}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EDIT PROFILE */}
        {activeTab === 'edit' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-panel-enter">
            <form
              onSubmit={handleSaveProfileForm}
              className="lg:col-span-7 qsb-glass rounded-[24px] p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    Learner Identity Details
                  </h3>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] mt-0.5">
                    Your name updates across your Profile, top navigation badge, and printable Device Certificates.
                  </p>
                </div>
                {profileSavedBanner && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B7A5C] dark:text-[#6EE7B7] animate-success-pop">
                    <Check className="w-4 h-4" />
                    <span>Saved</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="qsb-profile-name"
                    className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]"
                  >
                    Display &amp; Certificate Name
                  </label>
                  <input
                    id="qsb-profile-name"
                    type="text"
                    maxLength={48}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Enter your name..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/60 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="qsb-profile-org"
                    className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]"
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
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/60 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                  Learning Role
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ROLE_OPTIONS.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setDraftRole(role)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                        draftRole === role
                          ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                          : 'bg-white dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7] hover:border-[#457B9D]'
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
                  className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]"
                >
                  Personal Learning Goal / Note
                </label>
                <textarea
                  id="qsb-profile-bio"
                  rows={2}
                  maxLength={180}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  placeholder="e.g. Exploring Bell pairs and quantum algorithms before university..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/60 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-2">
                  <span className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                    Avatar Badge Color
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {AVATAR_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraftAvatarStyle(opt.id)}
                        title={opt.label}
                        className={`w-9 h-9 rounded-xl font-display text-xs font-bold flex items-center justify-center cursor-pointer transition-transform ${
                          opt.bgClass
                        } ${
                          draftAvatarStyle === opt.id
                            ? 'ring-2 ring-offset-2 ring-[#123A57] dark:ring-[#7FD1D8] dark:ring-offset-[#0B1826] scale-105'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        {getInitialsFromName(draftName || 'Quantum Explorer')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                    <span className="inline-flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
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
                    className="w-full accent-[#457B9D] dark:accent-[#7FD1D8] cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="qsb-btn-press min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-sm font-bold cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Profile Changes</span>
                </button>
              </div>
            </form>

            {/* Right: Live Certificate & Transcript Preview */}
            <aside className="lg:col-span-5 qsb-glass rounded-[24px] p-6 space-y-5">
              <div className="space-y-1">
                <span className="text-xs font-mono text-[#457B9D] dark:text-[#7FD1D8]">
                  Live Credential Preview
                </span>
                <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  How Your Name Appears
                </h3>
              </div>

              <div className="rounded-2xl border-2 border-dashed border-[#CFE3E2] dark:border-[#2A4964] bg-white/85 dark:bg-[#0B1826] p-6 text-center space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
                  Certificate of Quantum Mastery
                </p>
                <div className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7] border-b border-[#A8DADC] dark:border-[#233D54] pb-2">
                  {formatCertificateHolderName(draftName)}
                </div>
                <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                  {completedLabsCount >= 5
                    ? `Verified Credential ID: ${deviceRecord.credentialId}`
                    : `${Math.max(0, 5 - completedLabsCount)} more core labs to unlock credential`}
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenCertificate}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#13283B] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
              >
                <Award className="w-4 h-4 text-[#C7A66A] dark:text-[#FFE7A8]" />
                <span>Open Full Certificate Modal</span>
              </button>
            </aside>
          </div>
        )}

        {/* TAB 3: PERSONALIZE WEBSITE */}
        {activeTab === 'personalize' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-panel-enter">
            {/* Left 7 Cols: Visual Appearance Controls */}
            <div className="lg:col-span-7 qsb-glass rounded-[24px] p-6 sm:p-8 space-y-6">
              <div>
                <h3 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  Appearance &amp; Reading Comfort
                </h3>
                <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] mt-0.5">
                  Personalize colors, dark mode, text scaling, and studio motion across the entire website.
                </p>
              </div>

              {/* Theme Selector */}
              <div className="space-y-2.5">
                <span className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                  Website Theme Mode
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (themeMode !== 'light') onToggleTheme();
                    }}
                    className={`p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                      themeMode === 'light'
                        ? 'border-[#123A57] bg-[#F6FBF8] ring-2 ring-[#A8DADC]'
                        : 'border-[#CFE3E2] dark:border-[#233D54] bg-white/70 dark:bg-[#0B1826] hover:border-[#457B9D]'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#FFE7A8] text-[#123A57] flex items-center justify-center shrink-0">
                      <Sun className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                        Daylight Canvas
                      </div>
                      <div className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                        Crisp sage-white for bright rooms
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (themeMode !== 'dark') onToggleTheme();
                    }}
                    className={`p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                      themeMode === 'dark'
                        ? 'border-[#7FD1D8] bg-[#13283B] ring-2 ring-[#7FD1D8]/40'
                        : 'border-[#CFE3E2] dark:border-[#233D54] bg-white/70 dark:bg-[#0B1826] hover:border-[#457B9D]'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#123A57] text-[#FFE7A8] flex items-center justify-center shrink-0">
                      <Moon className="w-5 h-5 fill-[#FFE7A8]/30" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                        Night Observatory
                      </div>
                      <div className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                        Deep midnight navy for low glare
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Accent Palette Selector */}
              <div className="space-y-2.5">
                <span className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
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
                            ? 'border-[#123A57] dark:border-[#7FD1D8] bg-[#A8DADC]/20 dark:bg-[#193A52]'
                            : 'border-[#CFE3E2] dark:border-[#233D54] bg-white/80 dark:bg-[#0B1826] hover:border-[#457B9D]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className="w-5 h-5 rounded-full border border-white/60 shadow-2xs"
                            style={{ backgroundColor: p.swatchHex }}
                          />
                          {selected && (
                            <Check className="w-3.5 h-3.5 text-[#123A57] dark:text-[#7FD1D8]" />
                          )}
                        </div>
                        <div className="text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">
                          {p.label}
                        </div>
                        <div className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] leading-tight">
                          {p.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Typography Reading Size */}
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                  <Type className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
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
                            ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                            : 'bg-white/80 dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7] hover:border-[#457B9D]'
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            selected ? 'text-white/85' : 'text-[#457B9D] dark:text-[#9CC3D5]'
                          }`}
                        >
                          {opt.sample}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Experience Track Selector */}
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                  <BookOpen className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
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
                            ? 'border-[#457B9D] dark:border-[#7FD1D8] bg-[#A8DADC]/25 dark:bg-[#193A52]'
                            : 'border-[#CFE3E2] dark:border-[#233D54] bg-white/80 dark:bg-[#0B1826] hover:border-[#457B9D]'
                        }`}
                      >
                        <div className="text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">
                          {opt.label}
                        </div>
                        <div className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Motion, Sound, Math & Local Data Portability */}
            <div className="lg:col-span-5 space-y-6">
              <div className="qsb-glass rounded-[24px] p-6 space-y-5">
                <h3 className="font-display text-lg font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  Studio &amp; Sensory Controls
                </h3>

                {/* Motion Intensity */}
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                    <Sparkles className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#FFE7A8]" />
                    <span>Animation Intensity</span>
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['full', 'gentle', 'off'] as MotionIntensity[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onUpdateUxPrefs({ motionIntensity: mode })}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold capitalize cursor-pointer ${
                          uxPrefs.motionIntensity === mode
                            ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                            : 'bg-white dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggle: Sound Effects */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#CFE3E2] dark:border-[#233D54]">
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] inline-flex items-center gap-1.5">
                      {uxPrefs.soundEnabled ? (
                        <Volume2 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#9CC3D5]" />
                      )}
                      <span>Studio Sound Chimes</span>
                    </div>
                    <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                      Gentle audio feedback on gate drops &amp; lab verification
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={uxPrefs.soundEnabled}
                    onClick={() => onUpdateUxPrefs({ soundEnabled: !uxPrefs.soundEnabled })}
                    className={`min-h-[36px] px-3.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      uxPrefs.soundEnabled
                        ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                        : 'bg-white dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5]'
                    }`}
                  >
                    {uxPrefs.soundEnabled ? 'On' : 'Off'}
                  </button>
                </div>

                {/* Toggle: Show Math */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#CFE3E2] dark:border-[#233D54]">
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                      Show Equations by Default
                    </div>
                    <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                      Display Dirac notation &amp; Bloch angles automatically
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={uxPrefs.showMath}
                    onClick={() => onUpdateUxPrefs({ showMath: !uxPrefs.showMath })}
                    className={`min-h-[36px] px-3.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                      uxPrefs.showMath
                        ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                        : 'bg-white dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] text-[#457B9D] dark:text-[#9CC3D5]'
                    }`}
                  >
                    {uxPrefs.showMath ? 'Shown' : 'Hidden'}
                  </button>
                </div>
              </div>

              {/* Local Data Export & Safe Reset */}
              <div className="qsb-glass rounded-[24px] p-6 space-y-4">
                <div className="space-y-1">
                  <h3 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                    Your Browser Data
                  </h3>
                  <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                    All progress stays strictly on your device. Export a JSON snapshot anytime.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#13283B] hover:border-[#457B9D] dark:hover:border-[#7FD1D8] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Progress JSON</span>
                  </button>

                  {!confirmResetStep ? (
                    <button
                      type="button"
                      onClick={() => setConfirmResetStep(true)}
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E63946]/35 dark:border-[#F26D78]/40 bg-white dark:bg-[#0B1826] hover:bg-[#FFF5F5] dark:hover:bg-[#3A171C] text-xs font-semibold text-[#E63946] dark:text-[#FFBCC2] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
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
                        className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#E63946] dark:bg-[#F26D78] text-white dark:text-[#08131E] text-xs font-bold cursor-pointer"
                      >
                        Confirm Clear All Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetStep(false)}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
};
