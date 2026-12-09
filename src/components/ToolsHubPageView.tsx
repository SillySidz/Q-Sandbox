import React from 'react';
import {
  ArrowRight,
  Code2,
  Cpu,
  FlaskConical,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { BreadcrumbItem } from '../lib/routes';
import { PageShell } from './PageShell';

interface ToolsHubPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
}

export const ToolsHubPageView: React.FC<ToolsHubPageViewProps> = ({
  breadcrumbs,
  onNavigate,
}) => {
  return (
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="Free Browser Quantum Utilities"
      heading="Free Quantum Tools & Calculators"
      subtitle="Test real-world quantum concepts in seconds—check how quantum computers affect password security or convert OpenQASM 2.0 code into live visual circuits."
      primaryAction={{
        label: 'Check Password Quantum Risk',
        href: '/tools/quantum-password-checker',
        onClick: () => onNavigate('/tools/quantum-password-checker'),
      }}
      secondaryAction={{
        label: 'Open OpenQASM Visualizer',
        href: '/tools/openqasm-visualizer',
        onClick: () => onNavigate('/tools/openqasm-visualizer'),
      }}
    >
      <div className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="qsb-glass qsb-card-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5] px-2.5 py-1 rounded-full bg-[#A8DADC]/30 dark:bg-[#142B3E] border border-[#CFE3E2] dark:border-[#233D54]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Post-Quantum Security
                </span>
                <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                  100% Local Math
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Will a Quantum Computer Crack My Password?
              </h2>
              <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Compare classical brute-force vs. Grover’s square-root quantum search across
                password lengths and character sets, and see why RSA-2048 and ECC must move
                to post-quantum cryptography while long random passwords survive.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#CFE3E2]/70 dark:border-[#233D54]">
              <span className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Grover &amp; Shor Risk Estimator
              </span>
              <a
                href="/tools/quantum-password-checker"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tools/quantum-password-checker');
                }}
                className="qsb-btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer"
              >
                <span>Open Password Checker</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>

          <article className="qsb-glass qsb-card-interactive rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5] px-2.5 py-1 rounded-full bg-[#A8DADC]/30 dark:bg-[#142B3E] border border-[#CFE3E2] dark:border-[#233D54]">
                  <Code2 className="w-3.5 h-3.5" />
                  Code to Circuit
                </span>
                <span className="text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                  OpenQASM 2.0
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                OpenQASM 2.0 to Circuit Visualizer
              </h2>
              <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Paste Qiskit or OpenQASM 2.0 quantum code and watch gates, entanglement links,
                3D Bloch sphere coordinates, and 1,000-shot measurement histograms update live—then
                send any circuit straight into Circuit Studio.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#CFE3E2]/70 dark:border-[#233D54]">
              <span className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Live Parser + 3D Bloch Sphere
              </span>
              <a
                href="/tools/openqasm-visualizer"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/tools/openqasm-visualizer');
                }}
                className="qsb-btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-bold cursor-pointer"
              >
                <span>Open OpenQASM Visualizer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        </div>

        <section className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/80 dark:bg-[#0F2030]/90 p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
            <Sparkles className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
            <span>Go Further in QSandbox</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/studio');
              }}
              className="rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8]/70 dark:bg-[#13283B]/80 hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] hover:border-[#C7A66A] p-4 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  <Cpu className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
                  <span>Full 2–4 Qubit Circuit Studio</span>
                </div>
                <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                  Drag gates, step column by column, inspect entanglement, and export OpenQASM.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
            </a>

            <a
              href="/labs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/labs');
              }}
              className="rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8]/70 dark:bg-[#13283B]/80 hover:bg-[#F6FBF8] dark:hover:bg-[#193A52] hover:border-[#C7A66A] p-4 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  <FlaskConical className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8]" />
                  <span>10-Lab Autograded Bootcamp</span>
                </div>
                <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                  Verify Bell states, Quantum Teleportation, and Deutsch-Jozsa oracles step by step.
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
            </a>
          </div>
        </section>
      </div>
    </PageShell>
  );
};
