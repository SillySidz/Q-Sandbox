import React, { useState } from 'react';
import {
  Award,
  Check,
  Download,
  Edit3,
  ExternalLink,
  Gift,
  Printer,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  DeviceBootcampRecord,
  formatCertificateHolderName,
} from '../lib/deviceCredential';
import { BOOTCAMP_MODULES } from '../lib/quantumEngine';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: DeviceBootcampRecord;
  onUpdateHolderName: (name: string) => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  record,
  onUpdateHolderName,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(record.holderName);
  const [giftCopied, setGiftCopied] = useState(false);

  if (!isOpen) return null;

  const isUnlocked = Boolean(record.credentialId || record.advancedCredentialId);
  const displayHolderName = formatCertificateHolderName(record.holderName);

  const handlePrint = () => {
    window.print();
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim() || 'Quantum Explorer';
    onUpdateHolderName(cleaned);
    setDraftName(cleaned);
    setIsEditingName(false);
  };

  const hasAdvancedHonors =
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((id) =>
      record.completedModules.includes(id)
    ) && Boolean(record.advancedCredentialId);

  const issuedDate = (
    hasAdvancedHonors ? record.advancedIssuedAt : record.credentialIssuedAt
  )
    ? new Date(
        (hasAdvancedHonors
          ? record.advancedIssuedAt
          : record.credentialIssuedAt) as string
      ).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1D3557]/60 dark:bg-[#050C14]/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
    >
      <div className="bg-[#F1FAEE] dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Top Control Bar */}
        <div className="p-4 bg-white dark:bg-[#0F2030] border-b border-[#CFE3E2] dark:border-[#233D54] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#457B9D] dark:text-[#7FD1D8]" />
            <div>
              <span
                id="certificate-modal-title"
                className="font-display font-bold text-[#1D3557] dark:text-[#EBF5F7] text-sm block"
              >
                {hasAdvancedHonors
                  ? 'Verified 10-Lab Advanced Quantum Honors Credential'
                  : 'Verified Device Quantum Credential'}
              </span>
              <span className="text-[11px] font-mono text-[#4A6884] dark:text-[#9CC3D5]">
                Device Token: {record.deviceId}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditingName ? (
              <button
                type="button"
                onClick={() => {
                  setDraftName(record.holderName);
                  setIsEditingName(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7FCF9] dark:bg-[#13283B] hover:bg-[#A8DADC]/30 dark:hover:bg-[#193A52] text-[#1D3557] dark:text-[#EBF5F7] border border-[#CFE3E2] dark:border-[#233D54] rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <span>Personalize Name</span>
              </button>
            ) : (
              <form onSubmit={handleSaveName} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={48}
                  placeholder="Enter full name"
                  className="px-2.5 py-1 text-xs rounded-lg border border-[#457B9D] dark:border-[#7FD1D8] bg-white dark:bg-[#0B1826] text-[#1D3557] dark:text-[#EBF5F7] focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#457B9D] dark:bg-[#2F6F95] text-white text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1D3557] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate modal"
              className="text-[#4A6884] dark:text-[#9CC3D5] hover:text-[#1D3557] dark:hover:text-[#EBF5F7] p-1.5 rounded-lg hover:bg-[#F1FAEE] dark:hover:bg-[#193A52] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Printable Canvas */}
        <div className="p-5 sm:p-8 overflow-y-auto flex items-center justify-center bg-[#E7F4EB]/70 dark:bg-[#08131E] print:bg-white">
          <div className="bg-white dark:bg-[#0F2030] print:bg-white border-[6px] border-double border-[#457B9D] dark:border-[#DFBF84]/80 rounded-xl p-6 sm:p-10 max-w-2xl w-full shadow-md text-center space-y-5 relative overflow-hidden">
            {/* Subtle watermark crest + SAMPLE watermark when locked */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] dark:opacity-[0.06] pointer-events-none">
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt=""
                className="w-80"
              />
            </div>

            {!isUnlocked && (
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
              >
                <span className="font-display text-6xl font-extrabold tracking-[0.26em] text-[#123A57]/[0.06] dark:text-[#EBF5F7]/[0.06] -rotate-12">
                  SAMPLE
                </span>
              </div>
            )}

            {/* Header */}
            <div className="relative space-y-1.5">
              <img
                src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
                alt="Q-Sandbox Logo"
                className="h-11 mx-auto object-contain rounded-lg dark:bg-white/95 dark:px-2 dark:py-0.5"
              />
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-widest text-[#457B9D] dark:text-[#7FD1D8] uppercase font-bold pt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E63946] dark:bg-[#F26D78]" aria-hidden="true" />
                <span>
                  {hasAdvancedHonors
                    ? 'VERIFIED 10-LAB ADVANCED QUANTUM HONORS'
                    : 'VERIFIED 5-LAB BOOTCAMP CREDENTIAL'}
                </span>
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1D3557] dark:text-[#EBF5F7] print:text-[#1D3557] tracking-tight">
                {hasAdvancedHonors
                  ? 'Certificate of Advanced Quantum Engineering'
                  : 'Certificate of Quantum Mastery'}
              </h2>
            </div>

            <p className="relative text-xs text-[#4A6884] dark:text-[#9CC3D5] italic">
              This officially certifies that this workstation’s verified learner
            </p>

            {/* Recipient Name */}
            <div className="relative py-1.5 border-b-2 border-[#A8DADC] dark:border-[#7FD1D8]/50 max-w-md mx-auto">
              <span className="font-display text-2xl sm:text-3xl font-bold text-[#1D3557] dark:text-[#EBF5F7] print:text-[#1D3557]">
                {displayHolderName}
              </span>
              {!isUnlocked && (
                <span className="block text-[11px] font-mono text-[#457B9D] dark:text-[#9CC3D5] mt-1">
                  Unlocks at Level 8
                </span>
              )}
            </div>

            <p className="relative text-xs sm:text-sm text-[#3B5875] dark:text-[#9CC3D5] max-w-lg mx-auto leading-relaxed">
              {hasAdvancedHonors ? (
                <>
                  has successfully built, executed, and verified all ten live quantum circuit assessments—spanning{' '}
                  <strong className="text-[#1D3557] dark:text-[#EBF5F7]">
                    Superposition, Phase Kickback, Bell &amp; GHZ Entanglement, Teleportation, Deutsch-Jozsa Oracles, Superdense Coding, 3-CNOT Swap Routing, Error Syndromes, and 4-Qubit Repeater Swapping
                  </strong>{' '}
                  inside the Q-Sandbox browser statevector laboratory.
                </>
              ) : (
                <>
                  has successfully built, executed, and verified all five foundational quantum circuit assessments—spanning{' '}
                  <strong className="text-[#1D3557] dark:text-[#EBF5F7]">
                    Hadamard Superposition, Phase Interference, Bell-State Entanglement, Quantum Teleportation, and 3-Qubit GHZ Algorithms
                  </strong>{' '}
                  inside the Q-Sandbox browser statevector laboratory.
                </>
              )}
            </p>

            {/* Credential Verification Stats */}
            <div className="relative grid grid-cols-3 gap-3 py-3 px-4 text-xs border border-[#CFE3E2] dark:border-[#233D54] bg-[#F7FCF9] dark:bg-[#0B1826] rounded-xl">
              <div>
                <span className="text-[#4A6884] dark:text-[#9CC3D5] block text-[10px] uppercase font-mono font-bold">
                  Lab Tests Passed
                </span>
                <span className="font-bold text-[#1D3557] dark:text-[#EBF5F7] font-mono tabular-nums">
                  {hasAdvancedHonors
                    ? '10 / 10 Honors'
                    : `${record.completedModules.length} / 10 (${Math.min(5, record.completedModules.length)}/5 Core)`}
                </span>
              </div>
              <div className="border-x border-[#CFE3E2] dark:border-[#233D54]">
                <span className="text-[#4A6884] dark:text-[#9CC3D5] block text-[10px] uppercase font-mono font-bold">
                  Device Credential ID
                </span>
                <span className="font-bold text-[#457B9D] dark:text-[#7FD1D8] font-mono inline-flex items-center justify-center gap-1.5 flex-wrap">
                  <span>
                    {(hasAdvancedHonors
                      ? record.advancedCredentialId
                      : record.credentialId) || 'PENDING'}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-normal text-[#4A6884] dark:text-[#9CC3D5]">
                    <QrCode className="w-3 h-3 text-[#C7A66A] dark:text-[#DFBF84]" />
                    <span>Verify anytime</span>
                  </span>
                </span>
              </div>
              <div>
                <span className="text-[#4A6884] dark:text-[#9CC3D5] block text-[10px] uppercase font-mono font-bold">
                  Date Issued
                </span>
                <span className="font-bold text-[#1D3557] dark:text-[#EBF5F7]">{issuedDate}</span>
              </div>
            </div>

            {/* Footer Verification Seal */}
            <div className="relative pt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 items-end text-xs">
              <div className="border-t border-[#CFE3E2] dark:border-[#233D54] pt-2 text-left">
                <span className="font-display font-bold text-sm text-[#1D3557] dark:text-[#EBF5F7] block">
                  Q-Sandbox Statevector Verifier
                </span>
                <span className="text-[10px] font-mono text-[#4A6884] dark:text-[#9CC3D5] uppercase tracking-wider block">
                  Automated Circuit Assessment · Issued once · verified forever · free retake
                </span>
              </div>

              <div className="flex items-center sm:justify-end gap-2 text-[#457B9D] dark:text-[#7FD1D8]">
                <ShieldCheck className="w-5 h-5 text-[#457B9D] dark:text-[#7FD1D8]" />
                <div className="text-left">
                  <span className="font-mono text-[10px] font-bold uppercase text-[#1D3557] dark:text-[#EBF5F7] block">
                    Device Signature
                  </span>
                  <span className="font-mono text-[11px] text-[#457B9D] dark:text-[#9CC3D5]">
                    {record.deviceId}
                  </span>
                </div>
              </div>
            </div>

            {isUnlocked && (
              <div className="relative pt-3 border-t border-[#CFE3E2] dark:border-[#233D54] flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
                <a
                  href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
                    hasAdvancedHonors
                      ? 'Certificate of Advanced Quantum Engineering'
                      : 'Certificate of Quantum Mastery'
                  )}&organizationName=${encodeURIComponent('QSandbox')}&certId=${encodeURIComponent(
                    (hasAdvancedHonors ? record.advancedCredentialId : record.credentialId) ||
                      record.deviceId
                  )}&certUrl=${encodeURIComponent('https://qsandbox.in/labs')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#1D3557] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8]"
                >
                  <span>Add to LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const passedLines = BOOTCAMP_MODULES.filter((m) =>
                      record.completedModules.includes(m.id)
                    )
                      .map((m) => `  - [PASS] Lab ${m.id}: ${m.title}`)
                      .join('\n');
                    const text = [
                      'QSANDBOX — VERIFIED TRANSCRIPT',
                      `Recipient: ${displayHolderName}`,
                      `Device ID: ${record.deviceId}`,
                      `Credential ID: ${
                        (hasAdvancedHonors
                          ? record.advancedCredentialId
                          : record.credentialId) || 'PENDING'
                      }`,
                      `Date Issued: ${issuedDate}`,
                      '',
                      'Completed Labs:',
                      passedLines,
                    ].join('\n');
                    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `QSandbox-Transcript-${record.deviceId}.txt`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex items-center gap-1 text-[#1D3557] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />
                  <span>Download transcript</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const shareUrl = `${
                      typeof window !== 'undefined'
                        ? window.location.origin
                        : 'https://qsandbox.in'
                    }/learn?sample=level3`;
                    try {
                      await navigator.clipboard.writeText(shareUrl);
                    } catch {
                      // ignore clipboard restrictions
                    }
                    setGiftCopied(true);
                    window.setTimeout(() => setGiftCopied(false), 2600);
                  }}
                  className="inline-flex items-center gap-1 text-[#1D3557] dark:text-[#EBF5F7] hover:text-[#457B9D] dark:hover:text-[#7FD1D8] cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                  <span>
                    {giftCopied ? 'Mock exam link copied' : 'Gift a classmate a free mock exam'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
