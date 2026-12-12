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
  evaluateCircuitSteps,
} from '../lib/quantumEngine';
import {
  DeviceBootcampRecord,
  FREE_WEEKLY_AUTOGRADER_LIMIT,
  formatCertificateHolderName,
} from '../lib/deviceCredential';
import { BreadcrumbItem } from '../lib/routes';
import { Breadcrumbs } from './Breadcrumbs';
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

const GATE_PILL_COLOR: Record<string, string> = {
  H: 'bg-pastel-mint text-on-pastel',
  X: 'bg-pastel-coral text-on-pastel',
  Y: 'bg-pastel-peach text-on-pastel',
  Z: 'bg-pastel-lilac text-on-pastel',
  S: 'bg-pastel-sky text-on-pastel',
  T: 'bg-pastel-butter text-on-pastel',
  CNOT: 'bg-pastel-sky text-on-pastel',
  M: 'bg-light-primary-container dark:bg-dark-surface-container-high text-light-on-primary dark:text-dark-on-surface',
};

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

  // Preview evaluation for selected module reference circuit
  const selectedModulePreview = useMemo(() => {
    const refGrid = selectedModule.buildGrid();
    const snaps = evaluateCircuitSteps(refGrid, selectedModule.numQubits);
    const finalSnap = snaps[snaps.length - 1];
    return {
      grid: refGrid,
      probabilities: finalSnap?.probabilities.filter((p) => p.probability > 0.001) || [],
    };
  }, [selectedModule]);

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

  const totalCompleted = deviceRecord.completedModules.length;
  const progressPct = Math.round((totalCompleted / 10) * 100);
  const selectedIsPassed = deviceRecord.completedModules.includes(selectedModule.id);

  return (
    <div className="animate-page-enter">
      {/* Breadcrumb Bar */}
      <div className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface-container-low/40">
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-2.5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
        </div>
      </div>

      {/* 1. Bootcamp Header & Live Credential Progress */}
      <section
        aria-labelledby="labs-heading"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10 space-y-gutter-lg">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-mono-sm uppercase tracking-wider">
                <span className="font-semibold text-light-tertiary dark:text-pastel-peach">
                  10-LAB BOOTCAMP
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="normal-case text-light-secondary dark:text-pastel-mint">
                  Verified in Browser
                </span>
              </div>
              <h1
                id="labs-heading"
                className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
              >
                10-Lab Quantum Engineering Track
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Build and verify 10 real quantum circuits step by step. Pass Labs 1–5 for your Foundations Credential, and all 10 for Advanced.
              </p>
            </div>

            {/* Live Credential Meter */}
            <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <div className="space-y-1.5 min-w-[210px]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Progress
                    </span>
                    <span className="font-mono text-mono-sm text-light-primary dark:text-pastel-mint tabular-nums">
                      {totalCompleted} / 10 Verified
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className="h-full rounded-full bg-pastel-mint transition-all duration-state-change"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
                <span className="font-mono text-mono-sm font-semibold text-light-tertiary dark:text-pastel-butter tabular-nums">
                  Foundations: {completedCore}/5
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSkillsMatrix((v) => !v)}
                  className="min-h-9 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                >
                  <span>Skills Matrix (10)</span>
                  {showSkillsMatrix ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className="min-h-9 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-md hover:opacity-90 active:scale-95 transition-transform cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{hasAnyCredential ? 'View Certificate' : 'Preview Certificate'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Unlocked Credential Links / Sample Metadata */}
          <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-light-on-surface dark:text-dark-on-surface">
                <QrCode className="w-3.5 h-3.5 text-light-tertiary dark:text-pastel-butter" />
                <span>Holder: {certDisplayName}</span>
              </span>
              <span>· ID: {deviceRecord.deviceId}</span>
            </div>

            {hasAnyCredential ? (
              <div className="flex flex-wrap items-center gap-4 font-label text-label-md">
                <a
                  href={linkedInCertUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-light-primary dark:text-pastel-sky hover:underline"
                >
                  <span>Add to LinkedIn</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={handleDownloadTranscript}
                  className="inline-flex items-center gap-1 text-light-primary dark:text-pastel-mint hover:underline cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Download transcript</span>
                </button>
                <button
                  type="button"
                  onClick={handleGiftMockExam}
                  className="inline-flex items-center gap-1 text-light-primary dark:text-pastel-butter hover:underline cursor-pointer"
                >
                  <Gift className="w-3 h-3" />
                  <span>{giftCopied ? 'Mock link copied' : 'Gift mock exam'}</span>
                </button>
              </div>
            ) : (
              <span>Pass Labs 1–5 to unlock verified printable credential</span>
            )}
          </div>

          {/* Progressive Disclosure Skills Matrix */}
          {showSkillsMatrix && (
            <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 animate-panel-enter">
              {QUANTUM_SKILLS.map((skill) => {
                const earned = deviceRecord.completedModules.includes(skill.moduleId);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => setSelectedLabId(skill.moduleId)}
                    className={`text-left p-3 rounded-md border transition-colors cursor-pointer ${
                      earned
                        ? 'bg-pastel-mint/20 border-pastel-mint text-light-on-surface dark:text-pastel-mint'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-sky'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-mono-sm mb-1">
                      <span>Lab {skill.moduleId}</span>
                      {earned && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface leading-snug">
                      {skill.name}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Filter Tabs & Search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist" aria-label="Filter labs">
              {(
                [
                  { key: 'all', label: 'All Labs (10)', activeClass: 'bg-pastel-mint text-on-pastel' },
                  { key: 'foundations', label: 'Level 2 Core (5)', activeClass: 'bg-pastel-sky text-on-pastel' },
                  { key: 'advanced', label: 'Level 3 Advanced (5)', activeClass: 'bg-pastel-lilac text-on-pastel' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={trackFilter === tab.key}
                  onClick={() => onChangeTrackFilter(tab.key)}
                  className={`px-4 py-1.5 rounded-lg font-label text-label-md transition-colors cursor-pointer ${
                    trackFilter === tab.key
                      ? tab.activeClass
                      : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-pastel-sky'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by topic or skill..."
                aria-label="Filter labs"
                className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-pastel-mint"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Asymmetric 12-Column Mission Index & Open-Canvas Inspector */}
      <section
        aria-label="Interactive lab mission workspace"
        className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-section"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT 5 COLS: Hairline-Divided 10-Lab Mission Index */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-sky">
                Select Mission
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Status
              </span>
            </div>

            {filteredModules.length === 0 ? (
              <div className="py-10 text-center space-y-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  No labs match “{searchQuery}”
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    onChangeTrackFilter('all');
                  }}
                  className="font-label text-label-md text-light-primary dark:text-pastel-mint hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-b border-light-outline-variant dark:border-dark-outline-variant">
                {filteredModules.map((mod, idx) => (
                  <LabCard
                    key={mod.id}
                    mod={mod}
                    isPassed={deviceRecord.completedModules.includes(mod.id)}
                    isRevealed={deviceRecord.revealedModules.includes(mod.id)}
                    isSelected={selectedModule.id === mod.id}
                    delayMs={idx * 20}
                    onSelect={(picked) => {
                      setSelectedLabId(picked.id);
                      setShowHintPreview(false);
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT 7 COLS: Open-Canvas Mission Detail & Live Preview */}
          <div className="lg:col-span-7 lg:pl-gutter-xl lg:border-l border-light-outline-variant dark:border-dark-outline-variant space-y-gutter-xl">
            {/* Active Lab Header */}
            <div className="space-y-2 pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-sm font-semibold uppercase tracking-wider text-light-secondary dark:text-pastel-sky">
                  LAB {String(selectedModule.id).padStart(2, '0')} ·{' '}
                  {selectedModule.track === 'advanced' ? 'LEVEL 3 ADVANCED' : 'LEVEL 2 CORE'}
                </span>
                <div className="flex items-center gap-3 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {selectedModule.duration}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5" />
                    {selectedModule.numQubits}Q
                  </span>
                  <span className={selectedIsPassed ? 'text-light-primary dark:text-pastel-mint font-semibold' : ''}>
                    {selectedIsPassed ? 'Verified ✓' : 'Ready'}
                  </span>
                </div>
              </div>

              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {selectedModule.title}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selectedModule.summary}
              </p>
            </div>

            {/* Target Circuit Wire Strip Preview */}
            <div className="space-y-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-butter">
                  Lab Objective
                </span>
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                  {selectedModule.skillTag}
                </span>
              </div>

              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {selectedModule.testPrompt}
              </p>

              {/* Wire Diagram of Target Topology */}
              <div className="space-y-3 py-3 border-y border-light-outline-variant dark:border-dark-outline-variant">
                {Array.from({ length: Math.min(3, selectedModule.numQubits) }, (_, q) => (
                  <div key={q} className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-pastel-sky w-12 shrink-0">
                      q[{q}]
                    </span>
                    <div className="relative flex-1 h-9 flex items-center gap-2 overflow-x-auto">
                      <div className="absolute inset-x-0 top-1/2 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
                      {selectedModulePreview.grid[q]?.slice(0, 6).map((cell, sIdx) =>
                        cell ? (
                          <span
                            key={sIdx}
                            className={`relative z-10 w-8 h-8 rounded-md font-mono text-mono-sm font-bold flex items-center justify-center shrink-0 ${
                              GATE_PILL_COLOR[cell.type] || 'bg-pastel-mint text-on-pastel'
                            }`}
                          >
                            {cell.type === 'CNOT' ? '●' : cell.type}
                          </span>
                        ) : (
                          <span key={sIdx} className="w-6 shrink-0" />
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Progressive Disclosure Concept Hint */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowHintPreview((v) => !v)}
                className="w-full flex items-center justify-between font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:underline cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-light-tertiary dark:text-pastel-butter" />
                  <span>View prerequisite approach &amp; concept</span>
                </span>
                {showHintPreview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showHintPreview && (
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pl-4 border-l-2 border-pastel-butter animate-panel-enter">
                  {selectedModule.answerExplanation}
                </p>
              )}
            </div>

            {/* Expected Outcome Histogram Bars */}
            <div className="space-y-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-pastel-sky">
                  Expected State Distribution
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {weeklyAutograderRuns <= FREE_WEEKLY_AUTOGRADER_LIMIT
                    ? `${weeklyAutograderRuns}/${FREE_WEEKLY_AUTOGRADER_LIMIT} free runs`
                    : `${weeklyAutograderRuns} runs`} · Pro = unlimited
                </span>
              </div>

              <div className="space-y-2 tabular-nums">
                {selectedModulePreview.probabilities.slice(0, 4).map((item, i) => {
                  const pct = Math.round(item.probability * 100);
                  const barColors = ['bg-pastel-mint', 'bg-pastel-sky', 'bg-pastel-lilac', 'bg-pastel-butter'];
                  return (
                    <div key={item.label} className="grid grid-cols-[54px_1fr_44px] items-center gap-3">
                      <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                        {item.label}
                      </span>
                      <div className="h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColors[i % barColors.length]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="font-mono text-mono-sm text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {pct}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA: Launch Lab inside Circuit Studio */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onStartModuleTest(selectedModule)}
                className="min-h-[46px] w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-lg hover:opacity-90 active:scale-[0.99] transition-transform cursor-pointer"
              >
                <span>
                  {selectedIsPassed ? 'Re-open Lab in Circuit Studio' : 'Open in Circuit Studio'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
