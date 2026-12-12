import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  GraduationCap,
  Laptop,
  Mail,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { PRIMARY_CREATOR_EMAIL } from '../lib/firebase';
import { BreadcrumbItem } from '../lib/routes';
import { Breadcrumbs } from './Breadcrumbs';
import { ClassroomLabSvg } from './QuantumIllustrations';

interface InstitutionsPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  onLaunchClassroomDemo: () => void;
}

const AGENDA_PHASES = [
  {
    time: '00–12 MIN',
    badgeClass: 'text-light-secondary dark:text-pastel-mint',
    title: 'Level 0 Visual Hook',
    desc: 'Students play with the Spinning Coin and Canceling Ripples demos to grasp superposition and interference without equations.',
  },
  {
    time: '12–30 MIN',
    badgeClass: 'text-light-secondary dark:text-pastel-sky',
    title: 'Live Circuit Studio',
    desc: 'Guided walkthrough of Hadamard and CNOT gates as students build their first entangled Bell pair on screen.',
  },
  {
    time: '30–45 MIN',
    badgeClass: 'text-light-tertiary dark:text-pastel-peach',
    title: 'Lab 1 Verification',
    desc: 'Every student verifies Lab 1 in their browser to start their Device Credential and explore CBSE Class 9–12 project ideas.',
  },
];

const WORKSHOP_AGENDA = [
  {
    time: '00–10 min',
    title: 'First Contact: Light Switch vs. Spinning Coin',
    desc: 'Launch QSandbox on any projector or lab computer with zero login barriers. Students see how qubits differ from standard 0/1 switches.',
  },
  {
    time: '10–25 min',
    title: 'Live Bloch Sphere & Superposition Sampler',
    desc: 'Learners place an H gate on wire q[0], watch the Bloch vector rotate smoothly, and run 1,000 live Monte Carlo shots.',
  },
  {
    time: '25–38 min',
    title: 'Linked Twin Coins (Bell Entanglement)',
    desc: 'Connect two wires with Hadamard and CNOT gates so students observe |00⟩ and |11⟩ correlations firsthand.',
  },
  {
    time: '38–45 min',
    title: 'Lab 1 Challenge & Device Credential',
    desc: 'Every student verifies Lab 1 right in their browser to unlock a self-paced Device Credential or explore CBSE Class 9–12 links.',
  },
];

interface InstitutionEnquiryRecord {
  institutionName: string;
  institutionType: string;
  contactPerson: string;
  email: string;
  phoneWhatsapp: string;
  cityCountry: string;
  classGrade: string;
  studentCount: string;
  workshopType: string;
  preferredDate: string;
  message: string;
  submittedAt: string;
}

const INSTITUTION_ENQUIRY_KEY = 'qsandbox_institution_enquiries_v1';

export const InstitutionsPageView: React.FC<InstitutionsPageViewProps> = ({
  breadcrumbs,
  onNavigate,
  onLaunchClassroomDemo,
}) => {
  const formRef = useRef<HTMLElement>(null);
  const [openStepIdx, setOpenStepIdx] = useState<number>(0);
  const [quickAgendaOpen, setQuickAgendaOpen] = useState<boolean>(false);
  const [briefCopied, setBriefCopied] = useState<boolean>(false);

  const [institutionName, setInstitutionName] = useState('');
  const [institutionType, setInstitutionType] = useState('CBSE School (Class 9–12)');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [cityCountry, setCityCountry] = useState('');
  const [classGrade, setClassGrade] = useState('Class 11–12 Physics & CS');
  const [studentCount, setStudentCount] = useState('40');
  const [planTrack, setPlanTrack] = useState<'individual' | 'school' | 'campus'>('school');
  const [workshopType, setWorkshopType] = useState('45-Minute Live Workshop Demo');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');

  const [submittedRecord, setSubmittedRecord] = useState<InstitutionEnquiryRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleStudentCountChange = (val: string) => {
    setStudentCount(val);
    const parsed = Number(val);
    if (!Number.isNaN(parsed) && parsed >= 5 && planTrack === 'individual') {
      setPlanTrack('school');
    } else if (!Number.isNaN(parsed) && parsed > 0 && parsed < 5 && planTrack === 'school') {
      setPlanTrack('individual');
    }
  };

  const handleCopyRequestEmail = async () => {
    const active = submittedRecord;
    const summaryText = [
      `To: ${PRIMARY_CREATOR_EMAIL}`,
      `Subject: Institution Workshop Request — ${active?.institutionName || institutionName || 'Our School / College'}`,
      '',
      `Institution Name: ${active?.institutionName || institutionName || '[Institution Name]'}`,
      `Institution Type: ${active?.institutionType || institutionType}`,
      `Contact Person: ${active?.contactPerson || contactPerson || '[Your Name]'}`,
      `Email: ${active?.email || email || '[Your Email]'}`,
      `Phone / WhatsApp: ${active?.phoneWhatsapp || phoneWhatsapp || 'Optional'}`,
      `City / Country: ${active?.cityCountry || cityCountry || 'Optional'}`,
      `Class / Grade: ${active?.classGrade || classGrade}`,
      `Estimated Students: ${active?.studentCount || studentCount || '40'}`,
      `Workshop Type: ${active?.workshopType || workshopType}`,
      `Preferred Date: ${active?.preferredDate || preferredDate || 'Flexible'}`,
      `Notes: ${active?.message || message || 'Interested in a 45-minute QSandbox workshop.'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setBriefCopied(true);
      window.setTimeout(() => setBriefCopied(false), 2600);
    } catch {
      // Clipboard blocked in restricted frame
    }
  };

  const scrollToForm = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDownloadBrochure = () => {
    const content = [
      'QSANDBOX — SAMPLE CERTIFICATE & INSTITUTION SYLLABUS',
      'Website: https://qsandbox.in',
      `Contact: B P K Siddharth (Founder, QSandbox) · ${PRIMARY_CREATOR_EMAIL}`,
      '',
      '------------------------------------------------------------',
      'SAMPLE DEVICE QUANTUM CREDENTIAL PREVIEW',
      '------------------------------------------------------------',
      'Certificate of Quantum Mastery (Level 8 Credential)',
      'Recipient: [Student Full Name]',
      'Verification: QR / Device ID · Verify anytime at qsandbox.in/labs',
      'Tracks Covered: Superposition, Phase Kickback, Bell States, Teleportation, GHZ & Error Syndromes',
      '------------------------------------------------------------',
      '',
      'WHY QSANDBOX FOR SCHOOLS & COLLEGES:',
      '- 100% Browser-based · Zero installation · Student-friendly · Certificate-ready',
      '- Works on school Chromebooks, Windows desktops, and macOS labs without IT setup',
      '- Visual-first progression: Level 0 First Contact -> Circuit Studio -> 10 Verified Labs',
      '',
      '45-MINUTE CLASSROOM SYLLABUS & AGENDA:',
      ...WORKSHOP_AGENDA.map((s) => `  [${s.time}] ${s.title}\n    ${s.desc}`),
      '',
      'AVAILABLE FORMATS:',
      '1. 45-Minute Live Classroom Demo (CBSE Class 9-12 & ATL Labs)',
      '2. Half-Day Hands-On Bootcamp (Foundations Labs 1-5 + Device Credential)',
      '3. Faculty Walkthrough & Curriculum Integration',
      '',
      `To schedule a workshop for your institution, email ${PRIMARY_CREATOR_EMAIL}.`,
    ].join('\n');

    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'QSandbox-Sample-Certificate-and-Syllabus.txt';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      scrollToForm();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (institutionName.trim().length < 2) {
      setFormError('Please enter your institution name.');
      return;
    }
    if (contactPerson.trim().length < 2) {
      setFormError('Please enter the contact person’s name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid contact email address.');
      return;
    }

    const record: InstitutionEnquiryRecord = {
      institutionName: institutionName.trim(),
      institutionType,
      contactPerson: contactPerson.trim(),
      email: email.trim(),
      phoneWhatsapp: phoneWhatsapp.trim(),
      cityCountry: cityCountry.trim(),
      classGrade: classGrade.trim(),
      studentCount: studentCount.trim() || '40',
      workshopType,
      preferredDate: preferredDate.trim(),
      message: message.trim(),
      submittedAt: new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(INSTITUTION_ENQUIRY_KEY);
      const existing: InstitutionEnquiryRecord[] = raw ? JSON.parse(raw) : [];
      localStorage.setItem(
        INSTITUTION_ENQUIRY_KEY,
        JSON.stringify([record, ...existing].slice(0, 25))
      );
    } catch {
      // Ignore storage quota issues cleanly
    }

    setSubmittedRecord(record);
  };

  const mailtoHref = submittedRecord
    ? `mailto:${PRIMARY_CREATOR_EMAIL}?subject=${encodeURIComponent(
        `Institution Workshop Request — ${submittedRecord.institutionName}`
      )}&body=${encodeURIComponent(
        [
          `Institution Name: ${submittedRecord.institutionName}`,
          `Institution Type: ${submittedRecord.institutionType}`,
          `Contact Person: ${submittedRecord.contactPerson}`,
          `Email: ${submittedRecord.email}`,
          `Phone / WhatsApp: ${submittedRecord.phoneWhatsapp || 'N/A'}`,
          `City / Country: ${submittedRecord.cityCountry || 'N/A'}`,
          `Class / Grade: ${submittedRecord.classGrade}`,
          `Estimated Students: ${submittedRecord.studentCount}`,
          `Workshop Type: ${submittedRecord.workshopType}`,
          `Preferred Date: ${submittedRecord.preferredDate || 'Flexible'}`,
          `Message: ${submittedRecord.message || 'Interested in hosting a QSandbox workshop.'}`,
        ].join('\n')
      )}`
    : `mailto:${PRIMARY_CREATOR_EMAIL}?subject=${encodeURIComponent(
        'QSandbox Institution Workshop Enquiry'
      )}`;

  return (
    <div className="bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* 1. Editorial Hero Strip */}
      <section
        aria-labelledby="inst-heading"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-8 sm:py-10 space-y-5">
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex flex-wrap items-center gap-2 font-mono text-mono-sm">
                <span className="text-light-tertiary dark:text-pastel-peach uppercase font-semibold tracking-wider">
                  Schools &amp; Institutions
                </span>
                <span aria-hidden="true" className="text-light-outline dark:text-dark-outline">·</span>
                <span className="text-light-secondary dark:text-pastel-mint">
                  CBSE Class 9–12 &amp; ATL Labs
                </span>
              </div>
              <h1
                id="inst-heading"
                className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
              >
                Zero-install quantum workshops for schools and colleges.
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-balance">
                Run a 45-minute interactive quantum session in any school computer lab—no Python
                installs, no logins, and every student verifies Lab 1 right in their browser.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={scrollToForm}
                className="min-h-[42px] px-5 py-1.5 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md font-bold cursor-pointer hover:brightness-95 transition whitespace-nowrap shrink-0"
              >
                Get a free 45-min class demo
              </button>
              <button
                type="button"
                onClick={handleDownloadBrochure}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md font-semibold hover:border-pastel-peach cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Download sample certificate + syllabus</span>
              </button>
            </div>
          </div>

          {/* Trust bar + quick preview toggle */}
          <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-4 font-mono text-mono-sm">
            <span className="inline-flex items-center gap-2 text-light-on-surface dark:text-dark-on-surface">
              <ShieldCheck className="w-4 h-4 text-pastel-mint shrink-0" />
              <span>Browser-based · No install · No spam or student data collected</span>
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                aria-expanded={quickAgendaOpen}
                onClick={() => setQuickAgendaOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-light-on-surface dark:text-dark-on-surface hover:text-light-secondary dark:hover:text-pastel-sky cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-pastel-peach" />
                <span>{quickAgendaOpen ? 'Hide 45-min preview' : 'Preview 45-min agenda'}</span>
              </button>
              <button
                type="button"
                onClick={onLaunchClassroomDemo}
                className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-light-secondary dark:text-pastel-mint hover:underline cursor-pointer"
              >
                <span>Open live classroom demo in Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {quickAgendaOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 animate-panel-enter">
              {WORKSHOP_AGENDA.map((step) => (
                <div
                  key={step.time}
                  className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3 space-y-1"
                >
                  <div className="font-mono text-mono-sm font-bold text-light-secondary dark:text-pastel-sky">
                    {step.time}
                  </div>
                  <div className="font-body text-body-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {step.title}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. 45-Minute Classroom Agenda (3 Hairline-Divided Phases) */}
      <section
        id="agenda-strip"
        aria-labelledby="agenda-heading"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10 space-y-6">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="agenda-heading"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              45-Minute Classroom Agenda
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-sky">
              Zero Setup · Browser Only
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
            {AGENDA_PHASES.map((phase, idx) => (
              <div
                key={phase.time}
                className={`py-6 space-y-2 ${
                  idx === 0 ? 'md:pr-6' : idx === 1 ? 'md:px-6' : 'md:pl-6'
                }`}
              >
                <span
                  className={`inline-block font-mono text-mono-sm font-semibold uppercase tracking-wider ${phase.badgeClass}`}
                >
                  {phase.time}
                </span>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {phase.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {phase.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Open 2-col Highlights + Classroom Preview Illustration */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center pt-4">
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-full bg-pastel-sky text-on-pastel flex items-center justify-center">
                  <Laptop className="w-4 h-4" />
                </div>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Zero Software Setup
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Runs instantly on school Chromebooks, ATL PCs, or college lab browsers.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-full bg-pastel-butter text-on-pastel flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Beginner-First Design
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Starts at Level 0 plain-English visuals before introducing circuits or math.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-full bg-pastel-mint text-on-pastel flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Certificate Ready
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Students verify labs independently and unlock printable Device Credentials.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="w-8 h-8 rounded-full bg-pastel-lilac text-on-pastel flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Schools &amp; Colleges
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Adaptable for CBSE Class 9–12 assemblies, college clubs, and bootcamps.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-3">
              <ClassroomLabSvg className="w-full rounded-xl border border-light-outline-variant dark:border-dark-outline-variant" />
              <div className="flex flex-wrap items-center justify-between gap-2 font-body text-body-sm">
                <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Live Classroom Projector Preview
                </span>
                <button
                  type="button"
                  onClick={handleDownloadBrochure}
                  className="inline-flex items-center gap-1.5 font-label text-label-md font-semibold text-light-secondary dark:text-pastel-sky hover:underline cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download syllabus + certificate preview</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Detailed Period Accordion + Workshop Request Form (Asymmetric 5/7) */}
      <section
        id="workshop-form"
        ref={formRef}
        aria-labelledby="institution-form-heading"
        className="border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/30 dark:bg-dark-surface-container-low/30 scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg lg:px-gutter-xl py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            {/* Left 5 cols: Detailed 4-Step Breakdown + Founder Note */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-1.5">
                <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase">
                  One Single Period
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Minute-by-Minute Breakdown
                </h2>
              </div>

              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-y border-light-outline-variant dark:border-dark-outline-variant">
                {WORKSHOP_AGENDA.map((step, idx) => {
                  const isOpen = openStepIdx === idx;
                  return (
                    <div key={step.time} className="py-3">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenStepIdx(isOpen ? -1 : idx)}
                        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-mono-sm font-semibold text-light-secondary dark:text-pastel-sky">
                            {step.time}
                          </div>
                          <div className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                            {step.title}
                          </div>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-light-secondary dark:text-pastel-mint shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <p className="pt-2 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                          {step.desc}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Direct Founder Note */}
              <div className="pt-2 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-pastel-mint text-on-pastel font-headline font-bold text-sm flex items-center justify-center shrink-0">
                    BS
                  </div>
                  <div className="space-y-1">
                    <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint">
                      Note from the founder
                    </span>
                    <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface leading-relaxed">
                      “Schools shouldn’t need university labs, Python setups, or student logins just
                      to let teenagers see how qubits work.”
                    </p>
                    <div className="font-body text-body-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                      — B P K Siddharth, Founder of QSandbox
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 font-label text-label-md font-semibold">
                  <a
                    href="/quantum-computing-for-schools"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/quantum-computing-for-schools');
                    }}
                    className="inline-flex items-center gap-1 text-light-primary dark:text-pastel-sky hover:underline"
                  >
                    <span>CBSE &amp; ATL Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="/quantum-computing-project-ideas"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/quantum-computing-project-ideas');
                    }}
                    className="inline-flex items-center gap-1 text-light-primary dark:text-pastel-sky hover:underline"
                  >
                    <span>Student Project Ideas</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right 7 cols: Full Institution Outreach Form */}
            <div className="lg:col-span-7 lg:border-l border-light-outline-variant dark:border-dark-outline-variant lg:pl-gutter-xl space-y-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-secondary dark:text-pastel-mint uppercase">
                    Direct Founder Coordination
                  </span>
                  <span className="font-mono text-mono-sm text-light-tertiary dark:text-pastel-butter font-semibold">
                    Replies within 2 working days
                  </span>
                </div>
                <h2
                  id="institution-form-heading"
                  className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
                >
                  Request a Workshop Demo
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Send your school, college, or training centre details directly to B P K Siddharth.
                </p>
              </div>

              {submittedRecord ? (
                <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-pastel-mint/60 p-6 space-y-4 animate-success-pop">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-pastel-mint text-on-pastel flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                        Workshop enquiry prepared for {submittedRecord.institutionName}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                        Saved locally for {submittedRecord.contactPerson} (
                        {submittedRecord.studentCount} students). Send via email below or copy the
                        ready-to-paste request email.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={mailtoHref}
                      className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md font-bold"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Send via Email ({PRIMARY_CREATOR_EMAIL})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyRequestEmail}
                      className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-label text-label-md font-semibold cursor-pointer"
                    >
                      {briefCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{briefCopied ? 'Copied request email' : 'Copy request email'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="min-h-[42px] px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label htmlFor="inst-name" className="block font-mono text-mono-sm">
                        Institution Name *
                      </label>
                      <input
                        id="inst-name"
                        type="text"
                        required
                        value={institutionName}
                        onChange={(e) => setInstitutionName(e.target.value)}
                        placeholder="e.g. Delhi Public School / IIT Club"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="inst-type" className="block font-mono text-mono-sm">
                        Institution Type
                      </label>
                      <select
                        id="inst-type"
                        value={institutionType}
                        onChange={(e) => setInstitutionType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      >
                        <option value="CBSE School (Class 9–12)">CBSE School (Class 9–12)</option>
                        <option value="College / University">College / University</option>
                        <option value="Coaching / Training Centre">
                          Coaching / Training Centre
                        </option>
                        <option value="Atal Tinkering Lab (ATL)">Atal Tinkering Lab (ATL)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="contact-person" className="block font-mono text-mono-sm">
                        Contact Person *
                      </label>
                      <input
                        id="contact-person"
                        type="text"
                        required
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder="Coordinator or Principal name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="inst-email" className="block font-mono text-mono-sm">
                        Email *
                      </label>
                      <input
                        id="inst-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="faculty@institution.edu"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="inst-phone" className="block font-mono text-mono-sm">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="inst-phone"
                        type="tel"
                        value={phoneWhatsapp}
                        onChange={(e) => setPhoneWhatsapp(e.target.value)}
                        placeholder="+91 98xxx xxxxx"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="inst-city" className="block font-mono text-mono-sm">
                        City / Country
                      </label>
                      <input
                        id="inst-city"
                        type="text"
                        value={cityCountry}
                        onChange={(e) => setCityCountry(e.target.value)}
                        placeholder="e.g. Bengaluru, India"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="inst-grade" className="block font-mono text-mono-sm">
                        Class / Grade
                      </label>
                      <input
                        id="inst-grade"
                        type="text"
                        value={classGrade}
                        onChange={(e) => setClassGrade(e.target.value)}
                        placeholder="e.g. Class 9–12 / B.Tech Year 1"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="inst-count" className="block font-mono text-mono-sm">
                        Number of Students / Seats
                      </label>
                      <input
                        id="inst-count"
                        type="number"
                        min={1}
                        value={studentCount}
                        onChange={(e) => handleStudentCountChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      />
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="block font-mono text-mono-sm">
                          Select Cohort / Plan Track
                        </span>
                        {planTrack === 'school' && (
                          <span className="font-mono text-mono-sm text-light-tertiary dark:text-pastel-butter font-semibold">
                            Most schools start here
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(
                          [
                            { id: 'individual', label: 'Individual Pro', sub: '1–4 learners · ₹799' },
                            {
                              id: 'school',
                              label: 'School / Classroom',
                              sub: '5+ seats · Recommended',
                            },
                            { id: 'campus', label: 'Campus / ATL Lab', sub: 'Full grade / college' },
                          ] as const
                        ).map((plan) => {
                          const active = planTrack === plan.id;
                          return (
                            <button
                              key={plan.id}
                              type="button"
                              onClick={() => setPlanTrack(plan.id)}
                              className={`text-left px-3.5 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-light-primary dark:bg-pastel-mint border-light-primary dark:border-pastel-mint text-white dark:text-on-pastel'
                                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky'
                              }`}
                            >
                              <div className="font-body text-body-sm font-bold">{plan.label}</div>
                              <div
                                className={`font-mono text-mono-sm ${
                                  active
                                    ? 'opacity-85'
                                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                }`}
                              >
                                {plan.sub}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="inst-workshop" className="block font-mono text-mono-sm">
                        Workshop Type
                      </label>
                      <select
                        id="inst-workshop"
                        value={workshopType}
                        onChange={(e) => setWorkshopType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      >
                        <option value="45-Minute Live Workshop Demo">
                          45-Minute Live Workshop Demo
                        </option>
                        <option value="Half-Day Hands-On Bootcamp">
                          Half-Day Hands-On Bootcamp
                        </option>
                        <option value="Faculty Orientation">Faculty Orientation</option>
                        <option value="School Club Partnership">School Club Partnership</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="inst-date" className="block font-mono text-mono-sm">
                        Preferred Date
                      </label>
                      <input
                        id="inst-date"
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface dark:[color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="inst-message" className="block font-mono text-mono-sm">
                      Message / Goals
                    </label>
                    <textarea
                      id="inst-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share lab setup details, assembly slots, or curriculum questions..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-pastel-mint"
                    />
                  </div>

                  {formError && (
                    <p className="font-body text-body-sm text-pastel-coral font-medium">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-pastel-mint text-on-pastel font-label text-label-md font-bold cursor-pointer hover:brightness-95 transition whitespace-nowrap"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span>Get a free 45-min class demo</span>
                    </button>

                    <a
                      href={mailtoHref}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md font-semibold hover:border-pastel-peach whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5 text-pastel-peach shrink-0" />
                      <span>Email directly</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyRequestEmail}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md font-semibold hover:border-pastel-sky cursor-pointer whitespace-nowrap"
                    >
                      {briefCopied ? (
                        <Check className="w-3.5 h-3.5 text-pastel-mint shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-pastel-sky shrink-0" />
                      )}
                      <span>{briefCopied ? 'Copied email brief' : 'Copy request email'}</span>
                    </button>
                  </div>

                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    We typically reply within 2 working days. Zero student accounts or personal
                    student data collected.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
