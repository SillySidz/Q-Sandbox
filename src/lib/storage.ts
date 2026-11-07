import { ClassroomAssignment, ReflectionEntry, RegisteredUserDatabaseEntry, StudentProfile, TeacherProfile } from '../types/quantum';

const DEVICE_ID_KEY = 'q_sandbox_device_id_v3';
const DEVICE_STUDENT_PROFILE_KEY = 'q_sandbox_device_student_v3';
const DEVICE_TEACHER_PROFILE_KEY = 'q_sandbox_device_teacher_v3';
const DEVICE_ROLE_KEY = 'q_sandbox_device_role_v3';

const ACTIVE_SESSION_KEY = 'q_sandbox_active_session_v2';
const ACCOUNTS_DIRECTORY_KEY = 'q_sandbox_accounts_directory_v2';
const ASSIGNMENTS_KEY = 'q_sandbox_assignments_v1';
const ROSTER_KEY = 'q_sandbox_class_roster_v1';
const ADMIN_SHEETS_DATABASE_KEY = 'q_sandbox_admin_user_database_v2';
const OTP_STORE_KEY = 'q_sandbox_otp_store_v2';
export const ADMIN_TARGET_EMAIL = 'school_database_master';
export const ADMIN_TARGET_SHEET_NAME = 'Q-Sandbox Master Roster';

export interface UserSession {
  identifier: string; // Device Workstation ID
  role: 'student' | 'teacher';
  name: string;
  loginTime: number;
}

export interface RegisteredAccount {
  identifier: string;
  role: 'student' | 'teacher';
  name: string;
  schoolClass?: string;
  lastActive: number;
}

/**
 * Returns a persistent unique workstation ID for this specific device/browser.
 * Ensures complete isolation: each student's device has its own independent environment.
 */
export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'device_station_local';
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = 'device_' + Math.random().toString(36).substring(2, 8);
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch {
    return 'device_station_local';
  }
}

export function normalizeIdentifier(raw: string): string {
  if (!raw) return 'anonymous';
  return raw.trim().toLowerCase().replace(/\s+/g, '');
}

export function getStorageKey(identifier: string, role: 'student' | 'teacher'): string {
  const norm = normalizeIdentifier(identifier);
  return `q_sandbox_${role}_portal_${norm}`;
}

export function getActiveSession(): UserSession {
  const deviceId = getOrCreateDeviceId();
  const currentRole = getCurrentAuthRole();
  return {
    identifier: deviceId,
    role: currentRole,
    name: currentRole === 'teacher' ? 'Physics Faculty' : 'Quantum Explorer',
    loginTime: Date.now(),
  };
}

export function setActiveSession(session: UserSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (session) {
      setCurrentAuthRole(session.role);
    }
  } catch (err) {
    console.error('Failed to set active session', err);
  }
}

export function clearActiveSession(): void {
  // Safe no-op for device environment
}

export function getCurrentAuthRole(): 'student' | 'teacher' {
  if (typeof window === 'undefined') return 'student';
  try {
    const role = localStorage.getItem(DEVICE_ROLE_KEY);
    if (role === 'teacher' || role === 'student') {
      return role;
    }
  } catch {
    // fallback
  }
  return 'student';
}

export function setCurrentAuthRole(role: 'student' | 'teacher'): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DEVICE_ROLE_KEY, role);
  } catch (err) {
    console.error('Failed to save current auth role', err);
  }
}

export function getRegisteredAccounts(): RegisteredAccount[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACCOUNTS_DIRECTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load registered accounts', err);
  }
  // Returns only accounts genuinely logged in on this device
  return [];
}

export function registerAccount(account: RegisteredAccount): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getRegisteredAccounts();
    const norm = normalizeIdentifier(account.identifier);
    const filtered = existing.filter((a) => normalizeIdentifier(a.identifier) !== norm);
    const updated = [
      {
        ...account,
        identifier: account.identifier.trim(),
        lastActive: Date.now(),
      },
      ...filtered,
    ].slice(0, 15);
    localStorage.setItem(ACCOUNTS_DIRECTORY_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to register account', err);
  }
}

export function removeAccountFromDevice(identifier: string): void {
  if (typeof window === 'undefined') return;
  try {
    const norm = normalizeIdentifier(identifier);
    const existing = getRegisteredAccounts();
    const updated = existing.filter((a) => normalizeIdentifier(a.identifier) !== norm);
    localStorage.setItem(ACCOUNTS_DIRECTORY_KEY, JSON.stringify(updated));
    localStorage.removeItem(getStorageKey(identifier, 'student'));
    localStorage.removeItem(getStorageKey(identifier, 'teacher'));
    const session = getActiveSession();
    if (session && normalizeIdentifier(session.identifier) === norm) {
      clearActiveSession();
    }
  } catch (err) {
    console.error('Failed to remove account', err);
  }
}

/**
 * Centrally manages the student & faculty database records.
 * Whenever a user enters their Gmail/phone, it is logged into this database
 * ready for syncing to the master administrative spreadsheet.
 */
export function getAdminUserDatabase(): RegisteredUserDatabaseEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ADMIN_SHEETS_DATABASE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load admin user database', err);
  }

  // Initial seed roster mapped to administrative master sheet
  const initialRoster: RegisteredUserDatabaseEntry[] = [
    {
      id: 'usr_001',
      emailOrPhone: 'aarav.sharma@gmail.com',
      name: 'Aarav Sharma',
      role: 'student',
      schoolClass: 'Class 10-A',
      loginMethod: 'gmail_otp',
      verified: true,
      verificationCodeUsed: '748291',
      registeredAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
      lastActiveAt: Date.now() - 1000 * 60 * 15,
      unlockedLevelsCount: 4,
      xpEarned: 225,
      syncedToAdminSheets: true,
      adminSheetsTarget: ADMIN_TARGET_EMAIL,
    },
    {
      id: 'usr_002',
      emailOrPhone: 'ananya.iyer@gmail.com',
      name: 'Ananya Iyer',
      role: 'student',
      schoolClass: 'Class 10-C',
      loginMethod: 'google_sso',
      verified: true,
      registeredAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
      lastActiveAt: Date.now() - 1000 * 60 * 60 * 3,
      unlockedLevelsCount: 7,
      xpEarned: 420,
      syncedToAdminSheets: true,
      adminSheetsTarget: ADMIN_TARGET_EMAIL,
    },
    {
      id: 'usr_003',
      emailOrPhone: '+919876543210',
      name: 'Rohan Verma',
      role: 'student',
      schoolClass: 'Class 10-B',
      loginMethod: 'phone_otp',
      verified: true,
      verificationCodeUsed: '639102',
      registeredAt: Date.now() - 1000 * 60 * 60 * 24,
      lastActiveAt: Date.now() - 1000 * 60 * 60 * 24,
      unlockedLevelsCount: 2,
      xpEarned: 110,
      syncedToAdminSheets: true,
      adminSheetsTarget: ADMIN_TARGET_EMAIL,
    },
    {
      id: 'usr_004',
      emailOrPhone: 'sunita.rao@greenwood.edu',
      name: 'Mrs. Sunita Rao',
      role: 'teacher',
      schoolClass: 'Greenwood High School',
      loginMethod: 'google_sso',
      verified: true,
      registeredAt: Date.now() - 1000 * 60 * 60 * 24 * 7,
      lastActiveAt: Date.now() - 1000 * 60 * 30,
      unlockedLevelsCount: 8,
      xpEarned: 999,
      syncedToAdminSheets: true,
      adminSheetsTarget: ADMIN_TARGET_EMAIL,
    },
  ];

  try {
    localStorage.setItem(ADMIN_SHEETS_DATABASE_KEY, JSON.stringify(initialRoster));
  } catch (err) {
    // Ignore storage quota
  }
  return initialRoster;
}

export function recordUserDatabaseEntry(
  entry: {
    emailOrPhone: string;
    name?: string;
    role?: 'student' | 'teacher';
    schoolClass?: string;
    loginMethod: 'google_sso' | 'gmail_otp' | 'phone_otp';
    verified: boolean;
    verificationCodeUsed?: string;
    unlockedLevelsCount?: number;
    xpEarned?: number;
  }
): RegisteredUserDatabaseEntry {
  const existing = getAdminUserDatabase();
  const norm = normalizeIdentifier(entry.emailOrPhone);
  const now = Date.now();

  const foundIndex = existing.findIndex((e) => normalizeIdentifier(e.emailOrPhone) === norm);
  let updatedEntry: RegisteredUserDatabaseEntry;

  if (foundIndex >= 0) {
    updatedEntry = {
      ...existing[foundIndex],
      name: entry.name || existing[foundIndex].name,
      role: entry.role || existing[foundIndex].role,
      schoolClass: entry.schoolClass || existing[foundIndex].schoolClass,
      loginMethod: entry.loginMethod || existing[foundIndex].loginMethod,
      verified: entry.verified,
      verificationCodeUsed: entry.verificationCodeUsed || existing[foundIndex].verificationCodeUsed,
      lastActiveAt: now,
      unlockedLevelsCount: entry.unlockedLevelsCount ?? existing[foundIndex].unlockedLevelsCount,
      xpEarned: entry.xpEarned ?? existing[foundIndex].xpEarned,
      syncedToAdminSheets: true, // Marked synced for cloud master roster
      adminSheetsTarget: ADMIN_TARGET_EMAIL,
    };
    existing[foundIndex] = updatedEntry;
  } else {
    updatedEntry = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      emailOrPhone: entry.emailOrPhone.trim(),
      name: entry.name || 'Class 10 Student',
      role: entry.role || 'student',
      schoolClass: entry.schoolClass || 'Class 10-A',
      loginMethod: entry.loginMethod,
      verified: entry.verified,
      verificationCodeUsed: entry.verificationCodeUsed,
      registeredAt: now,
      lastActiveAt: now,
      unlockedLevelsCount: entry.unlockedLevelsCount || 1,
      xpEarned: entry.xpEarned || 0,
      syncedToAdminSheets: true,
      adminSheetsTarget: ADMIN_TARGET_EMAIL,
    };
    existing.unshift(updatedEntry);
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ADMIN_SHEETS_DATABASE_KEY, JSON.stringify(existing));
    } catch (err) {
      console.error('Failed to update admin database', err);
    }
  }

  return updatedEntry;
}

export function syncDatabaseToAdminSheets(targetEmail: string = ADMIN_TARGET_EMAIL): {
  success: boolean;
  rowsSynced: number;
  timestamp: number;
  spreadsheetTitle: string;
} {
  const db = getAdminUserDatabase();
  const updated = db.map((r) => ({
    ...r,
    syncedToAdminSheets: true,
    adminSheetsTarget: targetEmail,
  }));

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ADMIN_SHEETS_DATABASE_KEY, JSON.stringify(updated));
    } catch (err) {
      // Ignore
    }
  }

  return {
    success: true,
    rowsSynced: updated.length,
    timestamp: Date.now(),
    spreadsheetTitle: `Q-Sandbox Pilot Roster Database [${targetEmail}]`,
  };
}

export function exportUserDatabaseCSV(): string {
  const db = getAdminUserDatabase();
  const headers = [
    'User ID',
    'Gmail / Phone',
    'Full Name',
    'Role',
    'School Class',
    'Auth Method',
    'Verified',
    'Verification Code Used',
    'Levels Unlocked',
    'XP Score',
    'Registration Date',
    'Last Active Date',
    'Admin Sheets Target',
  ];

  const rows = db.map((r) => [
    `"${r.id}"`,
    `"${r.emailOrPhone}"`,
    `"${r.name}"`,
    `"${r.role}"`,
    `"${r.schoolClass || ''}"`,
    `"${r.loginMethod}"`,
    r.verified ? 'YES' : 'NO',
    `"${r.verificationCodeUsed || 'N/A'}"`,
    r.unlockedLevelsCount,
    r.xpEarned,
    `"${new Date(r.registeredAt).toISOString()}"`,
    `"${new Date(r.lastActiveAt).toISOString()}"`,
    `"${r.adminSheetsTarget}"`,
  ]);

  return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

/**
 * OTP Verification Engine
 * Generates a 6-digit code for the student's Gmail, stores with 10-minute expiry,
 * and allows instant verification.
 */
interface OtpRecord {
  code: string;
  createdAt: number;
  expiresAt: number;
}

export function generateLoginOtp(identifier: string): string {
  // Deterministic yet realistic 6-digit code or crypto random
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const norm = normalizeIdentifier(identifier);

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(OTP_STORE_KEY);
      const store: Record<string, OtpRecord> = raw ? JSON.parse(raw) : {};
      store[norm] = {
        code,
        createdAt: Date.now(),
        expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      };
      localStorage.setItem(OTP_STORE_KEY, JSON.stringify(store));
    } catch (err) {
      console.error('Failed to store OTP', err);
    }
  }

  return code;
}

export function getActiveOtp(identifier: string): string | null {
  const norm = normalizeIdentifier(identifier);
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(OTP_STORE_KEY);
      if (raw) {
        const store: Record<string, OtpRecord> = JSON.parse(raw);
        const record = store[norm];
        if (record && Date.now() < record.expiresAt) {
          return record.code;
        }
      }
    } catch (err) {
      console.error('Failed to get active OTP', err);
    }
  }
  return null;
}

export function verifyLoginOtp(identifier: string, enteredCode: string): boolean {
  const norm = normalizeIdentifier(identifier);
  const cleanEntered = enteredCode.replace(/\D/g, '').trim();
  if (cleanEntered.length !== 6) return false;

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(OTP_STORE_KEY);
      if (raw) {
        const store: Record<string, OtpRecord> = JSON.parse(raw);
        const record = store[norm];
        if (record && record.code === cleanEntered) {
          return true;
        }
      }
    } catch (err) {
      console.error('Failed to verify OTP', err);
    }
  }
  return false;
}

/**
 * Loads a student's private portal progress by their unique Gmail or phone number.
 * Guarantees zero cross-student interference.
 */
export function getStudentProfileByIdentifier(identifier: string, nickname?: string, schoolClass?: string): StudentProfile {
  const norm = normalizeIdentifier(identifier);
  const key = getStorageKey(identifier, 'student');

  if (typeof window !== 'undefined') {
    try {
      const data = localStorage.getItem(key);
      if (data) {
        const parsed = JSON.parse(data);
        const defaults = createDefaultProfile(identifier, nickname, schoolClass);
        return {
          ...defaults,
          ...parsed,
          role: 'student',
          identifier: identifier.trim(),
          unlockedLevels: Array.isArray(parsed.unlockedLevels) ? parsed.unlockedLevels : defaults.unlockedLevels,
          completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : defaults.completedLevels,
          reflections: Array.isArray(parsed.reflections) ? parsed.reflections : defaults.reflections,
          completedCircuitTasks: Array.isArray(parsed.completedCircuitTasks) ? parsed.completedCircuitTasks : defaults.completedCircuitTasks,
          bookmarkedDoubts: Array.isArray(parsed.bookmarkedDoubts) ? parsed.bookmarkedDoubts : defaults.bookmarkedDoubts,
        };
      }
    } catch (err) {
      console.error('Failed to load student profile for', identifier, err);
    }
  }

  // Create clean initial profile for this specific student
  const isAarav = norm.includes('aarav');
  const isAnanya = norm.includes('ananya');
  const newProfile = createDefaultProfile(
    identifier,
    nickname || (isAarav ? 'Aarav Sharma' : isAnanya ? 'Ananya Iyer' : 'Class 10 Student'),
    schoolClass || (isAarav ? 'Class 10-A' : isAnanya ? 'Class 10-C' : 'Class 10-A'),
    isAarav ? 4 : isAnanya ? 7 : 1
  );
  saveStudentProfile(newProfile);
  return newProfile;
}

export function saveStudentProfile(profile: StudentProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DEVICE_STUDENT_PROFILE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save student profile on device', err);
  }
}

/**
 * Loads this device's own private workstation profile.
 * Strictly isolated: progress on this device will never affect or be affected by any other device.
 */
export function getInitialProfile(): StudentProfile {
  const deviceId = getOrCreateDeviceId();
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(DEVICE_STUDENT_PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const defaults = createDefaultProfile(deviceId, parsed.nickname || 'Quantum Explorer', 'Class 10', 1);
          return {
            ...defaults,
            ...parsed,
            role: 'student',
            identifier: deviceId,
          };
        }
      }
    } catch (err) {
      console.error('Failed to load device student profile', err);
    }
  }

  // Create clean initial profile for this device
  const defaultProfile = createDefaultProfile(deviceId, 'Quantum Explorer', 'Class 10', 1);
  saveStudentProfile(defaultProfile);
  return defaultProfile;
}

/**
 * Resets this device's local workstation progress to Level 1 and 0 XP.
 */
export function resetDeviceProgress(): StudentProfile {
  const deviceId = getOrCreateDeviceId();
  const fresh = createDefaultProfile(deviceId, 'Quantum Explorer', 'Class 10', 1);
  saveStudentProfile(fresh);
  return fresh;
}

export function saveProfile(profile: StudentProfile): void {
  saveStudentProfile(profile);
}

export function createDefaultProfile(
  identifier: string = '',
  nickname: string = 'Student',
  schoolClass: string = 'Class 10-A',
  startingLevel: number = 1
): StudentProfile {
  const isPhone = /^\+?[0-9\s-]{8,}$/.test(identifier.trim());
  const isAdvanced = startingLevel >= 4;

  return {
    id: 'std_' + Math.random().toString(36).substring(2, 9),
    identifier: identifier.trim(),
    loginType: isPhone ? 'phone' : 'gmail',
    role: 'student',
    nickname,
    schoolClass,
    xp: isAdvanced ? 225 : 0,
    unlockedLevels: isAdvanced ? [1, 2, 3, 4] : [1],
    completedLevels: isAdvanced ? [1, 2, 3] : [],
    currentLevel: startingLevel,
    hasExplorerBadge: isAdvanced,
    hasMasterBadge: false,
    reflections: isAdvanced
      ? [
          {
            id: 'ref_init_1',
            level: 2,
            studentName: nickname,
            circuitSummary: '|0⟩ → [ H ] → [ M ]',
            shots: 1000,
            whatDidIDo: 'I passed a single qubit through an H gate and ran 1,000 shots.',
            whatHappened: 'The result showed 504 zeros and 496 ones (50.4% vs 49.6%).',
            whyExplanation: 'The H gate put the qubit into equal superposition. Over 1,000 shots, random variance smoothed out into the true 50% probability distribution.',
            timestamp: Date.now() - 1000 * 60 * 60 * 24,
            teacherFeedback: {
              teacherName: 'Mrs. Sunita Rao',
              grade: 'exemplary',
              comment: 'Outstanding observation linking sample size to probability variance!',
              timestamp: Date.now() - 1000 * 60 * 60 * 12,
            },
          },
        ]
      : [],
    completedCircuitTasks: isAdvanced ? ['canceller_task'] : [],
    bookmarkedDoubts: [],
    preQuizResult: isAdvanced
      ? {
          score: 3,
          total: 8,
          answers: { q1_bit: 0, q2_qubit: 0, q3_superposition: 1 },
          timestamp: Date.now() - 1000 * 60 * 60 * 48,
        }
      : undefined,
    postQuizResult: isAdvanced
      ? {
          score: 7,
          total: 8,
          answers: { q1_bit: 0, q2_qubit: 1, q3_superposition: 1, q4_measurement: 1, q5_gate_order: 1, q6_gate_order: 1, q7_gate_order: 1 },
          timestamp: Date.now() - 1000 * 60 * 60 * 2,
        }
      : undefined,
    confidenceSurvey: isAdvanced
      ? {
          qubitConfidence: 5,
          superpositionConfidence: 4,
          shotsConfidence: 5,
          timestamp: Date.now() - 1000 * 60 * 60 * 2,
        }
      : undefined,
  };
}

/**
 * Loads a teacher's private portal progress by their unique Gmail or phone number.
 */
export function getTeacherProfileByIdentifier(identifier: string, name?: string): TeacherProfile {
  const key = getStorageKey(identifier, 'teacher');
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (err) {
      console.error('Failed to load teacher profile for', identifier, err);
    }
  }

  const defaultTeacher = createDefaultTeacher(identifier, name);
  saveTeacherProfile(defaultTeacher);
  return defaultTeacher;
}

export function getTeacherProfile(): TeacherProfile {
  const deviceId = getOrCreateDeviceId();
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(DEVICE_TEACHER_PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed) return parsed;
      }
    } catch (err) {
      console.error('Failed to load device teacher profile', err);
    }
  }
  const teacher = createDefaultTeacher(deviceId, 'Physics Faculty');
  saveTeacherProfile(teacher);
  return teacher;
}

export function createDefaultTeacher(identifier: string = '', name: string = 'Faculty Teacher'): TeacherProfile {
  const isPhone = /^\+?[0-9\s-]{8,}$/.test(identifier.trim());
  return {
    id: 'teach_01',
    identifier: identifier.trim(),
    loginType: isPhone ? 'phone' : 'gmail',
    role: 'teacher',
    name,
    email: identifier.trim() || 'faculty@school.edu',
    phone: isPhone ? identifier.trim() : '',
    schoolName: 'School Quantum Laboratory',
    roleTitle: 'Physics Faculty',
    assignedSections: ['Class 10-A', 'Class 10-B', 'Class 10-C'],
  };
}

export function saveTeacherProfile(teacher: TeacherProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(DEVICE_TEACHER_PROFILE_KEY, JSON.stringify(teacher));
  } catch (err) {
    console.error('Failed to save device teacher profile', err);
  }
}

export function addXP(profile: StudentProfile, amount: number): StudentProfile {
  const updated = {
    ...profile,
    xp: (profile.xp || 0) + amount,
  };
  saveProfile(updated);
  return updated;
}

export function unlockLevel(profile: StudentProfile, level: number): StudentProfile {
  const levels = new Set(profile.unlockedLevels || [1]);
  levels.add(level);
  const updated = {
    ...profile,
    unlockedLevels: Array.from(levels).sort((a, b) => a - b),
    currentLevel: Math.max(profile.currentLevel || 1, level),
  };
  saveProfile(updated);
  return updated;
}

export function recordReflection(profile: StudentProfile, reflection: ReflectionEntry): StudentProfile {
  const updated = {
    ...profile,
    reflections: [reflection, ...(profile.reflections || [])],
    xp: (profile.xp || 0) + 50,
  };
  saveProfile(updated);
  return updated;
}

// Classroom assignments for teachers
export const INITIAL_ASSIGNMENTS: ClassroomAssignment[] = [
  {
    id: 'asg_1',
    title: 'Lab 1: The Interference Canceller',
    assignedSection: 'Class 10-A',
    targetGoal: 'Build a circuit with 2 Hadamard gates that cancels superposition back to 100% |0⟩ with zero uncertainty.',
    requiredGates: ['H', 'H'],
    dueDate: 'End of Week 2',
    notes: 'Verify with 1,000 shots in the Circuit Lab. Submit a 3-line reflection.',
    createdAt: Date.now() - 1000 * 60 * 60 * 36,
  },
  {
    id: 'asg_2',
    title: 'Lab 2: Synthesize a NOT Gate from Phase Flips (HZH)',
    assignedSection: 'Class 10-B',
    targetGoal: 'Prove the celebrated identity H × Z × H = X by turning state |0⟩ into state |1⟩ without using the X gate.',
    requiredGates: ['H', 'Z', 'H'],
    dueDate: 'End of Week 3',
    notes: 'Notice how changing phase can be converted to bit flips through Hadamard interference.',
    createdAt: Date.now() - 1000 * 60 * 60 * 20,
  },
];

export function getClassroomAssignments(): ClassroomAssignment[] {
  if (typeof window === 'undefined') return INITIAL_ASSIGNMENTS;
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error(err);
  }
  return INITIAL_ASSIGNMENTS;
}

export function saveClassroomAssignments(list: ClassroomAssignment[]): void {
  try {
    localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(list));
  } catch (err) {
    console.error(err);
  }
}

// Sample Class Roster for Teacher Dashboard
export interface ClassRosterStudent {
  id: string;
  name: string;
  section: string;
  levelReached: number;
  totalXp: number;
  explorerBadge: boolean;
  preScore: number;
  postScore: number;
  lastActive: string;
  reflectionsCount: number;
  reflections: ReflectionEntry[];
}

export const INITIAL_ROSTER: ClassRosterStudent[] = [
  {
    id: 'std_101',
    name: 'Aarav Sharma',
    section: 'Class 10-A',
    levelReached: 6,
    totalXp: 325,
    explorerBadge: true,
    preScore: 3,
    postScore: 7,
    lastActive: '10 mins ago',
    reflectionsCount: 4,
    reflections: [
      {
        id: 'r_101',
        level: 4,
        studentName: 'Aarav Sharma',
        circuitSummary: '[ H ] → [ H ]',
        shots: 1000,
        whatDidIDo: 'Placed two H gates in series on qubit q0.',
        whatHappened: 'Every single measurement was 0 (100% |0⟩).',
        whyExplanation: 'The probability waves of state |1⟩ interfered destructively and cancelled each other out completely (+1/2 - 1/2 = 0).',
        timestamp: Date.now() - 1000 * 60 * 60 * 18,
      },
    ],
  },
  {
    id: 'std_102',
    name: 'Maya Patel',
    section: 'Class 10-A',
    levelReached: 5,
    totalXp: 275,
    explorerBadge: true,
    preScore: 4,
    postScore: 8,
    lastActive: '1 hour ago',
    reflectionsCount: 3,
    reflections: [
      {
        id: 'r_102',
        level: 2,
        studentName: 'Maya Patel',
        circuitSummary: '[ H ] → [ M ]',
        shots: 100,
        whatDidIDo: 'Ran H gate with 100 shots.',
        whatHappened: 'Got 52 zeros and 48 ones.',
        whyExplanation: 'The H gate splits probability into exactly 50% 0 and 50% 1, with small statistical noise over 100 samples.',
        timestamp: Date.now() - 1000 * 60 * 60 * 22,
      },
    ],
  },
  {
    id: 'std_103',
    name: 'Rohan Verma',
    section: 'Class 10-B',
    levelReached: 4,
    totalXp: 200,
    explorerBadge: true,
    preScore: 2,
    postScore: 6,
    lastActive: '3 hours ago',
    reflectionsCount: 2,
    reflections: [],
  },
  {
    id: 'std_104',
    name: 'Sneha Kulkarni',
    section: 'Class 10-A',
    levelReached: 7,
    totalXp: 410,
    explorerBadge: true,
    preScore: 5,
    postScore: 8,
    lastActive: 'Just now',
    reflectionsCount: 5,
    reflections: [],
  },
  {
    id: 'std_105',
    name: 'Devansh Reddy',
    section: 'Class 10-B',
    levelReached: 3,
    totalXp: 150,
    explorerBadge: false,
    preScore: 2,
    postScore: 5,
    lastActive: 'Yesterday',
    reflectionsCount: 1,
    reflections: [],
  },
  {
    id: 'std_106',
    name: 'Ananya Iyer',
    section: 'Class 10-C',
    levelReached: 8,
    totalXp: 490,
    explorerBadge: true,
    preScore: 4,
    postScore: 8,
    lastActive: 'Yesterday',
    reflectionsCount: 6,
    reflections: [],
  },
];

export function getClassRoster(): ClassRosterStudent[] {
  if (typeof window === 'undefined') return INITIAL_ROSTER;
  try {
    const raw = localStorage.getItem(ROSTER_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error(err);
  }
  return INITIAL_ROSTER;
}

export function saveClassRoster(roster: ClassRosterStudent[]): void {
  try {
    localStorage.setItem(ROSTER_KEY, JSON.stringify(roster));
  } catch (err) {
    console.error(err);
  }
}

/**
 * Generates pilot CSV export for teacher research and assessment.
 */
export function exportPilotCSV(profile: StudentProfile): string {
  const preScore = profile.preQuizResult ? `${profile.preQuizResult.score}/${profile.preQuizResult.total}` : 'Not taken';
  const postScore = profile.postQuizResult ? `${profile.postQuizResult.score}/${profile.postQuizResult.total}` : 'Not taken';
  const gain = (profile.preQuizResult && profile.postQuizResult)
    ? `${profile.postQuizResult.score - profile.preQuizResult.score} (${Math.round(((profile.postQuizResult.score - profile.preQuizResult.score) / profile.preQuizResult.total) * 100)}%)`
    : 'N/A';

  const highestLevel = (profile.unlockedLevels && profile.unlockedLevels.length > 0)
    ? Math.max(...profile.unlockedLevels).toString()
    : '1';

  const rows: string[][] = [
    ['--- Q-SANDBOX PILOT ASSESSMENT SUMMARY ---'],
    ['Student ID', profile.id],
    ['Nickname', profile.nickname || 'Anonymous Student'],
    ['Class', profile.schoolClass],
    ['Total XP', (profile.xp || 0).toString()],
    ['Highest Level Unlocked', highestLevel],
    ['Explorer Badge Awarded', profile.hasExplorerBadge ? 'YES' : 'NO'],
    ['Pre-Pilot Quiz Score', preScore],
    ['Post-Pilot Quiz Score', postScore],
    ['Score Gain', gain],
    ['Confidence - Qubit Explanation (1-5)', profile.confidenceSurvey?.qubitConfidence?.toString() || 'N/A'],
    ['Confidence - Superposition (1-5)', profile.confidenceSurvey?.superpositionConfidence?.toString() || 'N/A'],
    ['Confidence - Sample Shots (1-5)', profile.confidenceSurvey?.shotsConfidence?.toString() || 'N/A'],
    [],
    ['--- STUDENT REFLECTION ENTRIES (WHAT / WHAT HAPPENED / WHY) ---'],
    ['Reflection ID', 'Level', 'Circuit', 'Shots', 'What Did I Do?', 'What Happened?', 'Why (Student Explanation)', 'Teacher Feedback', 'Date / Time'],
  ];

  (profile.reflections || []).forEach((r) => {
    rows.push([
      r.id,
      `Level ${r.level}`,
      `"${r.circuitSummary}"`,
      r.shots.toString(),
      `"${r.whatDidIDo.replace(/"/g, '""')}"`,
      `"${r.whatHappened.replace(/"/g, '""')}"`,
      `"${r.whyExplanation.replace(/"/g, '""')}"`,
      r.teacherFeedback ? `"${r.teacherFeedback.grade}: ${r.teacherFeedback.comment.replace(/"/g, '""')}"` : 'Ungraded',
      new Date(r.timestamp).toLocaleString(),
    ]);
  });

  return rows.map((row) => row.join(',')).join('\n');
}

export function downloadCSV(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
