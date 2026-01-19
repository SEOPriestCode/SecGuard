import React from 'react';
import { useSecurity } from '../context/SecurityContext';
import { FileText } from 'lucide-react';

export const AuditLogViewer: React.FC = () => {
  const { auditLogs } = useSecurity();

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 h-[600px] flex flex-col">
      <div className="px-6 py-4 border-b border-slate-700 flex justify-between items-center">
        <div>
           <h3 className="text-lg font-semibold text-white">System Audit Log</h3>
           <p className="text-xs text-slate-400">Immutable record of administrative actions</p>
        </div>
        <FileText className="text-slate-500" />
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs">
        {auditLogs.length === 0 ? (
          <div className="text-center text-slate-500 py-10">No actions recorded yet.</div>
        ) : (
          auditLogs.map((log) => (
            <div key={log.id} className="flex gap-4 p-3 bg-slate-900/50 rounded border border-slate-700/50">
              <span className="text-slate-500 min-w-[140px]">{new Date(log.timestamp).toISOString().replace('T', ' ').split('.')[0]}</span>
              <span className="text-emerald-400 font-bold min-w-[120px]">{log.action}</span>
              <span className="text-slate-300 flex-1">{log.details}</span>
              <span className="text-indigo-400">Actor: {log.actorId}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};