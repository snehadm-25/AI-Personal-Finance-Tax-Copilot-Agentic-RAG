import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, Globe, Cpu } from 'lucide-react';
import { authService, api } from '../services/api';

interface HeaderProps {
  user: any;
}

export const Header: React.FC<HeaderProps> = ({ user }) => {
  const navigate = useNavigate();
  const [healthStatus, setHealthStatus] = useState<any>(null);

  useEffect(() => {
    fetchHealth();
  }, []);

  const fetchHealth = async () => {
    try {
      const res = await api.get('/health');
      setHealthStatus(res.data);
    } catch (err) {
      console.error('Failed to fetch system health', err);
      setHealthStatus({ status: 'offline' });
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const isHealthy = healthStatus?.status === 'online';

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Dynamic Technology & Jurisdiction Status Bar */}
      <div className="flex items-center gap-3 text-xs font-mono">
        <div className="flex items-center gap-2 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
          <span className={`flex h-2 w-2 rounded-full ${isHealthy ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
          <span className="font-bold text-slate-200">{isHealthy ? 'AI System Ready' : 'AI Service Offline'}</span>
        </div>

        <div className="hidden md:flex items-center gap-1.5 text-slate-400">
          <span className="text-brand-400 font-semibold">Hybrid RAG</span>
          <span className="text-slate-700">·</span>
          <span className="text-emerald-400 font-semibold">Gemini</span>
          <span className="text-slate-700">·</span>
          <span className="text-purple-400 font-semibold">Qdrant</span>
        </div>

        {/* Explicit Tax Jurisdiction Badge (Requirement 2) */}
        <div className="hidden lg:flex items-center gap-1.5 bg-slate-800/60 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-700/50">
          <Globe className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-[11px] font-sans font-medium">Jurisdiction: <strong className="text-slate-100">United States (US)</strong></span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700/60 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-xs text-slate-200 font-medium">{user?.full_name || 'Alex Morgan'}</span>
        </div>

        <button
          onClick={handleLogout}
          className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

