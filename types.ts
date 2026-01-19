// --- Data Models ---

export enum EventType {
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILURE = 'LOGIN_FAILURE',
  MFA_CHALLENGE = 'MFA_CHALLENGE',
  ACCOUNT_LOCKOUT = 'ACCOUNT_LOCKOUT',
  PASSWORD_RESET = 'PASSWORD_RESET',
  API_KEY_CREATED = 'API_KEY_CREATED',
}

export enum RiskLevel {
  LOW = 'LOW',       // 0-30
  MEDIUM = 'MEDIUM', // 31-60
  HIGH = 'HIGH',     // 61-85
  CRITICAL = 'CRITICAL' // 86-100
}

export interface GeoLocation {
  country: string;
  city: string;
  ip: string;
}

export interface DeviceInfo {
  userAgent: string;
  isMobile: boolean;
  fingerprintHash: string;
}

export interface SecurityEvent {
  id: string;
  timestamp: string; // ISO date
  userId: string;
  username: string;
  type: EventType;
  riskScore: number; // 0-100
  riskFactors: string[];
  location: GeoLocation;
  device: DeviceInfo;
  status: 'PENDING' | 'RESOLVED' | 'IGNORED';
  details?: {
    reason?: string;
    priorWarnings?: number;
    userFeedback?: string;
  };
}

export interface UserSession {
  id: string;
  userId: string;
  username: string;
  startedAt: string;
  lastActive: string;
  ip: string;
  deviceType: string;
  isActive: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  action: string;
  targetId?: string;
  details: string;
  outcome: 'SUCCESS' | 'FAILURE';
}

// --- Application State ---

export type ViewState = 'DASHBOARD' | 'EVENTS' | 'SESSIONS' | 'AUDIT_LOGS' | 'README';