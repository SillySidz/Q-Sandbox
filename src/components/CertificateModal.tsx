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
  createDefaultUserName,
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
    const cleaned = draftName.trim() || record.holderName || createDefaultUserName();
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
      className="fixed inset-0 z-50 bg-light-primary/60 dark:bg-dark-surface-container-lowest/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-modal-title"
    >
      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Top Control Bar */}
        <div className="p-4 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-pastel-butter text-on-pastel flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </span>
            <div>
              <span
                id="certificate-modal-title"
                className="font-headline font-bold text-light-on-surface dark:text-dark-on-surface text-sm block"
              >
                {hasAdvancedHonors
                  ? 'Verified 10-Lab Advanced Quantum Honors Credential'
                  : 'Verified Device Quantum Credential'}
              </span>
              <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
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
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container hover:border-pastel-mint text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-lg font-label text-label-md font-semibold cursor-pointer transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5 text-light-secondary dark:text-pastel-sky" />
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
                  className="px-3 py-1 text-xs rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface focus:outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-pastel-mint text-on-pastel text-xs font-bold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-light-primary dark:bg-pastel-mint text-white dark:text-on-pastel rounded-lg font-label text-label-md font-bold cursor-pointer hover:brightness-95 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate modal"
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface p-1.5 rounded-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Printable Canvas */}
        <div className="p-5 sm:p-8 overflow-y-auto flex items-center justify-center bg-light-surface-container-low dark:bg-dark-surface print:bg-white">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low print:bg-white border-[6px] border-double border-light-secondary dark:border-pastel-butter/70 rounded-xl p-6 sm:p-10 max-w-2xl w-full shadow-md text-center space-y-5 relative overflow-hidden">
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
                <span className="font-headline text-6xl font-extrabold tracking-[0.26em] text-light-primary/[0.06] dark:text-dark-on-surface/[0.06] -rotate-12">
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
              <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm tracking-widest text-light-secondary dark:text-pastel-mint uppercase font-bold pt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-pastel-coral" aria-hidden="true" />
                <span>
                  {hasAdvancedHonors
                    ? 'VERIFIED 10-LAB ADVANCED QUANTUM HONORS'
                    : 'VERIFIED 5-LAB BOOTCAMP CREDENTIAL'}
                </span>
              </span>
              <h2 className="font-headline text-2xl sm:text-3xl font-bold text-light-on-surface dark:text-dark-on-surface print:text-light-primary tracking-tight">
                {hasAdvancedHonors
                  ? 'Certificate of Advanced Quantum Engineering'
                  : 'Certificate of Quantum Mastery'}
              </h2>
            </div>

            <p className="relative font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant italic">
              This officially certifies that this workstation’s verified learner
            </p>

            {/* Recipient Name */}
            <div className="relative py-1.5 border-b-2 border-pastel-mint max-w-md mx-auto">
              <span className="font-headline text-2xl sm:text-3xl font-bold text-light-on-surface dark:text-dark-on-surface print:text-light-primary">
                {displayHolderName}
              </span>
              {!isUnlocked && (
                <span className="block font-mono text-mono-sm text-light-secondary dark:text-pastel-mint mt-1">
                  Unlocks upon completing Labs 1–5
                </span>
              )}
            </div>

            <p className="relative font-body text-xs sm:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg mx-auto leading-relaxed">
              {hasAdvancedHonors ? (
                <>
                  has successfully built, executed, and verified all ten live quantum circuit
                  assessments—spanning{' '}
                  <strong className="text-light-on-surface dark:text-dark-on-surface">
                    Superposition, Phase Kickback, Bell &amp; GHZ Entanglement, Teleportation,
                    Deutsch-Jozsa Oracles, Superdense Coding, 3-CNOT Swap Routing, Error
                    Syndromes, and 4-Qubit Repeater Swapping
                  </strong>{' '}
                  inside the Q-Sandbox browser statevector laboratory.
                </>
              ) : (
                <>
                  has successfully built, executed, and verified all five foundational quantum
                  circuit assessments—spanning{' '}
                  <strong className="text-light-on-surface dark:text-dark-on-surface">
                    Hadamard Superposition, Phase Interference, Bell-State Entanglement, Quantum
                    Teleportation, and 3-Qubit GHZ Algorithms
                  </strong>{' '}
                  inside the Q-Sandbox browser statevector laboratory.
                </>
              )}
            </p>

            {/* Credential Verification Stats */}
            <div className="relative grid grid-cols-3 gap-3 py-3 px-4 text-xs border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface rounded-xl">
              <div>
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant block text-[10px] uppercase font-mono font-bold">
                  Lab Tests Passed
                </span>
                <span className="font-bold text-light-on-surface dark:text-dark-on-surface font-mono tabular-nums">
                  {hasAdvancedHonors
                    ? '10 / 10 Honors'
                    : `${record.completedModules.length} / 10 (${Math.min(
                        5,
                        record.completedModules.length
                      )}/5 Core)`}
                </span>
              </div>
              <div className="border-x border-light-outline-variant dark:border-dark-outline-variant">
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant block text-[10px] uppercase font-mono font-bold">
                  Device Credential ID
                </span>
                <span className="font-bold text-light-secondary dark:text-pastel-mint font-mono inline-flex items-center justify-center gap-1.5 flex-wrap">
                  <span>
                    {(hasAdvancedHonors
                      ? record.advancedCredentialId
                      : record.credentialId) || 'PENDING'}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <QrCode className="w-3 h-3 text-pastel-butter" />
                    <span>Verify anytime</span>
                  </span>
                </span>
              </div>
              <div>
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant block text-[10px] uppercase font-mono font-bold">
                  Date Issued
                </span>
                <span className="font-bold text-light-on-surface dark:text-dark-on-surface">
                  {issuedDate}
                </span>
              </div>
            </div>

            {/* Footer Verification Seal */}
            <div className="relative pt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 items-end text-xs">
              <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-2 text-left">
                <span className="font-headline font-bold text-sm text-light-on-surface dark:text-dark-on-surface block">
                  Q-Sandbox Statevector Verifier
                </span>
                <span className="text-[10px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider block">
                  Automated Circuit Assessment · Issued once · verified forever
                </span>
              </div>

              <div className="flex items-center sm:justify-end gap-2 text-light-secondary dark:text-pastel-mint">
                <ShieldCheck className="w-5 h-5" />
                <div className="text-left">
                  <span className="font-mono text-[10px] font-bold uppercase text-light-on-surface dark:text-dark-on-surface block">
                    Device Signature
                  </span>
                  <span className="font-mono text-[11px] text-light-secondary dark:text-pastel-mint">
                    {record.deviceId}
                  </span>
                </div>
              </div>
            </div>

            {isUnlocked && (
              <div className="relative pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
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
                  className="inline-flex items-center gap-1 text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-pastel-sky"
                >
                  <span>Add to LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5 text-pastel-butter" />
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
                  className="inline-flex items-center gap-1 text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-pastel-mint cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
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
                  className="inline-flex items-center gap-1 text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-pastel-lilac cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5 text-pastel-lilac" />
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
