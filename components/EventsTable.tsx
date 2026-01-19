import React from 'react';
import { useSecurity } from '../context/SecurityContext';
import { RiskBadge } from './RiskBadge';
import { AlertTriangle, CheckCircle, Smartphone, Monitor, Globe, ShieldAlert, XCircle } from 'lucide-react';
import { RiskLevel, EventType } from '../types';
import { getRiskLevel } from '../services/riskEngine';

export const EventsTable: React.FC = () => {
  const { events, resolveEvent, lockAccount } = useSecurity();

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-white">Live Authentication Stream</h3>
        <span className="text-xs text-slate-400 font-mono">LIVE_CAPTURE_MODE: ENABLED</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-400">
          <thead className="bg-slate-900 text-slate-200 uppercase font-mono text-xs">
            <tr>
              <th className="px-6 py-3">Risk</th>
              <th className="px-6 py-3">Timestamp</th>
              <th className="px-6 py-3">User</th>
              <th className="px-6 py-3">Event</th>
              <th className="px-6 py-3">Context</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {events.map((event) => {
               const isHighRisk = getRiskLevel(event.riskScore) === RiskLevel.CRITICAL || getRiskLevel(event.riskScore) === RiskLevel.HIGH;
               const isLockout = event.type === EventType.ACCOUNT_LOCKOUT;
               const isLoginFailure = event.type === EventType.LOGIN_FAILURE;
               
               return (
                <tr key={event.id} className={`hover:bg-slate-700/50 transition-colors ${event.status === 'RESOLVED' ? 'opacity-50' : ''} ${isLockout ? 'bg-red-900/5' : ''}`}>
                  <td className="px-6 py-4">
                    <RiskBadge score={event.riskScore} />
                  </td>
                  <td className="px-6 py-4 font-mono text-xs whitespace-nowrap">
                    {new Date(event.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-medium text-white">
                    {event.username}
                  </td>
                  <td className="px-6 py-4 max-w-xs">
                    <div className="flex flex-col">
                      <span className={isHighRisk ? 'text-red-400 font-bold' : 'text-slate-300'}>
                        {event.type}
                      </span>
                      
                      {/* Standard Risk Factors */}
                      {!isLockout && !isLoginFailure && event.riskFactors.length > 0 && (
                        <span className="text-xs text-slate-500 mt-1">
                          {event.riskFactors.join(', ')}
                        </span>
                      )}

                       {/* Expanded Login Failure Details */}
                       {isLoginFailure && (
                        <div className="mt-2 p-2.5 bg-slate-900/40 border border-orange-500/10 rounded text-xs space-y-2">
                            <div className="flex items-start gap-2">
                                <XCircle className="text-orange-500 mt-0.5" size={12} />
                                <span className="text-orange-200/80 font-medium">Auth Failure Details</span>
                            </div>
                            <div className="grid grid-cols-[50px_1fr] gap-1 font-mono text-[11px]">
                                <span className="text-slate-500">IP</span>
                                <span className="text-slate-300">{event.location.ip}</span>
                                <span className="text-slate-500">UA</span>
                                <span className="text-slate-400 break-all leading-tight">{event.device.userAgent}</span>
                            </div>
                        </div>
                       )}

                      {/* Expanded Lockout Details */}
                      {isLockout && event.details && (
                        <div className="mt-2 p-3 bg-red-950/40 border border-red-500/20 rounded-md text-xs relative overflow-hidden">
                           <div className="absolute top-0 left-0 w-1 h-full bg-red-600"></div>
                           <div className="flex items-center gap-2 text-red-300 font-semibold mb-2">
                              <ShieldAlert size={12} />
                              <span>Lockout Enforcement</span>
                           </div>
                           <div className="space-y-1.5 text-red-200/80">
                              <div className="grid grid-cols-[60px_1fr] gap-2">
                                <span className="text-red-400/70 font-mono text-[10px] uppercase tracking-wider">Reason</span>
                                <span>{event.details.reason}</span>
                              </div>
                              <div className="grid grid-cols-[60px_1fr] gap-2">
                                <span className="text-red-400/70 font-mono text-[10px] uppercase tracking-wider">History</span>
                                <span>{event.details.priorWarnings} prior warnings (24h)</span>
                              </div>
                              <div className="grid grid-cols-[60px_1fr] gap-2">
                                <span className="text-red-400/70 font-mono text-[10px] uppercase tracking-wider">Action</span>
                                <span className="italic opacity-80">{event.details.userFeedback}</span>
                              </div>
                           </div>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex flex-col items-center text-slate-400" title={event.device.isMobile ? 'Mobile' : 'Desktop'}>
                        {event.device.isMobile ? <Smartphone size={16} /> : <Monitor size={16} />}
                      </div>
                      <div className="flex flex-col">
                        <span className="flex items-center gap-1 text-slate-300">
                          <Globe size={12} /> {event.location.city}, {event.location.country}
                        </span>
                        <span className="font-mono text-xs text-slate-500">{event.location.ip}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {event.status === 'PENDING' && (
                      <div className="flex justify-end gap-2">
                         {isHighRisk && !isLockout && (
                           <button 
                             onClick={() => lockAccount(event.username)}
                             className="text-xs bg-red-900/30 text-red-400 border border-red-900/50 hover:bg-red-900/50 px-3 py-1.5 rounded transition-colors font-medium"
                           >
                             Lock Account
                           </button>
                         )}
                         <button 
                           onClick={() => resolveEvent(event.id)}
                           className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded border border-slate-600 transition-colors"
                         >
                           Resolve
                         </button>
                      </div>
                    )}
                    {event.status === 'RESOLVED' && (
                      <span className="flex items-center justify-end text-emerald-500 text-xs font-medium">
                        <CheckCircle size={14} className="mr-1" /> Resolved
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};