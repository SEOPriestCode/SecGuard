import React, { createContext, useContext, useState, useEffect } from 'react';
import { SecurityEvent, UserSession, AuditLogEntry } from '../types';
import { generateMockEvents, generateMockSessions, generateEvent } from '../services/mockData';

interface SecurityContextType {
  isAdmin: boolean;
  login: () => void;
  logout: () => void;
  events: SecurityEvent[];
  sessions: UserSession[];
  auditLogs: AuditLogEntry[];
  revokeSession: (sessionId: string) => void;
  resolveEvent: (eventId: string) => void;
  lockAccount: (username: string) => void;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export const SecurityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // Initialize Data & Real-time simulation
  useEffect(() => {
    // Initial Load
    setEvents(generateMockEvents(50));
    setSessions(generateMockSessions());

    // Real-time Event Simulation
    const intervalId = setInterval(() => {
      const newEvent = generateEvent(new Date());
      setEvents(prevEvents => {
        const updated = [newEvent, ...prevEvents];
        // Keep array size manageable to prevent memory leaks over time
        return updated.slice(0, 100);
      });
    }, 5000);

    return () => clearInterval(intervalId);
  }, []);

  const addAuditLog = (action: string, details: string, targetId?: string) => {
    const entry: AuditLogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      actorId: 'admin-user', // Simulated current admin
      action,
      details,
      targetId,
      outcome: 'SUCCESS'
    };
    setAuditLogs(prev => [entry, ...prev]);
  };

  const login = () => {
    setIsAdmin(true);
    addAuditLog('ADMIN_LOGIN', 'Administrator accessed the dashboard');
  };

  const logout = () => {
    addAuditLog('ADMIN_LOGOUT', 'Administrator exited the dashboard');
    setIsAdmin(false);
  };

  const revokeSession = (sessionId: string) => {
    setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, isActive: false } : s));
    addAuditLog('SESSION_REVOKE', `Revoked active session for ID: ${sessionId}`, sessionId);
  };

  const resolveEvent = (eventId: string) => {
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, status: 'RESOLVED' } : e));
    addAuditLog('EVENT_RESOLVE', `Marked event ${eventId} as resolved`, eventId);
  };

  const lockAccount = (username: string) => {
    // In a real app, this would hit an API. Here we just log it and maybe add a fake event.
    addAuditLog('ACCOUNT_LOCK', `Manually locked account for user: ${username}`, username);
    
    // Simulate immediate feedback by injecting a lockout event
    const newEvent: SecurityEvent = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        userId: username,
        username: username,
        type: 'ACCOUNT_LOCKOUT' as any,
        riskScore: 100,
        riskFactors: ['Manual Administrator Lockout'],
        location: { city: 'Admin Console', country: 'Internal', ip: '127.0.0.1' },
        device: { userAgent: 'Admin Action', isMobile: false, fingerprintHash: 'admin' },
        status: 'RESOLVED',
        details: {
          reason: 'Manual Administrator Lockout',
          priorWarnings: 0,
          userFeedback: 'Admin initiated immediate suspension'
        }
    };
    setEvents(prev => [newEvent, ...prev]);
  };

  return (
    <SecurityContext.Provider value={{ 
      isAdmin, 
      login, 
      logout, 
      events, 
      sessions, 
      auditLogs,
      revokeSession,
      resolveEvent,
      lockAccount
    }}>
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = () => {
  const context = useContext(SecurityContext);
  if (!context) throw new Error("useSecurity must be used within SecurityProvider");
  return context;
};