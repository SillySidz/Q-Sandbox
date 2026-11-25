import React from 'react';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Eye,
  GraduationCap,
  Lock,
  Play,
  School,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { BOOTCAMP_MODULES, BootcampModule } from '../lib/quantumEngine';
import { DeviceBootcampRecord } from '../lib/deviceCredential';

interface BootcampSchoolsBentoProps {
  deviceRecord: DeviceBootcampRecord;
  activeTestModuleId: number | null;
  onStartModuleTest: (mod: BootcampModule) => void;
  onOpenCertificate: () => void;
  onLaunchClassroomDemo: () => void;
}

export const BootcampSchoolsBento: React.FC<BootcampSchoolsBentoProps> = ({
  deviceRecord,
  activeTestModuleId,
  onStartModuleTest,
  onOpenCertificate,
  onLaunchClassroomDemo,
}) => {
  const completedCount = deviceRecord.completedModules.length;
  const totalCount = BOOTCAMP_MODULES.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);
  const allCompleted = completedCount === totalCount && Boolean(deviceRecord.credentialId);

  return (
    <section
      id="bootcamp"
      aria-labelledby="bootcamp-heading"
      className="py-12 sm:py-16 border-b border-[#CFE3E2]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* BENTO CARD A (Left — Verified 5-Lab Bootcamp Assessment Track) */}
          <article className="lg:col-span-7 bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
                  <Award className="w-3.5 h-3.5 text-[#457B9D]" />
                  VERIFIED LAB ASSESSMENT TRACK
                </span>

                <div className="flex items-center gap-2.5 text-xs font-mono tabular-nums text-[#1D3557]">
                  <span>
                    {completedCount}/{totalCount} Tests Passed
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
                Free Self-Paced Quantum Computing Bootcamp for High Schoolers (2026)
              </h2>

              <p className="text-sm text-[#3B5875] leading-relaxed">
                Complete each hands-on circuit challenge in the simulator to unlock verified completion—no self-checking allowed. Stuck on a gate? Press <strong className="text-[#1D3557]">Give Up</strong> inside the test runner to inspect the exact answer and explanation. Pass all 5 tests to earn your unique <strong className="text-[#1D3557]">Device Credential Certificate</strong>.
              </p>

              {/* Verified 5-Module Assessment List */}
              <div className="space-y-2.5 pt-2" role="list" aria-label="5-Lab Quantum Bootcamp Tests">
                {BOOTCAMP_MODULES.map((mod) => {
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
                        {/* Read-only Verified Status Icon (not manually checkable) */}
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
                allCompleted
                  ? 'bg-[#A8DADC]/35 border-[#457B9D]'
                  : 'bg-[#F7FCF9] border-[#CFE3E2]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${
                    allCompleted
                      ? 'bg-[#1D3557] text-white border-[#1D3557]'
                      : 'bg-white text-[#64829E] border-[#CFE3E2]'
                  }`}
                >
                  {allCompleted ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>

                <div className="text-xs space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#1D3557]">
                      {allCompleted
                        ? 'Device Credential Unlocked!'
                        : 'Device Quantum Credential (Locked)'}
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#CFE3E2] text-[#457B9D]">
                      {deviceRecord.deviceId}
                    </span>
                  </div>
                  <p className="text-[#3B5875]">
                    {allCompleted
                      ? `Issued ID: ${deviceRecord.credentialId} · Saved to this device for your portfolio.`
                      : `Pass all 5 circuit tests (${completedCount}/5 done) to generate this device’s verified credential certificate.`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!allCompleted}
                onClick={onOpenCertificate}
                className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  allCompleted
                    ? 'bg-[#1D3557] hover:bg-[#457B9D] text-white cursor-pointer shadow-xs'
                    : 'bg-[#E3F0EF] text-[#64829E] border border-[#CFE3E2] cursor-not-allowed'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>
                  {allCompleted ? 'View Credential Certificate' : `${5 - completedCount} Tests Left`}
                </span>
              </button>
            </div>
          </article>

          {/* BENTO CARD B (Right — Educator & Institutional Track) */}
          <article
            id="schools"
            aria-labelledby="schools-heading"
            className="lg:col-span-5 bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-6"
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
                Designed specifically for quantum computing for high school students and teachers who want intuition before heavy linear algebra. Deploy an instant quantum computing lab for CBSE students on any school computer—no Python setup or cloud queues.
              </p>

              {/* Clean 3-point feature list */}
              <ul className="space-y-3.5 pt-2">
                <li className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7FCF9] border border-[#D6E9E8]">
                  <span className="w-6 h-6 rounded-md bg-[#A8DADC]/50 border border-[#457B9D]/30 text-[#1D3557] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    01
                  </span>
                  <span className="text-xs sm:text-sm text-[#1D3557] leading-relaxed">
                    Host a zero-cost quantum computing workshop for high school students in 45 minutes.
                  </span>
                </li>

                <li className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7FCF9] border border-[#D6E9E8]">
                  <span className="w-6 h-6 rounded-md bg-[#A8DADC]/50 border border-[#457B9D]/30 text-[#1D3557] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    02
                  </span>
                  <span className="text-xs sm:text-sm text-[#1D3557] leading-relaxed">
                    Structured modules tailored for quantum computing for students from Class 9 to 12.
                  </span>
                </li>

                <li className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7FCF9] border border-[#D6E9E8]">
                  <span className="w-6 h-6 rounded-md bg-[#A8DADC]/50 border border-[#457B9D]/30 text-[#1D3557] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    03
                  </span>
                  <span className="text-xs sm:text-sm text-[#1D3557] leading-relaxed">
                    Complete visual scaffolding so beginners learn quantum computing without coding first.
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-[#E3F0EF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#4A6884]">
                <GraduationCap className="w-4 h-4 text-[#457B9D] shrink-0" />
                <span>Separate saved credential per school device</span>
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
        </div>
      </div>
    </section>
  );
};
