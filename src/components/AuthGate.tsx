import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  Moon,
  RefreshCw,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import {
  BLUEPRINT_LIMITS,
  auth,
  formatFirebaseAuthError,
  refreshAuthUser,
  resendVerificationEmail,
  sendPasswordReset,
  signInUserWithGoogle,
  signInWithEmail,
  signOutCurrentUser,
  signUpWithEmail,
} from '../lib/firebase';
import { ThemeMode } from '../lib/deviceCredential';

type AuthMode = 'signin' | 'signup' | 'reset';

interface AuthContextValue {
  user: User | null;
  emailVerified: boolean;
  isAuthenticated: boolean;
  authReady: boolean;
  authPromptOpen: boolean;
  pendingPath: string | null;
  requestAuth: (targetPath?: string) => void;
  closeAuthPrompt: () => void;
  consumePendingPath: () => string | null;
  signOut: () => Promise<void>;
  refreshVerification: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  emailVerified: false,
  isAuthenticated: false,
  authReady: false,
  authPromptOpen: false,
  pendingPath: null,
  requestAuth: () => {},
  closeAuthPrompt: () => {},
  consumePendingPath: () => null,
  signOut: async () => {},
  refreshVerification: async () => false,
});

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}

const RESEND_COOLDOWN_SEC = 60;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [pendingPath, setPendingPath] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      const verified = Boolean(nextUser?.emailVerified);
      setUser(nextUser);
      setEmailVerified(verified);
      setAuthReady(true);
      if (nextUser && verified) {
        setAuthPromptOpen(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const refreshVerification = useCallback(async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    const refreshed = await refreshAuthUser(current);
    const verified = Boolean(refreshed?.emailVerified);
    setUser(refreshed);
    setEmailVerified(verified);
    if (verified) {
      setAuthPromptOpen(false);
    }
    return verified;
  }, []);

  const requestAuth = useCallback((targetPath?: string) => {
    if (targetPath) {
      setPendingPath(targetPath);
    }
    setAuthPromptOpen(true);
  }, []);

  const closeAuthPrompt = useCallback(() => {
    setAuthPromptOpen(false);
  }, []);

  const consumePendingPath = useCallback(() => {
    const current = pendingPath;
    setPendingPath(null);
    return current;
  }, [pendingPath]);

  const handleSignOut = useCallback(async () => {
    await signOutCurrentUser();
    setEmailVerified(false);
    setAuthPromptOpen(false);
    setPendingPath(null);
  }, []);

  const isAuthenticated = Boolean(user && emailVerified);

  return (
    <AuthContext.Provider
      value={{
        user,
        emailVerified,
        isAuthenticated,
        authReady,
        authPromptOpen,
        pendingPath,
        requestAuth,
        closeAuthPrompt,
        consumePendingPath,
        signOut: handleSignOut,
        refreshVerification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

interface AuthGateScreenProps {
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  onBackHome?: () => void;
}

export const AuthGateScreen: React.FC<AuthGateScreenProps> = ({
  themeMode,
  onToggleTheme,
  onBackHome,
}) => {
  const { user, emailVerified, authReady, refreshVerification, signOut } = useAuth();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [checkingVerify, setCheckingVerify] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = window.setTimeout(() => setCooldownSec((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [cooldownSec]);

  const checkVerificationStatus = useCallback(
    async (silent = false) => {
      if (!auth.currentUser) return;
      if (!silent) {
        setCheckingVerify(true);
        setErrorMsg(null);
        setSuccessMsg(null);
      }
      try {
        const verified = await refreshVerification();
        if (!verified && !silent) {
          setErrorMsg(
            'Your email is not verified yet. Please click the verification link in your inbox (check spam/junk too), then try again.'
          );
        }
      } catch (err) {
        if (!silent) {
          setErrorMsg(formatFirebaseAuthError(err));
        }
      } finally {
        if (!silent) {
          setCheckingVerify(false);
        }
      }
    },
    [refreshVerification]
  );

  // Auto-recheck verification when returning from email inbox tab
  useEffect(() => {
    if (!authReady || !user || emailVerified) return;
    const onFocus = () => {
      void checkVerificationStatus(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkVerificationStatus(true);
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authReady, user, emailVerified, checkVerificationStatus]);

  const handleResendVerification = useCallback(async () => {
    const current = auth.currentUser;
    if (!current || resending || cooldownSec > 0) return;
    setResending(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await resendVerificationEmail(current);
      setCooldownSec(RESEND_COOLDOWN_SEC);
      setSuccessMsg(
        `A fresh verification link has been sent to ${current.email || 'your email'}.`
      );
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setResending(false);
    }
  }, [cooldownSec, resending]);

  const handleSwitchEmail = useCallback(async () => {
    try {
      await signOut();
      setMode('signin');
      setPassword('');
      setConfirmPassword('');
      setCooldownSec(0);
      setErrorMsg(null);
      setSuccessMsg('Signed out. You can sign in with a different email.');
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    }
  }, [signOut]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleGoogleSignIn = useCallback(async () => {
    if (googleSubmitting || submitting) return;
    setGoogleSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await signInUserWithGoogle();
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setGoogleSubmitting(false);
    }
  }, [googleSubmitting, submitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (
      normalizedEmail.length < BLUEPRINT_LIMITS.emailMin ||
      normalizedEmail.length > BLUEPRINT_LIMITS.emailMax ||
      !BLUEPRINT_LIMITS.emailRegex.test(normalizedEmail)
    ) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset') {
      setSubmitting(true);
      try {
        await sendPasswordReset(normalizedEmail);
        setSuccessMsg(
          'Password reset link sent. Please check your inbox and spam folder.'
        );
      } catch (err) {
        setErrorMsg(formatFirebaseAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      if (fullName.trim().length > 60) {
        setErrorMsg('Name must be 60 characters or fewer.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(normalizedEmail, password);
      } else {
        await signUpWithEmail(normalizedEmail, password, fullName);
        setCooldownSec(RESEND_COOLDOWN_SEC);
        setSuccessMsg(
          `Verification link sent to ${normalizedEmail}. Open your inbox to confirm your email.`
        );
      }
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const renderHeader = () => (
    <div className="w-full max-w-6xl mx-auto px-5 py-5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-9 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-pastel-sky font-label text-label-md cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        )}
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel flex items-center justify-center font-headline font-bold text-sm">
            Q
          </span>
          <span className="font-headline font-bold text-lg tracking-tight text-light-on-surface dark:text-dark-on-surface">
            QSandbox
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-pastel-butter hover:border-pastel-sky cursor-pointer transition-colors"
      >
        {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    </div>
  );

  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface px-4">
        <div className="w-full max-w-sm rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-8 text-center space-y-4">
          <div className="w-11 h-11 mx-auto rounded-xl bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel flex items-center justify-center font-headline font-bold text-lg">
            Q
          </div>
          <div className="inline-flex items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Loader2 className="w-4 h-4 animate-spin text-light-secondary dark:text-pastel-sky" />
            <span>Checking your session…</span>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but email not verified yet
  if (user && !emailVerified) {
    return (
      <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
        {renderHeader()}

        <main className="flex-1 flex items-center justify-center px-4 pb-12">
          <div className="w-full max-w-md rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 sm:p-8 shadow-sm space-y-5 text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-pastel-butter/30 dark:bg-pastel-butter/20 text-light-tertiary dark:text-pastel-butter flex items-center justify-center">
              <MailCheck className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <div className="font-mono text-mono-sm uppercase tracking-wider text-light-tertiary dark:text-pastel-butter">
                Verification Required
              </div>
              <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                Check your inbox
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                We sent a verification link to{' '}
                <span className="font-semibold text-light-on-surface dark:text-dark-on-surface break-all">
                  {user.email}
                </span>
                . Click the link in that email to confirm it belongs to you and start learning.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="text-left rounded-lg border border-pastel-coral bg-pastel-coral/20 dark:bg-pastel-coral/15 px-3.5 py-2.5 flex items-start gap-2.5 font-body text-body-sm text-light-error dark:text-pastel-coral"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="text-left rounded-lg border border-pastel-mint bg-pastel-mint/20 dark:bg-pastel-mint/15 px-3.5 py-2.5 flex items-start gap-2.5 font-body text-body-sm text-light-on-surface dark:text-pastel-mint"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-light-secondary dark:text-pastel-mint" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => void checkVerificationStatus(false)}
                disabled={checkingVerify}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-lg hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                {checkingVerify ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>
                  {checkingVerify ? 'Checking status…' : "I've Verified My Email"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleResendVerification()}
                disabled={resending || cooldownSec > 0}
                className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface hover:border-pastel-sky font-label text-label-md disabled:opacity-50 transition-colors cursor-pointer"
              >
                {resending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>
                  {cooldownSec > 0
                    ? `Resend link in ${cooldownSec}s`
                    : resending
                    ? 'Sending…'
                    : 'Resend Verification Email'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => void handleSwitchEmail()}
                className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-pastel-coral font-label text-label-md transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Use a different email</span>
              </button>
            </div>

            <p className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              Tip: Check your Spam or Promotions folder if you don&apos;t see the email right away. This tab unlocks automatically when you return after verifying.
            </p>
          </div>
        </main>
      </div>
    );
  }

  // Sign In / Create Account / Reset Password screen
  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
      {renderHeader()}

      <main className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-md rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1.5 text-center">
            <div className="inline-flex items-center gap-1.5 font-mono text-mono-sm uppercase tracking-wider text-light-secondary dark:text-pastel-mint">
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In to Learn</span>
            </div>
            <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {mode === 'signin'
                ? 'Welcome to QSandbox'
                : mode === 'signup'
                ? 'Create your account'
                : 'Reset your password'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {mode === 'signin'
                ? 'Sign in with your verified email address to open lessons, labs, and the circuit studio.'
                : mode === 'signup'
                ? 'Use a real email address — we will send a verification link to confirm your account.'
                : 'Enter your account email and we will send you a password reset link.'}
            </p>
          </div>

          {mode !== 'reset' && (
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => switchMode('signin')}
                className={`py-2 rounded-md font-label text-label-md cursor-pointer transition-colors ${
                  mode === 'signin'
                    ? 'bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => switchMode('signup')}
                className={`py-2 rounded-md font-label text-label-md cursor-pointer transition-colors ${
                  mode === 'signup'
                    ? 'bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-pastel-coral bg-pastel-coral/20 dark:bg-pastel-coral/15 px-3.5 py-2.5 flex items-start gap-2.5 font-body text-body-sm text-light-error dark:text-pastel-coral"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-lg border border-pastel-mint bg-pastel-mint/20 dark:bg-pastel-mint/15 px-3.5 py-2.5 flex items-start gap-2.5 font-body text-body-sm text-light-on-surface dark:text-pastel-mint"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-light-secondary dark:text-pastel-mint" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode !== 'reset' && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={googleSubmitting || submitting}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:border-pastel-sky text-light-on-surface dark:text-dark-on-surface font-label text-label-lg disabled:opacity-60 transition-colors cursor-pointer"
              >
                {googleSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                    />
                  </svg>
                )}
                <span>
                  {googleSubmitting ? 'Opening Google…' : 'Continue with Google'}
                </span>
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
                <span className="font-mono text-mono-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  or use email
                </span>
                <div className="flex-1 h-px bg-light-outline-variant dark:bg-dark-outline-variant" />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-fullname"
                  className="block font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                >
                  Full name{' '}
                  <span className="font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    (optional)
                  </span>
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-fullname"
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-secondary dark:focus:border-pastel-mint"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={BLUEPRINT_LIMITS.emailMax}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-secondary dark:focus:border-pastel-mint"
                />
              </div>
            </div>

            {mode !== 'reset' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="auth-password"
                    className="block font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="font-label text-label-md text-light-secondary dark:text-pastel-sky hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'signup' ? 'At least 6 characters' : 'Enter your password'
                    }
                    className="w-full min-h-[42px] pl-9 pr-10 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-secondary dark:focus:border-pastel-mint"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-confirm-password"
                  className="block font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-secondary dark:focus:border-pastel-mint"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-light-primary-container dark:bg-pastel-mint text-light-on-primary dark:text-on-pastel font-label text-label-lg hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === 'signin'
                  ? submitting
                    ? 'Signing in…'
                    : 'Sign In with Email'
                  : mode === 'signup'
                  ? submitting
                    ? 'Creating account…'
                    : 'Create Account & Verify Email'
                  : submitting
                  ? 'Sending link…'
                  : 'Send Reset Link'}
              </span>
            </button>
          </form>

          {mode === 'reset' && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="font-label text-label-md text-light-secondary dark:text-pastel-sky hover:underline cursor-pointer"
              >
                ← Back to Sign In
              </button>
            </div>
          )}

          <p className="font-body text-[12px] text-center text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            Verified email sign-in is required to access learning pages. Accounts are secured by Firebase Authentication.
          </p>
        </div>
      </main>
    </div>
  );
};
