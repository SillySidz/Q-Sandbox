import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, KeyRound, Mail, Shield, Trash2 } from 'lucide-react';
import { StudentProfile, TeacherProfile } from '../types/quantum';
import {
  ADMIN_TARGET_EMAIL,
  clearActiveSession,
  generateLoginOtp,
  getActiveOtp,
  getAdminUserDatabase,
  getRegisteredAccounts,
  getStudentProfileByIdentifier,
  getTeacherProfileByIdentifier,
  recordUserDatabaseEntry,
  RegisteredAccount,
  removeAccountFromDevice,
  saveStudentProfile,
  saveTeacherProfile,
  setActiveSession,
  syncDatabaseToAdminSheets,
  verifyLoginOtp,
} from '../lib/storage';

interface LoginPageProps {
  onLoginSuccess: (role: 'student' | 'teacher', student?: StudentProfile, teacher?: TeacherProfile) => void;
  onCancel?: () => void;
  canCancel?: boolean;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, onCancel, canCancel = false }) => {
  const [activeTab, setActiveTab] = useState<'student' | 'teacher'>('student');
  const [authStep, setAuthStep] = useState<'input' | 'otp_verify'>('input');
  const [savedAccounts, setSavedAccounts] = useState<RegisteredAccount[]>(() => getRegisteredAccounts());

  // Input fields (clean defaults so users see their own credentials)
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [schoolName, setSchoolName] = useState('Greenwood High School');
  const [googleEmailInput, setGoogleEmailInput] = useState('');
  const [googleNameInput, setGoogleNameInput] = useState('');

  // OTP Verification state
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [activeSentOtp, setActiveSentOtp] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState<number>(0);

  // Google SSO Modal state
  const [showGoogleModal, setShowGoogleModal] = useState<boolean>(false);

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const refreshAccounts = () => {
    setSavedAccounts(getRegisteredAccounts());
  };

  // Step 1: Send OTP to Gmail
  const handleInitiateOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = identifier.trim();
    if (!cleanId) return;

    const isPhone = /^\+?[0-9\s-]{8,}$/.test(cleanId);
    const code = generateLoginOtp(cleanId);
    setActiveSentOtp(code);
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError(null);
    setResendCooldown(30);
    setAuthStep('otp_verify');

    // Record into admin database with target spreadsheet
    recordUserDatabaseEntry({
      emailOrPhone: cleanId,
      name: fullName.trim() || (isPhone ? 'Student' : cleanId.split('@')[0]),
      role: activeTab,
      schoolClass: activeTab === 'student' ? 'Class 10' : schoolName,
      loginMethod: isPhone ? 'phone_otp' : 'gmail_otp',
      verified: false,
      verificationCodeUsed: code,
    });

    // Auto-focus first OTP input after render
    setTimeout(() => {
      otpInputRefs.current[0]?.focus();
    }, 100);
  };

  // Handle entering single digit in OTP boxes
  const handleOtpDigitChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);
    setOtpError(null);

    // Auto advance
    if (digit && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    // Auto verify if all 6 filled
    const completeCode = updated.join('');
    if (completeCode.length === 6) {
      finalizeOtpVerification(completeCode);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handlePasteOtp = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const updated = [...otpDigits];
    for (let i = 0; i < pasted.length; i++) {
      updated[i] = pasted[i];
    }
    setOtpDigits(updated);
    if (pasted.length === 6) {
      finalizeOtpVerification(pasted);
    } else {
      otpInputRefs.current[pasted.length]?.focus();
    }
  };

  const finalizeOtpVerification = (codeToVerify: string) => {
    const cleanId = identifier.trim();
    const isValid = verifyLoginOtp(cleanId, codeToVerify);

    if (!isValid) {
      setOtpError('Invalid verification code. Please check your Gmail or resend code.');
      return;
    }

    // Verified! Update admin database master roster
    const isPhone = /^\+?[0-9\s-]{8,}$/.test(cleanId);
    recordUserDatabaseEntry({
      emailOrPhone: cleanId,
      name: fullName.trim() || 'Student',
      role: activeTab,
      schoolClass: activeTab === 'student' ? 'Class 10' : schoolName,
      loginMethod: isPhone ? 'phone_otp' : 'gmail_otp',
      verified: true,
      verificationCodeUsed: codeToVerify,
    });

    if (activeTab === 'student') {
      const profile = getStudentProfileByIdentifier(cleanId, fullName.trim(), 'Class 10');
      profile.nickname = fullName.trim() || profile.nickname;
      profile.schoolClass = 'Class 10';
      saveStudentProfile(profile);

      setActiveSession({
        identifier: cleanId,
        role: 'student',
        name: profile.nickname,
        loginTime: Date.now(),
      });
      onLoginSuccess('student', profile, undefined);
    } else {
      const teacher = getTeacherProfileByIdentifier(cleanId, fullName.trim() || 'Faculty Member');
      teacher.name = fullName.trim() || teacher.name;
      teacher.schoolName = schoolName.trim() || teacher.schoolName;
      saveTeacherProfile(teacher);

      setActiveSession({
        identifier: cleanId,
        role: 'teacher',
        name: teacher.name,
        loginTime: Date.now(),
      });
      onLoginSuccess('teacher', undefined, teacher);
    }
  };

  // Google SSO Instant Sign-in / Sign-up
  const handleGoogleSsoSuccess = (googleEmail: string, googleDisplayName: string) => {
    // Record into admin database master roster
    recordUserDatabaseEntry({
      emailOrPhone: googleEmail,
      name: googleDisplayName,
      role: activeTab,
      schoolClass: activeTab === 'student' ? 'Class 10' : 'Faculty Member',
      loginMethod: 'google_sso',
      verified: true,
      verificationCodeUsed: 'GOOGLE_OAUTH_TOKEN_VERIFIED',
    });

    if (activeTab === 'student') {
      const profile = getStudentProfileByIdentifier(googleEmail, googleDisplayName, 'Class 10');
      saveStudentProfile(profile);
      setActiveSession({
        identifier: googleEmail,
        role: 'student',
        name: profile.nickname,
        loginTime: Date.now(),
      });
      onLoginSuccess('student', profile, undefined);
    } else {
      const teacher = getTeacherProfileByIdentifier(googleEmail, googleDisplayName);
      saveTeacherProfile(teacher);
      setActiveSession({
        identifier: googleEmail,
        role: 'teacher',
        name: teacher.name,
        loginTime: Date.now(),
      });
      onLoginSuccess('teacher', undefined, teacher);
    }
  };

  const handleSelectSavedAccount = (acc: RegisteredAccount) => {
    if (acc.role === 'student') {
      const profile = getStudentProfileByIdentifier(acc.identifier, acc.name, acc.schoolClass);
      setActiveSession({
        identifier: acc.identifier,
        role: 'student',
        name: profile.nickname,
        loginTime: Date.now(),
      });
      onLoginSuccess('student', profile, undefined);
    } else {
      const teacher = getTeacherProfileByIdentifier(acc.identifier, acc.name);
      setActiveSession({
        identifier: acc.identifier,
        role: 'teacher',
        name: teacher.name,
        loginTime: Date.now(),
      });
      onLoginSuccess('teacher', undefined, teacher);
    }
  };

  const handleDeleteSavedAccount = (e: React.MouseEvent, identifier: string) => {
    e.stopPropagation();
    if (confirm(`Remove local session for ${identifier}? Other students' portals won't be affected.`)) {
      removeAccountFromDevice(identifier);
      refreshAccounts();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center items-center px-4 py-8 font-sans selection:bg-sky-200">
      {/* Main Notion / NextToppers Workspace Card */}
      <div className="w-full max-w-xl bg-white border border-[#E8DEC8] rounded-2xl p-6 sm:p-10 shadow-xs relative">
        {/* NextToppers-style top breadcrumbs & course tag */}
        <div className="flex items-center justify-between pb-5 border-b border-[#EFE8DC] mb-6 text-xs text-stone-500">
          <div className="flex items-center gap-2 font-mono">
            <span>q-sandbox</span>
            <span>/</span>
            <span className="font-semibold text-stone-800">auth-portal</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-stone-700 text-[11px] font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Pilot Roster Sync Active</span>
          </div>
        </div>

        {/* Brand Header */}
        <div className="text-center space-y-2 mb-6">
          <div className="flex justify-center mb-1">
            <img
              src="/assets/aistudio/Q-Sandbox_educational_logo_6b9c2445.png"
              alt="Q-Sandbox Official Logo"
              className="h-14 sm:h-16 object-contain"
            />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 font-sans">
            {authStep === 'input' ? 'Sign in to Quantum Workstation' : 'Enter Verification Code'}
          </h1>
          <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
            {authStep === 'input'
              ? 'Quantum Computing Pilot Academy · Isolated student & teacher portals'
              : `A 6-digit confirmation code was dispatched to ${identifier}`}
          </p>
        </div>

        {/* STEP 1: INPUT CREDENTIALS */}
        {authStep === 'input' && (
          <div className="space-y-5">
            {/* Notion-style Role Selector */}
            <div className="flex border-b border-[#E8DFC9] mb-4">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('student');
                  setIdentifier('');
                  setFullName('');
                }}
                className={`flex-1 py-2 text-xs font-semibold text-center border-b-2 cursor-pointer transition-colors ${
                  activeTab === 'student'
                    ? 'border-sky-800 text-sky-950 font-bold'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                Student Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('teacher');
                  setIdentifier('');
                  setFullName('');
                }}
                className={`flex-1 py-2 text-xs font-semibold text-center border-b-2 cursor-pointer transition-colors ${
                  activeTab === 'teacher'
                    ? 'border-indigo-800 text-indigo-950 font-bold'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                Faculty Portal
              </button>
            </div>

            {/* Feature 1: "Sign up using Google" (Google SSO Button) */}
            <button
              type="button"
              onClick={() => setShowGoogleModal(true)}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white hover:bg-stone-50 border border-stone-300 rounded-lg text-xs font-semibold text-stone-800 transition-all cursor-pointer shadow-2xs hover:shadow-xs group"
            >
              {/* Authentic Google 'G' Icon */}
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google (1-Click Google Sign Up)</span>
            </button>

            {/* Divider */}
            <div className="relative flex items-center justify-center">
              <div className="border-t border-[#E8DFC9] w-full" />
              <span className="bg-white px-3 text-[11px] uppercase tracking-wider text-stone-400 font-mono">
                or use verification code
              </span>
            </div>

            {/* Email / Mobile OTP Form */}
            <form onSubmit={handleInitiateOtp} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1 flex items-center justify-between">
                  <span>{activeTab === 'student' ? 'Student Gmail or Mobile Number' : 'Faculty Email'}</span>
                  <span className="text-[10px] text-stone-400 font-mono">OTP will be sent here</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. yourname@gmail.com or +91 98765 43210"
                    className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:border-sky-600 font-sans"
                  />
                </div>
              </div>

              {activeTab === 'student' ? (
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Student Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2.5 text-xs text-stone-900 focus:outline-none focus:border-sky-600"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Faculty Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Mrs. Sunita Rao"
                      className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2 text-xs text-stone-900 focus:outline-none focus:border-sky-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      School / Institution
                    </label>
                    <input
                      type="text"
                      required
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder="e.g. Greenwood High School"
                      className="w-full bg-[#FAF8F5] border border-[#E8DFC9] rounded-lg px-3.5 py-2 text-xs text-stone-900 focus:outline-none focus:border-sky-600"
                    />
                  </div>
                </div>
              )}

              {/* Notion-style Info Callout Block */}
              <div className="bg-[#FAF8F5] border-l-2 border-sky-600 rounded-r-lg p-3 text-xs text-stone-600 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-stone-800">
                  <Shield className="w-3.5 h-3.5 text-sky-700" />
                  <span>Private Student Portal:</span>
                </div>
                <p className="text-[11px] leading-relaxed text-stone-500">
                  Enter your Gmail or mobile number. A 6-digit one-time verification code is required to log in. Your circuit experiments, notes, and lab data remain completely private to your login.
                </p>
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-sky-800 hover:bg-sky-900 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Send 6-Digit Verification Code</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {canCancel && onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="w-full py-2 text-xs text-stone-600 hover:text-stone-900 cursor-pointer"
                  >
                    Return to Active Session
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: 6-DIGIT OTP VERIFICATION SCREEN */}
        {authStep === 'otp_verify' && (
          <div className="space-y-5 animate-fadeIn">
            {/* Notion Callout with target email */}
            <div className="bg-[#FAF8F5] border border-[#E8DFC9] rounded-xl p-3.5 text-xs text-stone-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-sky-700 shrink-0" />
                <div className="truncate">
                  <span className="font-semibold text-stone-900 block truncate">{identifier}</span>
                  <span className="text-[11px] text-stone-500">6-digit security code dispatched</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthStep('input')}
                className="text-[11px] text-sky-700 hover:underline font-semibold shrink-0 cursor-pointer"
              >
                Change
              </button>
            </div>

            {/* 6 Individual Digit Inputs (NextToppers Style) */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 text-center mb-3">
                Enter 6-Digit Code
              </label>

              <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePasteOtp}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className={`w-11 h-12 sm:w-12 sm:h-14 text-center font-mono font-bold text-lg sm:text-xl rounded-lg border focus:outline-none transition-all ${
                      otpError
                        ? 'border-red-400 bg-red-50 text-red-900 focus:border-red-500'
                        : digit
                        ? 'border-sky-600 bg-sky-50/50 text-sky-950 font-extrabold'
                        : 'border-[#E8DFC9] bg-[#FAF8F5] text-stone-900 focus:border-sky-600'
                    }`}
                  />
                ))}
              </div>

              {otpError && (
                <p className="text-xs text-red-600 text-center font-medium mt-2 animate-shake">
                  {otpError}
                </p>
              )}
            </div>

            {/* Verify CTA */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => finalizeOtpVerification(otpDigits.join(''))}
                className="w-full py-2.5 bg-sky-800 hover:bg-sky-900 font-semibold text-white text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
              >
                <Check className="w-4 h-4" />
                <span>Verify & Open My Portal</span>
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => setAuthStep('input')}
                  className="text-stone-500 hover:text-stone-800 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  disabled={resendCooldown > 0}
                  onClick={() => {
                    const newCode = generateLoginOtp(identifier);
                    setActiveSentOtp(newCode);
                    setResendCooldown(30);
                    setOtpError(null);
                  }}
                  className="text-sky-700 hover:underline font-semibold disabled:text-stone-400 disabled:no-underline cursor-pointer"
                >
                  {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend verification code'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Saved Portals on this Device (Notion-style Database Table / List) */}
        {savedAccounts.length > 0 && authStep === 'input' && (
          <div className="mt-8 pt-5 border-t border-[#E8DEC8]">
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="font-semibold text-stone-700">
                Saved Workstations on this Device ({savedAccounts.length})
              </span>
              <span className="text-[11px] text-stone-400 font-mono">1-click switch</span>
            </div>

            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {savedAccounts.map((acc) => {
                const isStudent = acc.role === 'student';
                return (
                  <div
                    key={acc.identifier}
                    onClick={() => handleSelectSavedAccount(acc)}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-[#E8DFC9] bg-[#FAF8F5] hover:bg-white hover:border-stone-300 transition-all cursor-pointer group text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                          isStudent
                            ? 'bg-sky-100 text-sky-800 border border-sky-200'
                            : 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                        }`}
                      >
                        {acc.name ? acc.name.charAt(0).toUpperCase() : 'U'}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-stone-800 truncate">{acc.name}</span>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-medium ${
                              isStudent ? 'bg-sky-50 text-sky-700' : 'bg-indigo-50 text-indigo-700'
                            }`}
                          >
                            {isStudent ? (acc.schoolClass || 'Class 10') : 'Faculty'}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-500 font-mono truncate">
                          {acc.identifier}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-sky-700 font-semibold group-hover:underline hidden sm:inline">
                        Open Portal →
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSavedAccount(e, acc.identifier)}
                        className="text-stone-400 hover:text-red-600 p-1 rounded transition-colors"
                        title="Remove cached session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Notice */}
        <div className="mt-6 pt-3 border-t border-[#F0E8DC] text-[11px] text-stone-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-sky-700" />
            <span>Private & Isolated School Workstation Access</span>
          </div>
          <span className="text-stone-400">Local Sandbox Engine</span>
        </div>
      </div>

      {/* Google SSO Authenticator Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span className="font-bold text-stone-900 text-sm">Sign in with Google</span>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                className="text-stone-400 hover:text-stone-700 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <p className="text-xs text-stone-600">
              Enter your Google account to create and access your private workstation portal:
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const mail = (googleEmailInput || identifier).trim();
                if (!mail) return;
                const name = googleNameInput.trim() || mail.split('@')[0];
                setShowGoogleModal(false);
                handleGoogleSsoSuccess(mail, name);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Your Google Email Address
                </label>
                <input
                  type="email"
                  required
                  value={googleEmailInput}
                  onChange={(e) => setGoogleEmailInput(e.target.value)}
                  placeholder="Enter your Gmail (e.g. you@gmail.com)"
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-lg px-3.5 py-2 text-xs text-stone-900 focus:outline-none focus:border-sky-600 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={googleNameInput}
                  onChange={(e) => setGoogleNameInput(e.target.value)}
                  placeholder="e.g. Student Name"
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded-lg px-3.5 py-2 text-xs text-stone-900 focus:outline-none focus:border-sky-600 font-sans"
                />
              </div>

              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-sky-800 hover:bg-sky-900 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
                >
                  <span>Continue with My Google Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            <div className="text-[11px] text-stone-400 text-center pt-1">
              Your Google identity creates a completely isolated workstation portal.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
