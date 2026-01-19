import React from 'react';
import { useSecurity } from '../context/SecurityContext';
import { Monitor, Smartphone, Trash2, Clock, AlertOctagon } from 'lucide-react';
import { RiskBadge } from './RiskBadge';

export const SessionManager: React.FC = () => {
  const { sessions, revokeSession, events } = useSecurity();

  // Helper to aggregate risk for a user based on their event history
  const getUserMaxRisk = (userId: string) => {
    const userEvents = events.filter(e => e.userId === userId);
    if (userEvents.length === 0) return 0;
    return Math.max(...userEvents.map(e => e.riskScore));
  };

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700">
      <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-white">Active Sessions</h3>
          <p className="text-sm text-slate-400 mt-1">
            Manage currently authenticated sessions. Revoking a session will force a logout.
          </p>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1">
            <AlertOctagon size={14} />
            <span>Risk calculated from live event stream</span>
        </div>
      </div>
      <ul className="divide-y divide-slate-700">
        {sessions.map((session) => {
          const riskScore = getUserMaxRisk(session.userId);

          return (
            <li key={session.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-750 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-full ${session.isActive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-700 text-slate-500'}`}>
                  {session.deviceType.includes('Mobile') ? <Smartphone size={20} /> : <Monitor size={20} />}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <p className={`text-sm font-medium ${session.isActive ? 'text-white' : 'text-slate-500 line-through'}`}>
                      {session.username}
                    </p>
                    {session.isActive && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        ACTIVE
                      </span>
                    )}
                    <div className="scale-90 origin-left">
                        <RiskBadge score={riskScore} />
                    </div>
                  </div>
                  <div className="text-sm text-slate-400 mt-1 flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> Started: {new Date(session.startedAt).toLocaleTimeString()}
                    </span>
                    <span className="font-mono text-xs bg-slate-900 px-1.5 py-0.5 rounded text-slate-500">
                      {session.ip}
                    </span>
                  </div>
                </div>
              </div>
              
              {session.isActive && (
                <button
                  onClick={() => revokeSession(session.id)}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-400 border border-red-900/50 bg-red-900/10 rounded hover:bg-red-900/30 transition-colors group"
                >
                  <Trash2 size={12} className="group-hover:text-red-300" />
                  Revoke
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};