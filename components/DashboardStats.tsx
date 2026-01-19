import React from 'react';
import { useSecurity } from '../context/SecurityContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ShieldAlert, Users, Activity, Lock } from 'lucide-react';
import { RiskLevel } from '../types';
import { getRiskLevel } from '../services/riskEngine';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; trend?: string }> = ({ title, value, icon, trend }) => (
  <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <p className="text-3xl font-bold text-white mt-1">{value}</p>
      </div>
      <div className="p-3 bg-slate-700/50 rounded-lg text-slate-300">
        {icon}
      </div>
    </div>
    {trend && <p className="text-xs text-slate-500 mt-4">{trend}</p>}
  </div>
);

export const DashboardStats: React.FC = () => {
  const { events, sessions } = useSecurity();

  // Calculate Metrics
  const criticalEvents = events.filter(e => getRiskLevel(e.riskScore) === RiskLevel.CRITICAL).length;
  const activeSessions = sessions.filter(s => s.isActive).length;
  const distinctUsers = new Set(events.map(e => e.userId)).size;
  const recentFailures = events.filter(e => e.type === 'LOGIN_FAILURE' || e.type === 'ACCOUNT_LOCKOUT').length;

  // Chart Data Preparation
  const chartData = events.slice(0, 20).reverse().map(e => ({
    time: new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    score: e.riskScore,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Critical Threats" 
          value={criticalEvents} 
          icon={<ShieldAlert className="w-6 h-6 text-red-500" />} 
          trend="Requires immediate attention"
        />
        <StatCard 
          title="Active Sessions" 
          value={activeSessions} 
          icon={<Users className="w-6 h-6 text-blue-500" />} 
          trend="Currently authenticated users"
        />
        <StatCard 
          title="Auth Failures (24h)" 
          value={recentFailures} 
          icon={<Lock className="w-6 h-6 text-orange-500" />} 
          trend="Failed logins & lockouts"
        />
        <StatCard 
          title="Monitored Identities" 
          value={distinctUsers} 
          icon={<Activity className="w-6 h-6 text-emerald-500" />} 
          trend="Distinct user accounts"
        />
      </div>

      {/* Risk Velocity Chart */}
      <div className="bg-slate-800 p-6 rounded-lg border border-slate-700">
        <h3 className="text-lg font-semibold text-white mb-4">Risk Velocity (Last 20 Events)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', color: '#f8fafc' }}
                cursor={{ fill: '#334155', opacity: 0.4 }}
              />
              <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.score > 60 ? '#ef4444' : entry.score > 30 ? '#f59e0b' : '#10b981'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};