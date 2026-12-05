import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Download,
  ExternalLink,
  Gift,
  QrCode,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  BOOTCAMP_MODULES,
  BootcampModule,
  QUANTUM_SKILLS,
} from '../lib/quantumEngine';
import {
  DeviceBootcampRecord,
  FREE_WEEKLY_AUTOGRADER_LIMIT,
  formatCertificateHolderName,
} from '../lib/deviceCredential';
import { BreadcrumbItem } from '../lib/routes';
import { PageShell } from './PageShell';
import { ProgressRing } from './ProgressRing';
import { LabCard } from './LabCard';

interface LabsPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  deviceRecord: DeviceBootcampRecord;
  activeTestModuleId: number | null;
  weeklyAutograderRuns?: number;
  trackFilter: 'all' | 'foundations' | 'advanced';
  onChangeTrackFilter: (track: 'all' | 'foundations' | 'advanced') => void;
  onStartModuleTest: (mod: BootcampModule) => void;
  onOpenCertificate: () => void;
}

export const LabsPageView: React.FC<LabsPageViewProps> = ({
  breadcrumbs,
  onNavigate,
  deviceRecord,
  activeTestModuleId,
  weeklyAutograderRuns = 0,
  trackFilter,
  onChangeTrackFilter,
  onStartModuleTest,
  onOpenCertificate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [giftCopied, setGiftCopied] = useState(false);
  const [selectedLabId, setSelectedLabId] = useState<number>(
    activeTestModuleId || 1
  );
  const [showSkillsMatrix, setShowSkillsMatrix] = useState(false);
  const [showHintPreview, setShowHintPreview] = useState(false);

  const completedCore = useMemo(
    () => [1, 2, 3, 4, 5].filter((id) => deviceRecord.completedModules.includes(id)).length,
    [deviceRecord.completedModules]
  );

  const completedAdvanced = useMemo(
    () => [6, 7, 8, 9, 10].filter((id) => deviceRecord.completedModules.includes(id)).length,
    [deviceRecord.completedModules]
  );

  const filteredModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BOOTCAMP_MODULES.filter((mod) => {
      if (trackFilter !== 'all' && mod.track !== trackFilter) return false;
      if (!q) return true;
      return (
        mod.title.toLowerCase().includes(q) ||
        mod.skillTag.toLowerCase().includes(q) ||
        mod.summary.toLowerCase().includes(q)
      );
    });
  }, [trackFilter, searchQuery]);

  const selectedModule =
    BOOTCAMP_MODULES.find((m) => m.id === selectedLabId) ||
    filteredModules[0] ||
    BOOTCAMP_MODULES[0];

  const hasAnyCredential = Boolean(
    deviceRecord.credentialId || deviceRecord.advancedCredentialId
  );

  const certDisplayName = formatCertificateHolderName(deviceRecord.holderName);
  const activeCertId =
    deviceRecord.advancedCredentialId || deviceRecord.credentialId || '';
  const linkedInCertUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    deviceRecord.advancedCredentialId
      ? 'QSandbox Advanced Quantum Engineering (10 Labs)'
      : 'QSandbox Verified Quantum Foundations'
  )}&organizationName=${encodeURIComponent('QSandbox')}&certId=${encodeURIComponent(
    activeCertId || deviceRecord.deviceId
  )}&certUrl=${encodeURIComponent('https://qsandbox.in/labs')}`;

  const handleDownloadTranscript = () => {
    const passedTitles = BOOTCAMP_MODULES.filter((m) =>
      deviceRecord.completedModules.includes(m.id)
    )
      .map((m) => `  - [PASS] Lab ${m.id}: ${m.title}`)
      .join('\n');
    const content = [
      'QSANDBOX — OFFICIAL LAB TRANSCRIPT',
      `Learner: ${certDisplayName}`,
      `Device ID: ${deviceRecord.deviceId}`,
      `Credential ID: ${activeCertId || 'In Progress'}`,
      `Completed Labs: ${deviceRecord.completedModules.length}/10`,
      '',
      'Verified Labs:',
      passedTitles || '  No labs completed yet.',
      '',
      'Verify anytime: https://qsandbox.in/labs',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QSandbox-Transcript-${deviceRecord.deviceId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleGiftMockExam = async () => {
    const mockUrl = `${
      typeof window !== 'undefined' ? window.location.origin : 'https://qsandbox.in'
    }/learn?sample=level3`;
    try {
      await navigator.clipboard.writeText(mockUrl);
    } catch {
      // Clipboard fallback ignored
    }
    setGiftCopied(true);
    window.setTimeout(() => setGiftCopied(false), 2600);
  };

  return (
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Self-Paced Bootcamp · Levels 2 & 3"
      heading="10-Lab Quantum Engineering Track"
      subtitle="Verify circuits directly in Circuit Studio to master core gates, teleportation, algorithms, and repeater networks."
    >
      <div className="space-y-8">
        {/* Progress & Device Credential Summary Card */}
        <section className="qsb-glass rounded-[26px] p-6 sm:p-8 space-y-6 relative overflow-hidden">
          {!hasAnyCredential && (
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 flex items-center justify-center"
            >
              <span className="font-display text-5xl sm:text-6xl font-extrabold tracking-[0.26em] text-[#123A57]/[0.045] -rotate-6">
                SAMPLE
              </span>
            </div>
          )}

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <ProgressRing
                completed={deviceRecord.completedModules.length}
                total={10}
                label="quantum labs"
              />

              <div className="space-y-1.5">
                <p className="text-xs font-mono text-[#457B9D] flex flex-wrap items-center gap-2">
                  <span>Device Credential · {deviceRecord.deviceId}</span>
                  <span className="inline-flex items-center gap-1 text-[#123A57]/80">
                    <QrCode className="w-3.5 h-3.5 text-[#C7A66A]" />
                    <span>Verify anytime</span>
                  </span>
                </p>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#123A57]">
                    {certDisplayName}
                  </h2>
                  {!hasAnyCredential && (
                    <span className="text-xs font-mono text-[#457B9D]">
                      Unlocks at Level 8
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#457B9D] tabular-nums">
                  Level 2 Core: <strong className="text-[#123A57]">{completedCore}/5</strong>
                  {' · '}
                  Level 3 Advanced: <strong className="text-[#123A57]">{completedAdvanced}/5</strong>
                </p>

                {!hasAnyCredential ? (
                  <div className="pt-1 space-y-0.5">
                    <div className="flex flex-wrap items-baseline gap-2 text-xs">
                      <span className="font-mono line-through text-[#457B9D]/75 tabular-nums">
                        ₹1,499
                      </span>
                      <span className="font-bold text-[#123A57] tabular-nums">
                        ₹799 launch price
                      </span>
                      <span className="text-[#457B9D] font-mono text-[11px] tabular-nums">
                        · ₹2.19/day · yours for life
                      </span>
                    </div>
                    <p className="text-[11px] text-[#457B9D]">
                      One payment. Lifetime credential. Free retake if you don’t pass. · Issued once · verified forever · free retake
                    </p>
                  </div>
                ) : (
                  <div className="pt-1 flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <a
                      href={linkedInCertUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#123A57] hover:text-[#457B9D] underline-offset-2 hover:underline"
                    >
                      <span>Add to LinkedIn</span>
                      <ExternalLink className="w-3 h-3 text-[#C7A66A]" />
                    </a>
                    <button
                      type="button"
                      onClick={handleDownloadTranscript}
                      className="inline-flex items-center gap-1 text-[#123A57] hover:text-[#457B9D] cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-[#457B9D]" />
                      <span>Download transcript</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleGiftMockExam}
                      className="inline-flex items-center gap-1 text-[#123A57] hover:text-[#457B9D] cursor-pointer"
                    >
                      <Gift className="w-3 h-3 text-[#C7A66A]" />
                      <span>
                        {giftCopied
                          ? 'Mock exam link copied'
                          : 'Gift a classmate a free mock exam'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-start md:items-end gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowSkillsMatrix((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F6FBF8] border border-[#CFE3E2] text-xs font-semibold text-[#123A57] cursor-pointer transition-colors"
                >
                  <span>Skills Matrix (10)</span>
                  {showSkillsMatrix ? (
                    <ChevronUp className="w-3.5 h-3.5 text-[#457B9D]" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-[#457B9D]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className={`qsb-btn-press inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    hasAnyCredential
                      ? 'bg-[#123A57] hover:bg-[#457B9D] text-white shadow-xs'
                      : 'bg-[#F6FBF8] hover:bg-[#A8DADC]/35 text-[#123A57] border border-[#CFE3E2] hover:border-[#C7A66A]'
                  }`}
                >
                  <Award className="w-4 h-4 text-[#C7A66A]" />
                  <span>
                    {hasAnyCredential
                      ? 'View Verified Certificate'
                      : 'Preview Credential Certificate'}
                  </span>
                </button>
              </div>
              <span className="text-[11px] font-mono text-[#457B9D]">
                Be one of the first 100 certified learners
              </span>
            </div>
          </div>

          {/* Progressive Disclosure Skills Matrix */}
          {showSkillsMatrix && (
            <div className="pt-5 border-t border-[#CFE3E2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 animate-panel-enter">
              {QUANTUM_SKILLS.map((skill) => {
                const earned = deviceRecord.completedModules.includes(skill.moduleId);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => setSelectedLabId(skill.moduleId)}
                    className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      earned
                        ? 'bg-[#A8DADC]/25 border-[#457B9D]/45 text-[#123A57]'
                        : 'bg-[#F6FBF8] border-[#CFE3E2] text-[#457B9D] hover:border-[#457B9D]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span>Lab {skill.moduleId}</span>
                      {earned && <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D]" />}
                    </div>
                    <div className="text-xs font-semibold text-[#123A57] leading-snug">
                      {skill.name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Search & Track Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex items-center p-1 rounded-xl bg-white/80 border border-[#CFE3E2] self-start">
            {(
              [
                { key: 'all', label: 'All Labs (10)' },
                { key: 'foundations', label: 'Level 2 Core (5)' },
                { key: 'advanced', label: 'Level 3 Advanced (5)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => onChangeTrackFilter(tab.key)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  trackFilter === tab.key
                    ? 'bg-[#123A57] text-white shadow-2xs'
                    : 'text-[#457B9D] hover:text-[#123A57]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#457B9D] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by topic or skill..."
              aria-label="Filter labs"
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#CFE3E2] bg-white/90 text-xs sm:text-sm text-[#123A57] focus:outline-none focus:border-[#457B9D]"
            />
          </div>
        </div>

        {/* Master-Detail Workspace: Lab Grid + Selected Lab Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Grid of Concise Lab Cards (7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredModules.length === 0 ? (
              <div className="sm:col-span-2 qsb-glass rounded-[22px] p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-[#123A57]">
                  No labs match “{searchQuery}”
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    onChangeTrackFilter('all');
                  }}
                  className="text-xs font-semibold text-[#457B9D] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              filteredModules.map((mod, idx) => (
                <LabCard
                  key={mod.id}
                  mod={mod}
                  isPassed={deviceRecord.completedModules.includes(mod.id)}
                  isRevealed={deviceRecord.revealedModules.includes(mod.id)}
                  isSelected={selectedModule.id === mod.id}
                  delayMs={idx * 25}
                  onSelect={(picked) => {
                    setSelectedLabId(picked.id);
                    setShowHintPreview(false);
                  }}
                />
              ))
            )}
          </div>

          {/* Focused Selected Lab Detail Panel (5 cols) */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 qsb-glass rounded-[24px] p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-[#457B9D]">
                <span>
                  {selectedModule.track === 'advanced' ? 'Level 3 · Advanced' : 'Level 2 · Core'}
                </span>
                <span className="inline-flex items-center gap-2 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{selectedModule.duration}</span>
                  <span>·</span>
                  <Cpu className="w-3.5 h-3.5" />
                  <span>{selectedModule.numQubits}Q</span>
                </span>
              </div>

              <h3 className="font-display text-xl font-bold text-[#123A57] leading-snug">
                {selectedModule.title}
              </h3>

              <p className="text-sm text-[#457B9D] leading-relaxed">
                {selectedModule.summary}
              </p>
            </div>

            <div className="rounded-xl bg-[#F6FBF8] border border-[#CFE3E2] p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[#123A57]">
                <Sparkles className="w-3.5 h-3.5 text-[#C7A66A]" />
                <span>Lab Objective</span>
              </div>
              <p className="text-xs text-[#457B9D] leading-relaxed">
                {selectedModule.testPrompt}
              </p>
            </div>

            {/* Progressive Disclosure Steps */}
            <div className="border-t border-[#CFE3E2]/80 pt-4 space-y-3">
              <button
                type="button"
                onClick={() => setShowHintPreview((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-semibold text-[#123A57] hover:text-[#457B9D] cursor-pointer"
              >
                <span>View prerequisite approach &amp; concept</span>
                {showHintPreview ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              {showHintPreview && (
                <div className="rounded-xl bg-white border border-[#CFE3E2] p-3.5 text-xs text-[#457B9D] leading-relaxed space-y-2 animate-panel-enter">
                  <p>{selectedModule.answerExplanation}</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onStartModuleTest(selectedModule)}
                className="qsb-btn-press w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#123A57] hover:bg-[#457B9D] text-white text-sm font-bold cursor-pointer shadow-xs"
              >
                <span>
                  {deviceRecord.completedModules.includes(selectedModule.id)
                    ? 'Re-open Lab in Studio'
                    : 'Open in Circuit Studio'}
                </span>
                <ArrowRight className="w-4 h-4 text-[#C7A66A]" />
              </button>
              <p className="text-[11px] font-mono text-[#457B9D] text-center tabular-nums">
                {weeklyAutograderRuns <= FREE_WEEKLY_AUTOGRADER_LIMIT
                  ? `${weeklyAutograderRuns} of ${FREE_WEEKLY_AUTOGRADER_LIMIT} free runs used this week · Pro = unlimited`
                  : `${weeklyAutograderRuns} runs used this week (${FREE_WEEKLY_AUTOGRADER_LIMIT} free limit) · Pro = unlimited`}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </PageShell>
  );
};
