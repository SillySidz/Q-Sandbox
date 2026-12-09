import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Mail, Send, User } from 'lucide-react';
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

interface NewsletterFormProps {
  sourcePage: string;
  careerAccess: CareerAccessRecord | null;
  onUnlocked: (record: CareerAccessRecord) => void;
}

export const NewsletterForm: React.FC<NewsletterFormProps> = ({
  sourcePage,
  careerAccess,
  onUnlocked,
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
        sourcePage: (sourcePage || '/careers').slice(0, BLUEPRINT_LIMITS.sourcePageMax),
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
    <div className="qsb-glass rounded-[24px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-5 space-y-3">
        <p className="text-xs font-mono uppercase tracking-wider text-[#457B9D] dark:text-[#9CC3D5]">
          Newsletter &amp; Roadmap Access
        </p>
        <h2 className="font-display text-2xl font-bold text-[#123A57] dark:text-[#EBF5F7] leading-snug">
          Unlock All 5 Quantum Career Blueprints
        </h2>
        <p className="text-sm text-[#457B9D] dark:text-[#9CC3D5] leading-relaxed">
          Enter your name and Gmail to reveal degree paths, hiring labs, and starter simulations—plus receive dispatches written by <strong className="text-[#123A57] dark:text-[#EBF5F7] font-semibold">B P K Siddharth (Founder Q-Sandbox)</strong>.
        </p>

        {careerAccess?.unlocked && (
          <div className="inline-flex items-center gap-2 text-xs text-[#123A57] dark:text-[#EBF5F7] font-medium pt-1">
            <CheckCircle2 className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] shrink-0" />
            <span>
              Unlocked for <strong>{careerAccess.name}</strong> ({careerAccess.email})
            </span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="qsb-newsletter-name"
              className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]"
            >
              Your Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="qsb-newsletter-name"
                type="text"
                required
                minLength={BLUEPRINT_LIMITS.subscriberNameMin}
                maxLength={BLUEPRINT_LIMITS.subscriberNameMax}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Verma"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/60 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qsb-newsletter-email"
              className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]"
            >
              Gmail Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#457B9D] dark:text-[#7FD1D8] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="qsb-newsletter-email"
                type="email"
                required
                minLength={BLUEPRINT_LIMITS.emailMin}
                maxLength={BLUEPRINT_LIMITS.emailMax}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@gmail.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] placeholder:text-[#457B9D]/60 dark:placeholder:text-[#9CC3D5]/60 focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
          <div className="sm:col-span-7 space-y-1.5">
            <label
              htmlFor="qsb-newsletter-track"
              className="block text-xs font-mono text-[#123A57] dark:text-[#EBF5F7]"
            >
              Focus Area
            </label>
            <select
              id="qsb-newsletter-track"
              value={interestedTrack}
              onChange={(e) => setInterestedTrack(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#CFE3E2] dark:border-[#233D54] bg-white dark:bg-[#0B1826] text-sm text-[#123A57] dark:text-[#EBF5F7] focus:outline-none focus:border-[#457B9D] dark:focus:border-[#7FD1D8]"
            >
              {INTEREST_TRACKS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-5">
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#123A57] dark:bg-[#2F6F95] hover:bg-[#457B9D] dark:hover:bg-[#3B82AC] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {submitting
                  ? 'Unlocking...'
                  : careerAccess?.unlocked
                  ? 'Update Preferences'
                  : 'Unlock Careers'}
              </span>
            </button>
          </div>
        </div>

        {formError && (
          <p className="text-xs text-[#E63946] dark:text-[#FFBCC2] font-medium">{formError}</p>
        )}

        {justSubscribed && (
          <p className="text-xs text-[#123A57] dark:text-[#EBF5F7] font-medium">
            Unlocked! You are subscribed to dispatches written by B P K Siddharth (Founder Q-Sandbox).
          </p>
        )}
      </form>
    </div>
  );
};
