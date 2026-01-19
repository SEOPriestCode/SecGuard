import React, { useState } from 'react';
import { SecurityProvider, useSecurity } from './context/SecurityContext';
import { DashboardStats } from './components/DashboardStats';
import { EventsTable } from './components/EventsTable';
import { SessionManager } from './components/SessionManager';
import { AuditLogViewer } from './components/AuditLogViewer';
import { ViewState } from './types';
import { Shield, LayoutDashboard, List, Users, FileText, LogOut, Info } from 'lucide-react';

// --- Login Screen (Simulation) ---
const LoginScreen: React.FC = () => {
  const { login } = useSecurity();
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate network delay for effect
    setTimeout(() => {
        login();
        setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
      <div className="w-full max-w-md p-8 bg-slate-900 rounded-xl border border-slate-800 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-indigo-600/20 p-4 rounded-full mb-4">
            <Shield className="w-10 h-10 text-indigo-500" />
          </div>
          <h1 className="text-2xl font-bold text-white">SecOps Guard</h1>
          <p className="text-slate-400 text-sm mt-2">Restricted Access // Authorized Personnel Only</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Operator ID</label>
            <input 
              type="text" 
              defaultValue="admin.sys"
              disabled
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-slate-300 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Passkey</label>
            <input 
              type="password" 
              defaultValue="••••••••••••"
              disabled
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-slate-300 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-lg transition-colors flex justify-center"
          >
            {loading ? 'Authenticating...' : 'Authenticate'}
          </button>
        </form>
        <div className="mt-6 text-center">
            <p className="text-xs text-slate-600">
                System is monitored. All access attempts are logged.
            </p>
        </div>
      </div>
    </div>
  );
};

// --- Main Layout ---
const DashboardLayout: React.FC = () => {
  const { logout, isAdmin } = useSecurity();
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');

  if (!isAdmin) {
    return <LoginScreen />;
  }

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState, icon: any, label: string }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        currentView === view 
          ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-600/20' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
          <Shield className="w-8 h-8 text-indigo-500" />
          <span className="text-lg font-bold text-white tracking-tight">SecOps Guard</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <NavItem view="DASHBOARD" icon={LayoutDashboard} label="Overview" />
          <NavItem view="EVENTS" icon={List} label="Threat Feed" />
          <NavItem view="SESSIONS" icon={Users} label="Active Sessions" />
          <NavItem view="AUDIT_LOGS" icon={FileText} label="Audit Logs" />
          <NavItem view="README" icon={Info} label="Threat Model" />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center space-x-2 bg-slate-800 hover:bg-red-900/20 hover:text-red-400 hover:border-red-900/50 border border-slate-700 text-slate-300 py-2 rounded-lg transition-all"
          >
            <LogOut size={18} />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-950">
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-10 flex items-center justify-between px-8">
            <h2 className="text-xl font-semibold text-white">
                {currentView === 'DASHBOARD' && 'Security Overview'}
                {currentView === 'EVENTS' && 'Event Stream'}
                {currentView === 'SESSIONS' && 'Session Management'}
                {currentView === 'AUDIT_LOGS' && 'System Audit Log'}
                {currentView === 'README' && 'Security Documentation'}
            </h2>
            <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium text-emerald-400">System Operational</span>
                </div>
                <div className="text-sm text-slate-500">
                    Admin: <span className="text-slate-300">admin.sys</span>
                </div>
            </div>
        </header>

        <div className="p-8">
          {currentView === 'DASHBOARD' && <DashboardStats />}
          {currentView === 'EVENTS' && <EventsTable />}
          {currentView === 'SESSIONS' && <SessionManager />}
          {currentView === 'AUDIT_LOGS' && <AuditLogViewer />}
          {currentView === 'README' && <ReadmeView />}
        </div>
      </main>
    </div>
  );
};

const ReadmeView: React.FC = () => (
    <div className="bg-slate-800 p-8 rounded-lg border border-slate-700 max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-white mb-4">Security Assumptions & Threat Model</h1>
        
        <section>
            <h3 className="text-lg font-semibold text-indigo-400 mb-2">1. Threat Model (Frontend Perspective)</h3>
            <ul className="list-disc pl-5 text-slate-300 space-y-2">
                <li><strong>Broken Access Control:</strong> The greatest risk. This dashboard relies on client-side state (`isAdmin`) for access. In a real-world scenario, this is purely cosmetic. The backend must enforce authentication for every API call.</li>
                <li><strong>Spoofed Telemetry:</strong> User Agents and Client IPs (if reported by client) are untrustworthy. The Risk Engine logic demonstrates handling these as "signals" rather than facts.</li>
                <li><strong>XSS (Cross Site Scripting):</strong> The Event Stream renders user-generated content (usernames, payloads). All inputs must be sanitized. React handles this by default, but we avoid `dangerouslySetInnerHTML`.</li>
            </ul>
        </section>

        <section>
            <h3 className="text-lg font-semibold text-indigo-400 mb-2">2. Heuristic Risk Scoring</h3>
            <p className="text-slate-300 mb-2">The system calculates a risk score (0-100) based on:</p>
            <ul className="list-disc pl-5 text-slate-300 space-y-1">
                <li><strong>Event Velocity:</strong> Rapid successive failures.</li>
                <li><strong>Geo-Hopping:</strong> Impossible travel speed between logins (Simulated via Country codes).</li>
                <li><strong>Device Fingerprinting:</strong> New or unrecognized device hashes.</li>
                <li><strong>Temporal Anomalies:</strong> Access during off-hours (1 AM - 4 AM).</li>
            </ul>
        </section>

        <section>
            <h3 className="text-lg font-semibold text-indigo-400 mb-2">3. Immutable Audit Logs</h3>
            <p className="text-slate-300">
                Adversarial thinking requires we watch the watchers. Every action taken by the admin (Lock Account, Revoke Session) is logged to the `AuditLogViewer`. In production, this stream would be write-only to a separate secure storage bucket.
            </p>
        </section>
    </div>
)

const App: React.FC = () => {
  return (
    <SecurityProvider>
      <DashboardLayout />
    </SecurityProvider>
  );
};

export default App;