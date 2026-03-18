/**
 * License Types and Feature Flags
 * Matches Whiteboard.fi license structure
 */

export type LicenseType = 'free' | 'starter' | 'pro' | 'premium' | 'school';

export interface License {
  type: LicenseType;
  name: string;
  seatLimit: number;          // Max students per session
  maxExpiration: number;       // Max session duration in seconds
  extendExpiration: boolean;   // Can extend session time
  sessionLimit: number;        // Max concurrent sessions
  lobby: boolean;              // Lobby protection
  library: boolean;            // Cloud library storage
  feedback: boolean;           // Student feedback tools
  coTeaching: boolean;         // Multiple teachers
  assignments: boolean;        // Assignment system
  editStudent: boolean;        // Edit student boards
  downloadZip: boolean;        // Download all as ZIP
  autoPopulate: boolean;       // Auto-populate groups
  focusMode: boolean;          // Focus mode
  clever: boolean;             // Clever SSO
  insertPdf: boolean;          // PDF insertion
  priority: boolean;           // Priority server access
  support: 'basic' | 'priority' | 'dedicated';
}

/**
 * License Tiers - Matching Whiteboard.fi + Enhanced
 */
export const LICENSES: Record<LicenseType, License> = {
  free: {
    type: 'free',
    name: 'Free',
    seatLimit: 20,
    maxExpiration: 7200,        // 2 hours
    extendExpiration: false,
    sessionLimit: 1,
    lobby: true,
    library: false,
    feedback: false,
    coTeaching: false,
    assignments: false,
    editStudent: false,
    downloadZip: false,
    autoPopulate: false,
    focusMode: false,
    clever: true,
    insertPdf: false,
    priority: false,
    support: 'basic'
  },
  starter: {
    type: 'starter',
    name: 'Starter (Lite)',
    seatLimit: 40,
    maxExpiration: 86400,       // 24 hours
    extendExpiration: true,
    sessionLimit: 3,
    lobby: true,
    library: true,
    feedback: true,
    coTeaching: false,
    assignments: true,
    editStudent: false,
    downloadZip: true,
    autoPopulate: true,
    focusMode: true,
    clever: true,
    insertPdf: true,
    priority: false,
    support: 'basic'
  },
  pro: {
    type: 'pro',
    name: 'Pro',
    seatLimit: 60,
    maxExpiration: 5184000,     // 60 days
    extendExpiration: true,
    sessionLimit: 20,
    lobby: true,
    library: true,
    feedback: true,
    coTeaching: true,
    assignments: true,
    editStudent: true,
    downloadZip: true,
    autoPopulate: true,
    focusMode: true,
    clever: true,
    insertPdf: true,
    priority: true,
    support: 'priority'
  },
  premium: {
    type: 'premium',
    name: 'Premium',
    seatLimit: 150,
    maxExpiration: 31536000,    // 365 days
    extendExpiration: true,
    sessionLimit: 100,
    lobby: true,
    library: true,
    feedback: true,
    coTeaching: true,
    assignments: true,
    editStudent: true,
    downloadZip: true,
    autoPopulate: true,
    focusMode: true,
    clever: true,
    insertPdf: true,
    priority: true,
    support: 'dedicated'
  },
  school: {
    type: 'school',
    name: 'School/District',
    seatLimit: 500,
    maxExpiration: 31536000 * 10, // 10 years
    extendExpiration: true,
    sessionLimit: 1000,
    lobby: true,
    library: true,
    feedback: true,
    coTeaching: true,
    assignments: true,
    editStudent: true,
    downloadZip: true,
    autoPopulate: true,
    focusMode: true,
    clever: true,
    insertPdf: true,
    priority: true,
    support: 'dedicated'
  }
};

/**
 * Check if feature is enabled for license
 */
export function hasFeature(license: LicenseType, feature: keyof License): boolean {
  return LICENSES[license]?.[feature] === true;
}

/**
 * Get seat limit for license
 */
export function getSeatLimit(license: LicenseType): number {
  return LICENSES[license]?.seatLimit || 20;
}

/**
 * Get max expiration for license
 */
export function getMaxExpiration(license: LicenseType): number {
  return LICENSES[license]?.maxExpiration || 7200;
}

/**
 * Upgrade license check
 */
export function canUpgrade(current: LicenseType, target: LicenseType): boolean {
  const order = ['free', 'starter', 'pro', 'premium', 'school'];
  return order.indexOf(target) > order.indexOf(current);
}
