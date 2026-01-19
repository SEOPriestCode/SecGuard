import { SecurityEvent, RiskLevel, EventType } from '../types';

/**
 * THREAT MODEL - FRONTEND PERSPECTIVE
 * 
 * We assume the following inputs can be manipulated if sent from client:
 * - User Agent (Easily spoofed)
 * - IP Address (Proxies/VPNs)
 * 
 * Therefore, our risk engine relies on *behavioral velocity* and *contextual anomalies*
 * rather than trusting the client identity implicitly.
 */

const SUSPICIOUS_COUNTRIES = ['XX', 'A1', 'TOR_EXIT']; // Mock codes
const KNOWN_FINGERPRINTS = new Set(['fp-12345', 'fp-67890']); // Whitelisted devices

export const calculateRiskScore = (event: Partial<SecurityEvent>): { score: number, factors: string[] } => {
  let score = 0;
  const factors: string[] = [];

  // 1. Base Severity by Event Type
  switch (event.type) {
    case EventType.ACCOUNT_LOCKOUT:
      score += 80;
      factors.push('Account Locked Out');
      break;
    case EventType.LOGIN_FAILURE:
      score += 20;
      factors.push('Failed Auth Attempt');
      break;
    case EventType.PASSWORD_RESET:
      score += 15;
      factors.push('Sensitive Action: Pwd Reset');
      break;
    default:
      score += 0;
  }

  // 2. Geo-Velocity Checks (Simulated)
  if (event.location && SUSPICIOUS_COUNTRIES.includes(event.location.country)) {
    score += 40;
    factors.push(`High Risk Geo: ${event.location.country}`);
  }

  // 3. Device Anomalies
  if (event.device && !KNOWN_FINGERPRINTS.has(event.device.fingerprintHash)) {
    score += 15;
    factors.push('Unrecognized Device Fingerprint');
  }

  // 4. Time Anomalies (Mock: events between 1AM and 4AM local time are suspicious)
  const hour = new Date(event.timestamp || Date.now()).getHours();
  if (hour >= 1 && hour <= 4) {
    score += 10;
    factors.push('Off-hours Activity');
  }

  // Cap score at 100
  return { score: Math.min(score, 100), factors };
};

export const getRiskLevel = (score: number): RiskLevel => {
  if (score >= 86) return RiskLevel.CRITICAL;
  if (score >= 61) return RiskLevel.HIGH;
  if (score >= 31) return RiskLevel.MEDIUM;
  return RiskLevel.LOW;
};

export const getRiskColor = (level: RiskLevel): string => {
  switch (level) {
    case RiskLevel.CRITICAL: return 'text-red-600 bg-red-100 border-red-200';
    case RiskLevel.HIGH: return 'text-orange-600 bg-orange-100 border-orange-200';
    case RiskLevel.MEDIUM: return 'text-yellow-600 bg-yellow-100 border-yellow-200';
    case RiskLevel.LOW: return 'text-emerald-600 bg-emerald-100 border-emerald-200';
    default: return 'text-slate-600 bg-slate-100';
  }
};