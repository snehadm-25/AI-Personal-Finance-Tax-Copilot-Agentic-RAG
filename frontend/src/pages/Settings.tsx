import React, { useState } from 'react';
import { User, Cpu, Globe, DollarSign } from 'lucide-react';

export const Settings: React.FC<{ user: any }> = ({ user }) => {
  const [currencyCode, setCurrencyCode] = useState<string>(
    localStorage.getItem('currencyCode') || 'USD'
  );

  const handleCurrencyChange = (newCode: string) => {
    setCurrencyCode(newCode);
    localStorage.setItem('currencyCode', newCode);
    window.location.reload(); // Refresh to update currency formatting globally
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Account & Copilot Settings</h1>
        <p className="text-xs text-slate-400 mt-0.5">Manage user profile, preferred currency, tax jurisdiction, and RAG configuration</p>
      </div>

      {/* User Profile */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-lg">
        <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <User className="w-4 h-4 text-brand-400" /> Profile Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Full Name</label>
            <input
              type="text"
              readOnly
              value={user?.full_name || 'Alex Morgan'}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-300 font-medium"
            />
          </div>
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Email Address</label>
            <input
              type="email"
              readOnly
              value={user?.email || 'demo@example.com'}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-300 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Financial Currency & Jurisdiction Configuration (Requirement 1 & 2) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-lg">
        <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Globe className="w-4 h-4 text-brand-400" /> Currency & Tax Jurisdiction Settings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 font-semibold mb-1 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Display Currency Preference
            </label>
            <select
              value={currencyCode}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 font-medium focus:outline-none focus:border-brand-500 cursor-pointer"
            >
              <option value="USD">USD ($) — United States Dollar (Default)</option>
              <option value="INR">INR (₹) — Indian Rupee</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pound</option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              Standardizes currency formatting across Dashboard, Transactions, Budgets, and Insights.
            </p>
          </div>

          <div>
            <label className="block text-slate-400 font-semibold mb-1 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-indigo-400" /> Active Tax Jurisdiction
            </label>
            <div className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 font-medium flex items-center justify-between">
              <span>United States (US IRS)</span>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full text-[10px] font-bold">
                Active Knowledge Base
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Knowledge base documents use US Tax Code (Form W-2, 1099, 1040, IRS 2024–2026 rules).
            </p>
          </div>
        </div>
      </div>

      {/* RAG Engine & LLM Settings */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-lg">
        <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
          <Cpu className="w-4 h-4 text-emerald-400" /> LLM & Vector Store Engine
        </h2>
        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <span className="font-bold text-slate-200 block">LLM Provider</span>
              <span className="text-slate-400">Google Gemini API (`gemini-1.5-flash`)</span>
            </div>
            <span className="bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-full font-mono text-[10px] border border-emerald-500/20">
              Active / Hybrid Fallback Ready
            </span>
          </div>

          <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800">
            <div>
              <span className="font-bold text-slate-200 block">Vector Search Engine</span>
              <span className="text-slate-400">ChromaDB Persistent Store & Qdrant Client Compatibility</span>
            </div>
            <span className="bg-brand-500/10 text-brand-400 px-2.5 py-1 rounded-full font-mono text-[10px] border border-brand-500/20">
              Hybrid RAG Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
