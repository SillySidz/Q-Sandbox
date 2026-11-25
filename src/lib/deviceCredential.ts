export interface DeviceBootcampRecord {
  deviceId: string;
  holderName: string;
  completedModules: number[];
  revealedModules: number[];
  credentialId: string | null;
  credentialIssuedAt: string | null;
}

const STORAGE_KEY = 'qsandbox_device_credential_v1';
const LEGACY_COMPLETED_KEY = 'qsandbox_bootcamp_completed_v1';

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

      return {
        deviceId,
        holderName: parsed.holderName || 'Quantum Explorer',
        completedModules,
        revealedModules,
        credentialId:
          parsed.credentialId || (allFiveDone ? generateCredentialId(deviceId) : null),
        credentialIssuedAt:
          parsed.credentialIssuedAt || (allFiveDone ? new Date().toISOString() : null),
      };
    }

    // Clear old self-check key if present so bootcamp starts as verified tests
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
