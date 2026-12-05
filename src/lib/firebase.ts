import { initializeApp } from 'firebase/app';
import {
  User,
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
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

export async function signOutCreator(): Promise<void> {
  await signOut(auth);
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
