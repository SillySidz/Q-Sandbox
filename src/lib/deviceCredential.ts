export interface DeviceBootcampRecord {
  deviceId: string;
  holderName: string;
  completedModules: number[];
  revealedModules: number[];
  credentialId: string | null;
  credentialIssuedAt: string | null;
  advancedCredentialId: string | null;
  advancedIssuedAt: string | null;
}

export type ExperienceLevel = 'level0' | 'level1' | 'level2' | 'level3';

export type PlacementChoice = 'nothing' | 'bits' | 'gates';

export interface CareerAccessRecord {
  unlocked: boolean;
  name: string;
  email: string;
  interestedTrack: string;
  unlockedAt: string;
}

const STORAGE_KEY = 'qsandbox_device_credential_v1';
const LEGACY_COMPLETED_KEY = 'qsandbox_bootcamp_completed_v1';
const CAREER_ACCESS_KEY = 'qsandbox_career_unlock_v1';
const EXPERIENCE_LEVEL_KEY = 'qsandbox_experience_level_v1';
const PLACEMENT_CHOICE_KEY = 'qsandbox_placement_choice_v1';
const COMPLETED_CHAPTERS_KEY = 'qsandbox_completed_chapters_v1';

function generateHexToken(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function createDeviceId(): string {
  return `DEV-${generateHexToken(4)}-${generateHexToken(4)}`;
}

export function generateCredentialId(deviceId: string): string {
  const shortDev = deviceId.replace(/[^A-Z0-9]/g, '').slice(-6);
  return `QSB-2026-${shortDev}-5LAB`;
}

export function generateAdvancedCredentialId(deviceId: string): string {
  const shortDev = deviceId.replace(/[^A-Z0-9]/g, '').slice(-6);
  return `QSB-2026-${shortDev}-10ADV`;
}

export function loadDeviceBootcampRecord(): DeviceBootcampRecord {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DeviceBootcampRecord>;
      const deviceId = parsed.deviceId || createDeviceId();
      const completedModules = Array.isArray(parsed.completedModules)
        ? parsed.completedModules
        : [];
      const revealedModules = Array.isArray(parsed.revealedModules)
        ? parsed.revealedModules
        : [];
      const allFiveDone = [1, 2, 3, 4, 5].every((id) =>
        completedModules.includes(id)
      );
      const allTenDone = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((id) =>
        completedModules.includes(id)
      );

      return {
        deviceId,
        holderName: parsed.holderName || 'Quantum Explorer',
        completedModules,
        revealedModules,
        credentialId:
          parsed.credentialId || (allFiveDone ? generateCredentialId(deviceId) : null),
        credentialIssuedAt:
          parsed.credentialIssuedAt || (allFiveDone ? new Date().toISOString() : null),
        advancedCredentialId:
          parsed.advancedCredentialId ||
          (allTenDone ? generateAdvancedCredentialId(deviceId) : null),
        advancedIssuedAt:
          parsed.advancedIssuedAt || (allTenDone ? new Date().toISOString() : null),
      };
    }

    localStorage.removeItem(LEGACY_COMPLETED_KEY);
  } catch {
    // Fallback cleanly if storage is unavailable
  }

  const fresh: DeviceBootcampRecord = {
    deviceId: createDeviceId(),
    holderName: 'Quantum Explorer',
    completedModules: [],
    revealedModules: [],
    credentialId: null,
    credentialIssuedAt: null,
    advancedCredentialId: null,
    advancedIssuedAt: null,
  };
  saveDeviceBootcampRecord(fresh);
  return fresh;
}

export function saveDeviceBootcampRecord(record: DeviceBootcampRecord): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadCareerAccessRecord(): CareerAccessRecord | null {
  try {
    const raw = localStorage.getItem(CAREER_ACCESS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CareerAccessRecord;
    if (parsed && parsed.unlocked && parsed.email) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveCareerAccessRecord(record: CareerAccessRecord): void {
  try {
    localStorage.setItem(CAREER_ACCESS_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage errors
  }
}

export function loadExperienceLevel(): ExperienceLevel | null {
  try {
    const raw = localStorage.getItem(EXPERIENCE_LEVEL_KEY);
    if (raw === 'level0' || raw === 'level1' || raw === 'level2' || raw === 'level3') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveExperienceLevel(level: ExperienceLevel): void {
  try {
    localStorage.setItem(EXPERIENCE_LEVEL_KEY, level);
  } catch {
    // Ignore storage errors
  }
}

export function loadPlacementChoice(): PlacementChoice | null {
  try {
    const raw = localStorage.getItem(PLACEMENT_CHOICE_KEY);
    if (raw === 'nothing' || raw === 'bits' || raw === 'gates') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function savePlacementChoice(choice: PlacementChoice): void {
  try {
    localStorage.setItem(PLACEMENT_CHOICE_KEY, choice);
  } catch {
    // Ignore storage errors
  }
}

export function loadCompletedChapters(): number[] {
  try {
    const raw = localStorage.getItem(COMPLETED_CHAPTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((n): n is number => typeof n === 'number');
    }
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function saveCompletedChapters(chapters: number[]): void {
  try {
    localStorage.setItem(COMPLETED_CHAPTERS_KEY, JSON.stringify(chapters));
  } catch {
    // Ignore storage errors
  }
}
