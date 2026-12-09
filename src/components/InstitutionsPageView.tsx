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
import { PageShell } from './PageShell';
import { ClassroomLabSvg } from './QuantumIllustrations';

interface InstitutionsPageViewProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  onLaunchClassroomDemo: () => void;
}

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
      // Fallback safely if browser blocks download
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
    <PageShell
      breadcrumbs={breadcrumbs}
      showBreadcrumb
      onNavigate={onNavigate}
      eyebrow="For Schools, Colleges & Training Centres"
      heading="Bring QSandbox to your institution."
      subtitle="Zero-install quantum workshops for CBSE Class 9–12, colleges and training centres."
      primaryAction={{
        label: 'Get a free 45-min class demo',
        onClick: scrollToForm,
      }}
      secondaryAction={{
        label: 'Download sample certificate + syllabus',
        onClick: handleDownloadBrochure,
      }}
    >
      <div className="space-y-10">
        {/* Trust Strip + Instant 45-Minute Agenda Preview */}
        <div className="qsb-glass rounded-2xl px-5 py-3.5 space-y-3 text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#C7A66A] dark:text-[#DFBF84]" />
              <span>Browser-based · No install · No spam or student data collected</span>
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                aria-expanded={quickAgendaOpen}
                onClick={() => setQuickAgendaOpen((v) => !v)}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0B1826] border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] font-sans font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                <span>{quickAgendaOpen ? 'Hide 45-min preview' : 'Preview 45-min agenda'}</span>
              </button>
              <button
                type="button"
                onClick={onLaunchClassroomDemo}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-sans font-semibold text-[#457B9D] dark:text-[#7FD1D8] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
              >
                <span>Open live classroom demo in Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {quickAgendaOpen && (
            <div className="animate-panel-enter pt-3 border-t border-[#CFE3E2]/70 dark:border-[#233D54] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-sans">
              {WORKSHOP_AGENDA.map((step) => (
                <div
                  key={step.time}
                  className="rounded-xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] p-3 space-y-1"
                >
                  <div className="font-mono text-[11px] font-bold text-[#457B9D] dark:text-[#7FD1D8]">
                    {step.time}
                  </div>
                  <div className="text-xs font-bold text-[#123A57] dark:text-[#EBF5F7]">{step.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Highlights with Classroom Demo Illustration */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="qsb-glass rounded-[22px] p-5 space-y-2">
              <Laptop className="w-5 h-5 text-[#457B9D] dark:text-[#7FD1D8]" />
              <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Zero Software Setup
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Runs instantly on school Chromebooks, ATL PCs, or college lab browsers.
              </p>
            </div>

            <div className="qsb-glass rounded-[22px] p-5 space-y-2">
              <GraduationCap className="w-5 h-5 text-[#C7A66A] dark:text-[#DFBF84]" />
              <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Beginner-First Design
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Starts at Level 0 plain-English visuals before introducing circuits or math.
              </p>
            </div>

            <div className="qsb-glass rounded-[22px] p-5 space-y-2">
              <Award className="w-5 h-5 text-[#C7A66A] dark:text-[#DFBF84]" />
              <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Certificate Ready
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Students verify labs independently and unlock printable Device Credentials.
              </p>
            </div>

            <div className="qsb-glass rounded-[22px] p-5 space-y-2">
              <Building2 className="w-5 h-5 text-[#457B9D] dark:text-[#7FD1D8]" />
              <h2 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                Schools &amp; Colleges
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                Adaptable for CBSE Class 9–12 assemblies, college clubs, and bootcamps.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 qsb-glass rounded-[24px] p-5 space-y-3">
            <ClassroomLabSvg className="w-full rounded-xl" />
            <div className="flex items-center justify-between text-xs px-1">
              <span className="font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                Live Classroom Projector Preview
              </span>
              <button
                type="button"
                onClick={handleDownloadBrochure}
                className="inline-flex items-center gap-1.5 font-semibold text-[#457B9D] dark:text-[#7FD1D8] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download sample certificate + syllabus</span>
              </button>
            </div>
          </div>
        </div>

        {/* 45-Minute Agenda + Institution Contact Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 45-Min Agenda Accordion (5 cols) */}
          <section className="lg:col-span-5 qsb-glass rounded-[24px] p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">One Single Period</p>
                <h2 className="font-display text-xl font-bold text-[#123A57] dark:text-[#EBF5F7]">
                  45-Minute Workshop Agenda
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">
                <Clock className="w-3.5 h-3.5" />
                <span>45 min</span>
              </span>
            </div>

            <div className="space-y-3">
              {WORKSHOP_AGENDA.map((step, idx) => {
                const isOpen = openStepIdx === idx;
                return (
                  <div
                    key={step.time}
                    className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-[#F6FBF8]/90 dark:bg-[#13283B]/80 overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenStepIdx(isOpen ? -1 : idx)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-white/75 dark:hover:bg-[#193A52]/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-semibold text-[#457B9D] dark:text-[#7FD1D8]">
                          {step.time}
                        </div>
                        <div className="font-display text-sm font-bold text-[#123A57] dark:text-[#EBF5F7] truncate">
                          {step.title}
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-3.5 pt-2 text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed border-t border-[#CFE3E2]/60 dark:border-[#233D54] bg-white/85 dark:bg-[#0B1826]/90 animate-panel-enter">
                        {step.desc}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right: Complete Institution Outreach Form (7 cols) */}
          <section
            ref={formRef}
            aria-labelledby="institution-form-heading"
            className="lg:col-span-7 qsb-glass rounded-[24px] p-6 sm:p-8 space-y-5 scroll-mt-24"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">Direct Founder Coordination</p>
                <span className="text-[11px] font-medium text-[#123A57] dark:text-[#EBF5F7] bg-[#F6FBF8] dark:bg-[#13283B] border border-[#CFE3E2] dark:border-[#233D54] px-2.5 py-0.5 rounded-lg">
                  We typically reply within 2 working days
                </span>
              </div>
              <h2
                id="institution-form-heading"
                className="font-display text-xl sm:text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7]"
              >
                Request a Workshop Demo
              </h2>
              <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5]">
                Send your school, college, or training centre details directly to B P K Siddharth.
              </p>
            </div>

            {submittedRecord ? (
              <div className="rounded-2xl bg-[#F6FBF8] dark:bg-[#13283B] border border-[#C7A66A]/60 p-6 space-y-4 animate-success-pop">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#123A57] dark:bg-[#2F6F95] text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-[#A8DADC]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-[#123A57] dark:text-[#EBF5F7]">
                      Workshop enquiry prepared for {submittedRecord.institutionName}
                    </h3>
                    <p className="text-xs text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
                      Saved locally for {submittedRecord.contactPerson} ({submittedRecord.studentCount}{' '}
                      students). Send via email below or copy the ready-to-paste request email. We typically reply within 2 working days.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={mailtoHref}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-xs font-semibold transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>Send via Email ({PRIMARY_CREATOR_EMAIL})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyRequestEmail}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] hover:border-[#457B9D] bg-white dark:bg-[#0B1826] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                  >
                    {briefCopied ? <Check className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" /> : <Copy className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />}
                    <span>{briefCopied ? 'Copied request email ✓' : 'Copy request email'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmittedRecord(null)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-xs font-semibold text-[#457B9D] dark:text-[#9CC3D5] hover:text-[#123A57] dark:hover:text-[#EBF5F7] cursor-pointer"
                  >
                    Edit or submit another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="inst-name" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Institution Name *
                    </label>
                    <input
                      id="inst-name"
                      type="text"
                      required
                      value={institutionName}
                      onChange={(e) => setInstitutionName(e.target.value)}
                      placeholder="e.g. Delhi Public School / IIT Club"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8] focus:ring-2 focus:ring-[#A8DADC]/40"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="inst-type" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Institution Type
                    </label>
                    <select
                      id="inst-type"
                      value={institutionType}
                      onChange={(e) => setInstitutionType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                    >
                      <option value="CBSE School (Class 9–12)">CBSE School (Class 9–12)</option>
                      <option value="College / University">College / University</option>
                      <option value="Coaching / Training Centre">Coaching / Training Centre</option>
                      <option value="Atal Tinkering Lab (ATL)">Atal Tinkering Lab (ATL)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="contact-person" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Contact Person *
                    </label>
                    <input
                      id="contact-person"
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="Coordinator or Principal name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="inst-email" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Email *
                    </label>
                    <input
                      id="inst-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="faculty@institution.edu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="inst-phone" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Phone / WhatsApp
                    </label>
                    <input
                      id="inst-phone"
                      type="tel"
                      value={phoneWhatsapp}
                      onChange={(e) => setPhoneWhatsapp(e.target.value)}
                      placeholder="+91 98xxx xxxxx"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="inst-city" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      City / Country
                    </label>
                    <input
                      id="inst-city"
                      type="text"
                      value={cityCountry}
                      onChange={(e) => setCityCountry(e.target.value)}
                      placeholder="e.g. Bengaluru, India"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="inst-grade" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Class / Grade
                    </label>
                    <input
                      id="inst-grade"
                      type="text"
                      value={classGrade}
                      onChange={(e) => setClassGrade(e.target.value)}
                      placeholder="e.g. Class 9–12 / B.Tech Year 1"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="inst-count" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Number of Students / Seats
                    </label>
                    <input
                      id="inst-count"
                      type="number"
                      min={1}
                      value={studentCount}
                      onChange={(e) => handleStudentCountChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                        Select Cohort / Plan Track
                      </span>
                      {planTrack === 'school' && (
                        <span className="text-[11px] font-semibold text-[#123A57] dark:text-[#FFE7A8] bg-[#FFE7A8]/45 dark:bg-[#2F2411] border border-[#C7A66A]/60 px-2 py-0.5 rounded-md">
                          Most schools start here
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'individual', label: 'Individual Pro', sub: '1–4 learners · ₹799' },
                          { id: 'school', label: 'School / Classroom', sub: '5+ seats · Most schools start here' },
                          { id: 'campus', label: 'Campus / ATL Lab', sub: 'Full grade / college batch' },
                        ] as const
                      ).map((plan) => {
                        const active = planTrack === plan.id;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => setPlanTrack(plan.id)}
                            className={`text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#123A57] dark:bg-[#2F6F95] border-[#123A57] dark:border-[#7FD1D8] text-white'
                                : 'bg-white dark:bg-[#0B1826] border-[#CFE3E2] dark:border-[#233D54] text-[#123A57] dark:text-[#EBF5F7] hover:border-[#457B9D]'
                            }`}
                          >
                            <div className="text-xs font-bold">{plan.label}</div>
                            <div
                              className={`text-[11px] ${
                                active ? 'text-[#A8DADC] dark:text-[#DFECFA]' : 'text-[#457B9D] dark:text-[#9CC3D5]'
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
                    <label htmlFor="inst-workshop" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Workshop Type
                    </label>
                    <select
                      id="inst-workshop"
                      value={workshopType}
                      onChange={(e) => setWorkshopType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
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
                    <label htmlFor="inst-date" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                      Preferred Date
                    </label>
                    <input
                      id="inst-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] dark:[color-scheme:dark] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="inst-message" className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]">
                    Message / Goals
                  </label>
                  <textarea
                    id="inst-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share lab setup details, assembly slots, or curriculum questions..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/55 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-[#E63946] dark:text-[#F26D78] font-medium">{formError}</p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="qsb-btn-press min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] text-white text-sm font-bold cursor-pointer shadow-xs"
                  >
                    <Send className="w-4 h-4 text-[#A8DADC]" />
                    <span>Get a free 45-min class demo</span>
                  </button>

                  <a
                    href={mailtoHref}
                    className="qsb-btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] hover:border-[#C7A66A] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                    <span>Email directly</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyRequestEmail}
                    className="qsb-btn-press min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] hover:border-[#457B9D] text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7] cursor-pointer"
                  >
                    {briefCopied ? <Check className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" /> : <Copy className="w-3.5 h-3.5 text-[#457B9D] dark:text-[#7FD1D8]" />}
                    <span>{briefCopied ? 'Copied email brief ✓' : 'Copy request email'}</span>
                  </button>
                </div>

                <p className="text-[11px] text-[#457B9D] dark:text-[#9CC3D5] pt-1">
                  We typically reply within 2 working days. No spam emails. Zero student accounts or personal student data collected.
                </p>
              </form>
            )}
          </section>
        </div>

        {/* Human Founder Note */}
        <section className="rounded-2xl border border-[#CFE3E2] dark:border-[#233D54] bg-white/90 dark:bg-[#0F2030]/90 px-6 py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              BS
            </div>
            <div className="space-y-1.5 max-w-2xl">
              <div className="text-xs font-mono text-[#457B9D] dark:text-[#9CC3D5]">A quick note from the founder</div>
              <p className="text-xs sm:text-sm text-[#123A57] dark:text-[#EBF5F7] leading-relaxed">
                “Schools shouldn’t need university labs, Python setups, or student logins just to let teenagers see how qubits work. We’ll tailor a single 45-minute session to your computer lab or assembly projector and share the offline-ready worksheet afterward.”
              </p>
              <div className="text-xs font-semibold text-[#123A57] dark:text-[#EBF5F7]">
                — B P K Siddharth, Founder of QSandbox ({PRIMARY_CREATOR_EMAIL})
              </div>
              <div className="pt-1 flex flex-wrap gap-4 text-xs font-semibold">
                <a
                  href="/quantum-computing-for-schools"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/quantum-computing-for-schools');
                  }}
                  className="text-[#457B9D] dark:text-[#7FD1D8] hover:text-[#123A57] dark:hover:text-[#EBF5F7] inline-flex items-center gap-1"
                >
                  <span>Read CBSE &amp; ATL Schools Guide</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                </a>
                <a
                  href="/quantum-computing-project-ideas"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/quantum-computing-project-ideas');
                  }}
                  className="text-[#457B9D] dark:text-[#7FD1D8] hover:text-[#123A57] dark:hover:text-[#EBF5F7] inline-flex items-center gap-1"
                >
                  <span>Browse Student Project Ideas</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C7A66A] dark:text-[#DFBF84]" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
};
