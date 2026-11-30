import React, { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  Eye,
  GraduationCap,
  Lock,
  Play,
  School,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  BOOTCAMP_MODULES,
  BootcampModule,
  QUANTUM_SKILLS,
} from '../lib/quantumEngine';
import { DeviceBootcampRecord } from '../lib/deviceCredential';

interface BootcampSchoolsBentoProps {
  deviceRecord: DeviceBootcampRecord;
  activeTestModuleId: number | null;
  trackFilter?: 'all' | 'foundations' | 'advanced';
  onChangeTrackFilter?: (next: 'all' | 'foundations' | 'advanced') => void;
  onStartModuleTest: (mod: BootcampModule) => void;
  onOpenCertificate: () => void;
  onLaunchClassroomDemo: () => void;
  onNavigate?: (path: string) => void;
}

export const BootcampSchoolsBento: React.FC<BootcampSchoolsBentoProps> = ({
  deviceRecord,
  activeTestModuleId,
  trackFilter: controlledTrackFilter,
  onChangeTrackFilter,
  onStartModuleTest,
  onOpenCertificate,
  onLaunchClassroomDemo,
  onNavigate,
}) => {
  const [internalTrackFilter, setInternalTrackFilter] = useState<
    'all' | 'foundations' | 'advanced'
  >('all');
  const trackFilter = controlledTrackFilter ?? internalTrackFilter;
  const setTrackFilter = (next: 'all' | 'foundations' | 'advanced') => {
    setInternalTrackFilter(next);
    if (onChangeTrackFilter) onChangeTrackFilter(next);
  };

  const completedCount = deviceRecord.completedModules.length;
  const totalCount = BOOTCAMP_MODULES.length;
  const foundationsDoneCount = [1, 2, 3, 4, 5].filter((id) =>
    deviceRecord.completedModules.includes(id)
  ).length;
  const advancedDoneCount = [6, 7, 8, 9, 10].filter((id) =>
    deviceRecord.completedModules.includes(id)
  ).length;

  const progressPct = Math.round((completedCount / totalCount) * 100);
  const foundationsUnlocked =
    foundationsDoneCount === 5 && Boolean(deviceRecord.credentialId);
  const advancedUnlocked =
    advancedDoneCount === 5 &&
    foundationsDoneCount === 5 &&
    Boolean(deviceRecord.advancedCredentialId);

  const visibleModules = BOOTCAMP_MODULES.filter((mod) =>
    trackFilter === 'all' ? true : mod.track === trackFilter
  );

  return (
    <section
      id="bootcamp"
      aria-labelledby="bootcamp-heading"
      className="py-12 sm:py-16 border-b border-[#CFE3E2]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* BENTO CARD A (Left — Verified 10-Lab Bootcamp Assessment Track) */}
          <article className="lg:col-span-7 bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
                  <Award className="w-3.5 h-3.5 text-[#457B9D]" />
                  LEVELS 2 &amp; 3 · VERIFIED 10-LAB BOOTCAMP
                </span>

                <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums text-[#1D3557]">
                  <span>
                    {completedCount}/{totalCount} Labs Verified
                  </span>
                  <div className="w-20 h-2 bg-[#F1FAEE] border border-[#CFE3E2] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#A8DADC] to-[#457B9D] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <h2
                id="bootcamp-heading"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1D3557] leading-snug"
              >
                Level 2 Core Foundations &amp; Level 3 Advanced Quantum Algorithms
              </h2>

              <p className="text-sm text-[#3B5875] leading-relaxed">
                Complete hands-on circuit challenges directly inside the simulator. Pass <strong className="text-[#1D3557]">Level 2 (Modules 1–5)</strong> to unlock your Foundations Credential, then master <strong className="text-[#1D3557]">Level 3 (Modules 6–10)</strong>—Deutsch-Jozsa, Superdense Coding, CNOT Swap Routing, Error Syndromes &amp; 4-Qubit Quantum Repeaters—for Advanced Honors.
              </p>

              {onNavigate && (
                <div className="p-3 rounded-xl bg-[#F7FCF9] border border-[#DCECEB] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#3B5875]">
                    Never heard of qubits, superposition, or circuits before? Start at <strong className="text-[#1D3557]">Level 1</strong> first.
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/basics/quantum-from-zero')}
                    className="font-semibold text-[#457B9D] hover:text-[#1D3557] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Open Level 1: Complete Basics &rarr;
                  </button>
                </div>
              )}

              {/* Track Tabs */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setTrackFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    trackFilter === 'all'
                      ? 'bg-[#1D3557] text-white'
                      : 'bg-[#F7FCF9] text-[#3B5875] border border-[#CFE3E2] hover:border-[#457B9D]'
                  }`}
                >
                  All 10 Labs ({completedCount}/10)
                </button>
                <button
                  type="button"
                  onClick={() => setTrackFilter('foundations')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    trackFilter === 'foundations'
                      ? 'bg-[#1D3557] text-white'
                      : 'bg-[#F7FCF9] text-[#3B5875] border border-[#CFE3E2] hover:border-[#457B9D]'
                  }`}
                >
                  Level 2 · Core 1–5 ({foundationsDoneCount}/5)
                </button>
                <button
                  type="button"
                  onClick={() => setTrackFilter('advanced')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    trackFilter === 'advanced'
                      ? 'bg-[#1D3557] text-white'
                      : 'bg-[#F7FCF9] text-[#3B5875] border border-[#CFE3E2] hover:border-[#457B9D]'
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-[#457B9D]" />
                  <span>Level 3 · Advanced 6–10 ({advancedDoneCount}/5)</span>
                </button>
              </div>

              {/* Verified Module Assessment List */}
              <div className="space-y-2.5 pt-1" role="list" aria-label="10-Lab Quantum Bootcamp Tests">
                {visibleModules.map((mod) => {
                  const isPassed = deviceRecord.completedModules.includes(mod.id);
                  const isAnswerViewed =
                    !isPassed && deviceRecord.revealedModules.includes(mod.id);
                  const isTestingNow = activeTestModuleId === mod.id;

                  return (
                    <div
                      key={mod.id}
                      role="listitem"
                      className={`group rounded-xl border transition-all p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isTestingNow
                          ? 'border-[#457B9D] bg-[#A8DADC]/30 ring-1 ring-[#457B9D]/30'
                          : isPassed
                          ? 'border-[#457B9D]/45 bg-[#F4FBF6]'
                          : 'border-[#DCECEB] bg-[#F7FCF9] hover:border-[#457B9D]/60 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className="mt-0.5 shrink-0"
                          title={
                            isPassed
                              ? 'Verified complete via circuit simulator'
                              : isAnswerViewed
                              ? 'Answer viewed — build & verify circuit to complete'
                              : 'Pass circuit test to mark complete'
                          }
                        >
                          {isPassed ? (
                            <CheckCircle2 className="w-5 h-5 text-[#457B9D]" />
                          ) : isAnswerViewed ? (
                            <Eye className="w-5 h-5 text-[#E63946]/80" />
                          ) : (
                            <Target className="w-5 h-5 text-[#9DC1C4]" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs sm:text-sm font-semibold text-[#1D3557]">
                              {mod.title}
                            </span>

                            <span className="text-[11px] font-mono text-[#457B9D]">
                              {mod.track === 'advanced' ? 'Level 3 · Advanced' : 'Level 2 · Core'} · {mod.numQubits}Q
                            </span>

                            {isPassed ? (
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#A8DADC]/55 text-[#1D3557] border border-[#457B9D]/30">
                                Passed ✓
                              </span>
                            ) : isAnswerViewed ? (
                              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#E63946]/10 text-[#E63946] border border-[#E63946]/25">
                                Answer Revealed
                              </span>
                            ) : (
                              <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-white border border-[#CFE3E2] text-[#457B9D] font-semibold">
                                {mod.duration}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#4A6884] mt-0.5 leading-snug">
                            {mod.testPrompt}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onStartModuleTest(mod)}
                        className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-center ${
                          isTestingNow
                            ? 'bg-[#1D3557] text-white'
                            : isPassed
                            ? 'bg-white hover:bg-[#A8DADC]/40 text-[#1D3557] border border-[#457B9D]/40'
                            : 'bg-[#457B9D] hover:bg-[#1D3557] text-white'
                        }`}
                      >
                        <Play className="w-3 h-3" />
                        <span>
                          {isTestingNow
                            ? 'Testing Now'
                            : isPassed
                            ? 'Retake Test'
                            : 'Start Lab Test'}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Device Credential Certificate Footer Panel */}
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                foundationsUnlocked
                  ? 'bg-[#A8DADC]/35 border-[#457B9D]'
                  : 'bg-[#F7FCF9] border-[#CFE3E2]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                    foundationsUnlocked
                      ? 'bg-[#1D3557] text-white border-[#1D3557]'
                      : 'bg-white text-[#64829E] border-[#CFE3E2]'
                  }`}
                >
                  {foundationsUnlocked ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>

                <div className="text-xs space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#1D3557]">
                      {advancedUnlocked
                        ? '10-Lab Advanced Quantum Honors Unlocked!'
                        : foundationsUnlocked
                        ? 'Foundations Device Credential Unlocked!'
                        : 'Device Quantum Credential (Locked)'}
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#CFE3E2] text-[#457B9D]">
                      {deviceRecord.deviceId}
                    </span>
                  </div>
                  <p className="text-[#3B5875]">
                    {advancedUnlocked
                      ? `Honors ID: ${deviceRecord.advancedCredentialId} · All 10 Foundations & Advanced Labs passed.`
                      : foundationsUnlocked
                      ? `Issued ID: ${deviceRecord.credentialId} · Pass Advanced Labs 6–10 (${advancedDoneCount}/5 done) to upgrade to Advanced Honors.`
                      : `Pass Foundations Labs 1–5 (${foundationsDoneCount}/5 done) to unlock your Device Credential Certificate.`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!foundationsUnlocked}
                onClick={onOpenCertificate}
                className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  foundationsUnlocked
                    ? 'bg-[#1D3557] hover:bg-[#457B9D] text-white cursor-pointer shadow-xs'
                    : 'bg-[#E3F0EF] text-[#64829E] border border-[#CFE3E2] cursor-not-allowed'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>
                  {foundationsUnlocked
                    ? 'View Credential Certificate'
                    : `${5 - foundationsDoneCount} Foundations Left`}
                </span>
              </button>
            </div>
          </article>

          {/* BENTO CARD B (Right — Educator Infrastructure + Quantum Skills Mastery) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <article
              id="schools"
              aria-labelledby="schools-heading"
              className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
                  <School className="w-3.5 h-3.5 text-[#457B9D]" />
                  CLASSROOM-READY INFRASTRUCTURE
                </span>

                <h2
                  id="schools-heading"
                  className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1D3557] leading-snug"
                >
                  Quantum Computing for Schools &amp; Turnkey Workshops
                </h2>

                <p className="text-sm text-[#3B5875] leading-relaxed">
                  Designed for quantum computing for high school students and teachers who want visual physics intuition before heavy linear algebra. Deploy a zero-install quantum computing lab for CBSE students from Class 9 to 12.
                </p>

                <ul className="space-y-3 pt-1">
                  <li className="flex items-start gap-3 p-3 rounded-xl bg-[#F7FCF9] border border-[#D6E9E8]">
                    <span className="w-6 h-6 rounded-md bg-[#A8DADC]/50 border border-[#457B9D]/30 text-[#1D3557] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      01
                    </span>
                    <span className="text-xs text-[#1D3557] leading-relaxed">
                      Host a zero-cost quantum computing workshop for high school students in 45 minutes.
                    </span>
                  </li>

                  <li className="flex items-start gap-3 p-3 rounded-xl bg-[#F7FCF9] border border-[#D6E9E8]">
                    <span className="w-6 h-6 rounded-md bg-[#A8DADC]/50 border border-[#457B9D]/30 text-[#1D3557] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      02
                    </span>
                    <span className="text-xs text-[#1D3557] leading-relaxed">
                      Progress seamlessly from 5 Foundations labs into 5 university-grade algorithm &amp; error-syndrome challenges.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E3F0EF] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#4A6884]">
                  <GraduationCap className="w-4 h-4 text-[#457B9D] shrink-0" />
                  <span>Verified per-device progress</span>
                </div>

                <button
                  type="button"
                  onClick={onLaunchClassroomDemo}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#457B9D] hover:bg-[#1D3557] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-2xs"
                >
                  <span>Launch 45-Min Class Demo</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            {/* Quantum Skills Mastery Matrix */}
            <article className="flex-1 bg-white border border-[#CFE3E2] rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
                    <Cpu className="w-3.5 h-3.5 text-[#457B9D]" />
                    QUANTUM ENGINEERING SKILLS MATRIX
                  </span>
                  <span className="text-[11px] font-mono font-bold text-[#1D3557]">
                    {completedCount}/10 Skills
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {QUANTUM_SKILLS.map((skill) => {
                    const earned = deviceRecord.completedModules.includes(skill.moduleId);
                    const mod = BOOTCAMP_MODULES.find((m) => m.id === skill.moduleId);
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => mod && onStartModuleTest(mod)}
                        className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                          earned
                            ? 'bg-[#F4FBF6] border-[#457B9D]/45'
                            : 'bg-[#F7FCF9] border-[#DCECEB] hover:border-[#457B9D]/60 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#457B9D] font-semibold">
                            {skill.domain} · Lab {skill.moduleId}
                          </span>
                          {earned ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#457B9D] shrink-0" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-[#CFE3E2] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#1D3557] mt-1 leading-snug">
                          {skill.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('/careers/quantum-computing-futures')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F7FCF9] hover:bg-[#A8DADC]/30 border border-[#CFE3E2] hover:border-[#457B9D] text-xs font-semibold text-[#1D3557] flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[#457B9D]" />
                    <span>See Where These Skills Lead: Quantum Careers &amp; Newsletter</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#457B9D]" />
                </button>
              )}
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
