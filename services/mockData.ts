import { SecurityEvent, EventType, UserSession, DeviceInfo, GeoLocation } from '../types';
import { calculateRiskScore } from './riskEngine';

const USERS = ['alice.admin', 'bob.dev', 'charlie.finance', 'eve.unknown', 'mallory.bot'];
const CITIES = [
  { city: 'San Francisco', country: 'US', ip: '192.168.1.1' },
  { city: 'New York', country: 'US', ip: '10.0.0.5' },
  { city: 'London', country: 'UK', ip: '172.16.0.2' },
  { city: 'Moscow', country: 'RU', ip: '85.10.20.1' }, // Higher risk simulation
  { city: 'Unknown', country: 'XX', ip: '123.45.67.89' }
];

const generateId = () => Math.random().toString(36).substr(2, 9);

const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const generateEvent = (timestamp: Date): SecurityEvent => {
  const user = getRandomElement(USERS);
  const location = getRandomElement(CITIES);
  
  // Bias towards failure for 'eve' and 'mallory'
  let type = EventType.LOGIN_SUCCESS;
  if (user === 'eve.unknown' || user === 'mallory.bot') {
    type = Math.random() > 0.3 ? EventType.LOGIN_FAILURE : EventType.ACCOUNT_LOCKOUT;
  } else {
    type = Math.random() > 0.9 ? EventType.MFA_CHALLENGE : EventType.LOGIN_SUCCESS;
  }

  const device: DeviceInfo = {
    userAgent: 'Mozilla/5.0 ... Chrome/120.0',
    isMobile: Math.random() > 0.7,
    fingerprintHash: Math.random() > 0.5 ? 'fp-12345' : 'fp-unknown'
  };

  const baseEvent = {
    type,
    location,
    device,
    timestamp: timestamp.toISOString(),
  };

  const { score, factors } = calculateRiskScore(baseEvent);

  let details;
  if (type === EventType.ACCOUNT_LOCKOUT) {
    details = {
      reason: factors.join(', ') || 'Automated Threat Mitigation',
      priorWarnings: Math.floor(Math.random() * 4) + 1,
      userFeedback: 'User notified via SMS. Waiting for admin review.'
    };
  }

  return {
    id: generateId(),
    userId: user,
    username: user,
    type,
    riskScore: score,
    riskFactors: factors,
    location: location,
    device: device,
    timestamp: timestamp.toISOString(),
    status: 'PENDING',
    details
  };
};

export const generateMockEvents = (count: number): SecurityEvent[] => {
  const events: SecurityEvent[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const time = new Date(now.getTime() - i * 1000 * 60 * 30); // Every 30 mins backwards
    events.push(generateEvent(time));
  }
  return events;
};

export const generateMockSessions = (): UserSession[] => {
  return USERS.slice(0, 3).map((u, i) => ({
    id: `sess-${generateId()}`,
    userId: u,
    username: u,
    startedAt: new Date(Date.now() - 1000 * 60 * 60 * i).toISOString(),
    lastActive: new Date().toISOString(),
    ip: CITIES[i].ip,
    deviceType: 'Desktop - Chrome',
    isActive: true
  }));
};