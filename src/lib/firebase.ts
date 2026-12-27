import { initializeApp } from 'firebase/app';
import {
  User,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const PRIMARY_CREATOR_EMAIL = 'sidz.official1@gmail.com';
export const CREATOR_ADMIN_EMAILS = [PRIMARY_CREATOR_EMAIL] as const;

export const NEWSLETTER_CATEGORIES = [
  'Quantum Careers',
  'Quantum Algorithms',
  'Quantum Hardware',
  'CBSE & College Prep',
  'Creator Dispatch',
] as const;

export type NewsletterCategory = (typeof NEWSLETTER_CATEGORIES)[number];

export const BLUEPRINT_LIMITS = {
  subscriberNameMin: 2,
  subscriberNameMax: 80,
  emailMin: 6,
  emailMax: 120,
  emailRegex: /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/,
  trackMin: 2,
  trackMax: 80,
  sourcePageMax: 80,
  postTitleMin: 4,
  postTitleMax: 160,
  postSlugMin: 2,
  postSlugMax: 120,
  postSlugRegex: /^[a-zA-Z0-9_\-]+$/,
  postSummaryMin: 10,
  postSummaryMax: 400,
  postContentMin: 20,
  postContentMax: 15000,
};

const app = initializeApp(firebaseConfig);

// CRITICAL: Pass firebaseConfig.firestoreDatabaseId so Enterprise Firestore database connects properly
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
  login_hint: PRIMARY_CREATOR_EMAIL,
});

export function isVerifiedCreatorUser(user: User | null | undefined): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return user.email.toLowerCase() === PRIMARY_CREATOR_EMAIL;
}

export async function signInCreatorWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  if (!isVerifiedCreatorUser(result.user)) {
    await signOut(auth);
    throw new Error(
      `Access denied: Only ${PRIMARY_CREATOR_EMAIL} is authorized to sign in as Creator and publish newsletters.`
    );
  }
  return result.user;
}

export const userGoogleProvider = new GoogleAuthProvider();
userGoogleProvider.setCustomParameters({
  prompt: 'select_account',
});

export async function signInUserWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, userGoogleProvider);
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const trimmedEmail = email.trim().toLowerCase();
  const result = await signInWithEmailAndPassword(auth, trimmedEmail, password);
  return result.user;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<User> {
  const trimmedEmail = email.trim().toLowerCase();
  const result = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
  const safeName = displayName?.trim().slice(0, 60);
  if (safeName) {
    try {
      await updateProfile(result.user, { displayName: safeName });
    } catch {
      // Non-fatal: account is already created
    }
  }
  try {
    await sendEmailVerification(result.user);
  } catch {
    // Non-fatal: user can request verification again later
  }
  return result.user;
}

export async function sendPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function refreshAuthUser(user: User): Promise<User | null> {
  await user.reload();
  return auth.currentUser;
}

export async function signOutCurrentUser(): Promise<void> {
  await signOut(auth);
}

export async function signOutCreator(): Promise<void> {
  await signOut(auth);
}

export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please try again or create an account.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and retry.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled. Please try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    case 'auth/unauthorized-domain': {
      const host =
        typeof window !== 'undefined' && window.location?.hostname
          ? window.location.hostname
          : 'this domain';
      return `Google sign-in is blocked because "${host}" is not in Firebase Console → Authentication → Settings → Authorized domains.`;
    }
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Enable it under Authentication → Sign-in method → Email/Password.';
    default:
      if (error instanceof Error && error.message) {
        return error.message.replace(/^Firebase:\s*/i, '').trim();
      }
      return 'Authentication failed. Please try again.';
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}
