import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Mail,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import {
  BLUEPRINT_LIMITS,
  OperationType,
  PRIMARY_CREATOR_EMAIL,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import {
  CareerAccessRecord,
  saveCareerAccessRecord,
} from '../lib/deviceCredential';

const INTEREST_TRACKS = [
  'Quantum Computing Software & Algorithms',
  'Quantum Mechanics & Hardware Physics',
  'Post-Quantum Cryptography & Security',
  'Quantum AI & Materials Simulation',
  'High School / CBSE Early Research',
];

interface NewsletterSignupCardProps {
  sourcePage: string;
  careerAccess: CareerAccessRecord | null;
  onUnlocked: (record: CareerAccessRecord) => void;
  onOpenCareersPage?: () => void;
  compact?: boolean;
}

export const NewsletterSignupCard: React.FC<NewsletterSignupCardProps> = ({
  sourcePage,
  careerAccess,
  onUnlocked,
  onOpenCareersPage,
  compact = false,
}) => {
  const [name, setName] = useState(careerAccess?.name || '');
  const [email, setEmail] = useState(careerAccess?.email || '');
  const [interestedTrack, setInterestedTrack] = useState(
    careerAccess?.interestedTrack || INTEREST_TRACKS[0]
  );
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [justSubscribed, setJustSubscribed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanTrack = interestedTrack.trim();

    if (
      cleanName.length < BLUEPRINT_LIMITS.subscriberNameMin ||
      cleanName.length > BLUEPRINT_LIMITS.subscriberNameMax
    ) {
      setFormError('Please enter your name (2 to 80 characters).');
      return;
    }

    if (
      cleanEmail.length < BLUEPRINT_LIMITS.emailMin ||
      cleanEmail.length > BLUEPRINT_LIMITS.emailMax ||
      !BLUEPRINT_LIMITS.emailRegex.test(cleanEmail)
    ) {
      setFormError('Please enter a valid Gmail or email address.');
      return;
    }

    setSubmitting(true);
    const subscriberId = `sub_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 8)}`;

    try {
      await setDoc(doc(db, 'newsletter_subscribers', subscriberId), {
        name: cleanName,
        email: cleanEmail,
        interestedTrack: cleanTrack.slice(0, BLUEPRINT_LIMITS.trackMax),
        sourcePage: (sourcePage || '/').slice(0, BLUEPRINT_LIMITS.sourcePageMax),
        recipientCreator: PRIMARY_CREATOR_EMAIL,
        createdAt: serverTimestamp(),
      });

      const access: CareerAccessRecord = {
        unlocked: true,
        name: cleanName,
        email: cleanEmail,
        interestedTrack: cleanTrack,
        unlockedAt: new Date().toISOString(),
      };
      saveCareerAccessRecord(access);
      setJustSubscribed(true);
      onUnlocked(access);
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.CREATE,
        `newsletter_subscribers/${subscriberId}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Quantum Newsletter & Future Careers Gate"
      className={compact ? '' : 'py-12 sm:py-16 border-b border-[#CFE3E2]'}
    >
      <div className={compact ? '' : 'max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8'}>
        <div className="bg-white border border-[#CFE3E2] rounded-2xl p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-widest text-[#457B9D]">
              <Sparkles className="w-3.5 h-3.5 text-[#457B9D]" />
              <span>QUANTUM FUTURES NEWSLETTER &amp; CAREER ATLAS</span>
            </span>

            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1D3557] leading-snug">
              Unlock Future Careers in Quantum Mechanics &amp; Quantum Computing
            </h2>

            <p className="text-sm text-[#3B5875] leading-relaxed">
              Enter your <strong className="text-[#1D3557]">Name</strong> and{' '}
              <strong className="text-[#1D3557]">Gmail</strong> to open our full career roadmap—spanning quantum hardware physics, algorithms, post-quantum cryptography, and research internships—and join the Q-Sandbox newsletter written by{' '}
              <span className="font-semibold text-[#1D3557]">
                B.P.K. Siddharth (Founder Q-Sandbox)
              </span>
              .
            </p>

            {careerAccess?.unlocked && (
              <div className="rounded-xl bg-[#F4FBF6] border border-[#457B9D]/40 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-[#1D3557]">
                  <CheckCircle2 className="w-4 h-4 text-[#457B9D] shrink-0" />
                  <span>
                    Unlocked for <strong>{careerAccess.name}</strong> ({careerAccess.email})
                  </span>
                </div>
                {onOpenCareersPage && (
                  <button
                    type="button"
                    onClick={onOpenCareersPage}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Open Career Options &amp; Blog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Form */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="bg-[#F7FCF9] border border-[#DCECEB] rounded-xl p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor={`qsb-sub-name-${sourcePage}`}
                    className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#1D3557]"
                  >
                    Your Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#457B9D] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id={`qsb-sub-name-${sourcePage}`}
                      type="text"
                      required
                      minLength={BLUEPRINT_LIMITS.subscriberNameMin}
                      maxLength={BLUEPRINT_LIMITS.subscriberNameMax}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Verma"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#CFE3E2] bg-white text-xs sm:text-sm text-[#1D3557] focus:outline-none focus:border-[#457B9D]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor={`qsb-sub-email-${sourcePage}`}
                    className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#1D3557]"
                  >
                    Gmail Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#457B9D] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id={`qsb-sub-email-${sourcePage}`}
                      type="email"
                      required
                      minLength={BLUEPRINT_LIMITS.emailMin}
                      maxLength={BLUEPRINT_LIMITS.emailMax}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#CFE3E2] bg-white text-xs sm:text-sm text-[#1D3557] focus:outline-none focus:border-[#457B9D]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`qsb-sub-track-${sourcePage}`}
                  className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#1D3557]"
                >
                  Career Track of Interest
                </label>
                <select
                  id={`qsb-sub-track-${sourcePage}`}
                  value={interestedTrack}
                  onChange={(e) => setInterestedTrack(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CFE3E2] bg-white text-xs sm:text-sm text-[#1D3557] focus:outline-none focus:border-[#457B9D]"
                >
                  {INTEREST_TRACKS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {formError && (
                <p className="text-xs text-[#E63946] font-medium bg-[#FFF5F5] border border-[#E63946]/25 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              {justSubscribed && (
                <p className="text-xs text-[#1D3557] font-medium bg-[#A8DADC]/35 border border-[#457B9D]/40 rounded-lg px-3 py-2">
                  Subscribed! You’re registered for dispatches written by B.P.K. Siddharth (Founder Q-Sandbox) and the Quantum Careers page is now unlocked.
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-[#4A6884]">
                  Written by{' '}
                  <span className="font-semibold text-[#1D3557]">
                    B.P.K. Siddharth (Founder Q-Sandbox)
                  </span>
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D3557] hover:bg-[#457B9D] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {submitting
                      ? 'Unlocking...'
                      : careerAccess?.unlocked
                      ? 'Update Gmail & Open Careers'
                      : 'Submit & Open Quantum Careers'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
