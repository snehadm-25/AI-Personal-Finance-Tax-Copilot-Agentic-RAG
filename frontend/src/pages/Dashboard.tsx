import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  PieChart as PieIcon,
  Sparkles,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Bot,
  BookOpen,
  Clock,
  ShieldCheck,
  ChevronRight,
  X,
  Globe
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend
} from 'recharts';
import { dashboardService, copilotService } from '../services/api';
import { DashboardSummary, InsightItem, ChatMessage } from '../types';
import { CitationCard } from '../components/CitationCard';
import { ToolExecutionBadge } from '../components/ToolExecutionBadge';
import { formatCurrency, getCurrencySymbol } from '../utils/formatters';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#64748b'];

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [taxYear, setTaxYear] = useState<string>('2026');
  const [error, setError] = useState<string>('');

  // Currency selection from settings/localStorage
  const [currencySymbol, setCurrencySymbol] = useState<string>(
    getCurrencySymbol(localStorage.getItem('currencyCode') || 'USD')
  );

  // Copilot Dashboard Interaction State
  const [copilotInput, setCopilotInput] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [copilotResponse, setCopilotResponse] = useState<ChatMessage | null>(null);

  // Evidence Modal State
  const [selectedEvidence, setSelectedEvidence] = useState<InsightItem | null>(null);

  const quickPrompts = [
    "What is Alex Morgan's annual gross income?",
    "What is the demo standard deduction for 2026?",
    "What did I spend the most on this month?",
    "Which category is over budget?",
    "Analyze my spending and savings rate"
  ];

  useEffect(() => {
    fetchDashboard(taxYear);
  }, [taxYear]);

  const fetchDashboard = async (year: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.getSummary(year);
      setSummary(data);
    } catch (err: any) {
      console.error('Failed to fetch dashboard summary', err);
      setError('Unable to fetch financial data. AI Copilot is operating in offline fallback mode.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopilotSubmit = async (queryText?: string) => {
    const text = queryText || copilotInput;
    if (!text.trim() || copilotLoading) return;

    setCopilotInput('');
    setCopilotLoading(true);
    setCopilotResponse(null);

    try {
      const res = await copilotService.sendMessage(text, undefined, taxYear);
      setCopilotResponse(res.message);
    } catch (err: any) {
      console.error('Copilot API query failed', err);
      setCopilotResponse({
        id: Date.now().toString(),
        conversation_id: 'temp',
        role: 'assistant',
        content: 'AI Copilot is temporarily unavailable. Your financial data and transactions remain accessible.',
        citations: [],
        tools_used: [],
        confidence_score: 'INSUFFICIENT',
        created_at: new Date().toISOString()
      });
    } finally {
      setCopilotLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-medium text-xs font-mono">Synchronizing financial analytics & Agentic RAG engine...</p>
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center max-w-lg mx-auto my-12 space-y-4">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-100">Service Temporarily Unavailable</h2>
        <p className="text-xs text-slate-400">{error}</p>
        <button
          onClick={() => fetchDashboard(taxYear)}
          className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (!summary) return null;

  const formattedRemainingBudget = summary.is_over_budget
    ? formatCurrency(-summary.over_budget_amount, currencySymbol)
    : formatCurrency(summary.remaining_budget, currencySymbol);

  const TAX_YEAR_OPTIONS = [
    { label: '2026', value: '2026' },
    { label: '2025', value: '2025' },
    { label: '2024', value: '2024' }
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* 1. Page Header & Dynamic Tax Year & Jurisdiction Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100 tracking-tight">Financial Overview</h1>
          <p className="text-xs text-slate-400 mt-0.5">Real-time financial analytics, budget utilization, and Agentic RAG copilot</p>
        </div>

        {/* Controls Bar */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
            <Globe className="w-3.5 h-3.5 text-brand-400" />
            <span className="text-slate-400 font-medium">Jurisdiction: <strong className="text-slate-200">United States</strong></span>
          </div>

          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs shadow-sm">
            <span className="text-slate-400 font-semibold">Tax Year:</span>
            <select
              aria-label="Active Tax Year"
              value={taxYear}
              onChange={(e) => setTaxYear(e.target.value)}
              className="bg-slate-950 text-brand-400 border border-slate-800 rounded-lg px-2.5 py-1 text-xs font-mono font-bold focus:outline-none focus:border-brand-500 cursor-pointer"
            >
              {TAX_YEAR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Key Financial Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* TOTAL INCOME */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Income</span>
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-100">
              {formatCurrency(summary.total_income, currencySymbol)}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`text-xs font-bold flex items-center ${summary.income_mom_change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {summary.income_mom_change >= 0 ? '+' : ''}{summary.income_mom_change}%
                {summary.income_mom_change >= 0 ? <ArrowUpRight className="w-3 h-3 ml-0.5" /> : <ArrowDownRight className="w-3 h-3 ml-0.5" />}
              </span>
              <span className="text-[11px] text-slate-400">vs last month</span>
            </div>
          </div>
        </div>

        {/* TOTAL EXPENSES */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Expenses</span>
            <div className="p-2 bg-rose-500/10 rounded-xl text-rose-400 border border-rose-500/20">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-100">
              {formatCurrency(summary.total_expenses, currencySymbol)}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`text-xs font-bold flex items-center ${summary.expense_mom_change <= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {summary.expense_mom_change >= 0 ? '+' : ''}{summary.expense_mom_change}%
                {summary.expense_mom_change >= 0 ? <ArrowUpRight className="w-3 h-3 ml-0.5" /> : <ArrowDownRight className="w-3 h-3 ml-0.5" />}
              </span>
              <span className="text-[11px] text-slate-400">vs last month</span>
            </div>
          </div>
        </div>

        {/* NET SAVINGS */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Net Savings</span>
            <div className="p-2 bg-brand-500/10 rounded-xl text-brand-400 border border-brand-500/20">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-100">
              {formatCurrency(summary.total_savings, currencySymbol)}
            </div>
            <div className="mt-1">
              <span className="text-[11px] font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full border border-brand-500/20">
                {summary.savings_rate}% Savings Rate
              </span>
            </div>
          </div>
        </div>

        {/* REMAINING BUDGET */}
        <div className={`bg-slate-900 border rounded-2xl p-5 space-y-3 shadow-lg transition-all ${
          summary.is_over_budget ? 'border-rose-500/50 bg-rose-500/5' : 'border-slate-800'
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Remaining Budget</span>
            <div className={`p-2 rounded-xl border ${
              summary.is_over_budget
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}>
              <PieIcon className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className={`text-2xl font-extrabold ${summary.is_over_budget ? 'text-rose-400' : 'text-slate-100'}`}>
              {formattedRemainingBudget}
            </div>
            <div className="mt-1">
              {summary.is_over_budget ? (
                <span className="text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20 flex items-center gap-1 w-fit">
                  <AlertTriangle className="w-3 h-3" /> Over budget by {formatCurrency(summary.over_budget_amount, currencySymbol)}
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Limit: {formatCurrency(summary.monthly_budget, currencySymbol)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. AI Automated Copilot Insights Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">AI Automated Copilot Insights</h2>
              <p className="text-[11px] text-slate-400">Dynamically generated from actual financial & tax data</p>
            </div>
          </div>

          <span className="bg-brand-500/10 text-brand-400 border border-brand-500/20 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider w-fit">
            AI-generated • Evidence-based
          </span>
        </div>

        {/* Categorized Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {summary.categorized_insights && summary.categorized_insights.length > 0 ? (
            summary.categorized_insights.map((item, idx) => {
              const isAlert = item.category === 'BUDGET ALERT';
              const isTax = item.category === 'TAX INSIGHT';

              return (
                <div
                  key={idx}
                  className={`bg-slate-950/80 border rounded-xl p-4 flex flex-col justify-between space-y-3 transition-all ${
                    isAlert ? 'border-rose-500/30 bg-rose-500/5' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider border ${
                        isAlert
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          : isTax
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          : 'bg-brand-500/10 text-brand-400 border-brand-500/20'
                      }`}>
                        {item.category}
                      </span>
                    </div>

                    <h3 className="text-xs font-bold text-slate-200">{item.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.text}</p>
                  </div>

                  {/* RAG Source Indicator & Evidence Action */}
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-mono flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-slate-500" />
                      {item.source_indicator}
                    </span>

                    {item.evidence_excerpt && (
                      <button
                        onClick={() => setSelectedEvidence(item)}
                        className="text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1 transition-colors"
                      >
                        View Evidence <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-3 text-center py-6 text-xs text-slate-400">
              Your financial dashboard insights will appear here once transactions are recorded.
            </div>
          )}
        </div>
      </div>

      {/* 4. Ask Your AI Copilot Dashboard Section */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-brand-500/30 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Ask Your AI Copilot</h2>
              <p className="text-xs text-slate-400">Get evidence-backed answers about your finances and tax documents</p>
            </div>
          </div>

          {/* Agentic Architecture Badges */}
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
            <span className="bg-brand-500/10 text-brand-400 border border-brand-500/20 px-2 py-0.5 rounded-full font-bold">Agentic RAG Active</span>
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">Hybrid Search</span>
            <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-full font-bold">Tool Calling</span>
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">Evidence Grounded</span>
          </div>
        </div>

        {/* Quick Prompts Pills */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Portfolio Quick Prompts</span>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleCopilotSubmit(prompt)}
                className="text-xs bg-slate-950 hover:bg-brand-600/15 border border-slate-800 hover:border-brand-500/40 text-slate-300 hover:text-brand-300 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5"
              >
                <span>{prompt}</span>
                <Sparkles className="w-3 h-3 text-slate-500" />
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCopilotSubmit();
          }}
          className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 focus-within:border-brand-500 transition-all shadow-inner"
        >
          <input
            type="text"
            value={copilotInput}
            onChange={(e) => setCopilotInput(e.target.value)}
            placeholder="Ask anything about your finances, expenses, or tax rules..."
            className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={copilotLoading || !copilotInput.trim()}
            className="bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-lg shadow-brand-500/20 flex items-center gap-1.5 transition-all disabled:opacity-40"
          >
            {copilotLoading ? 'Reasoning...' : 'Ask Copilot →'}
          </button>
        </form>

        {/* Interactive Response Card */}
        {copilotLoading && (
          <div className="flex items-center gap-3 p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 font-mono">
            <Clock className="w-4 h-4 text-brand-400 animate-spin" />
            <span>Agentic RAG orchestrating tools, hybrid search, and factual validation...</span>
          </div>
        )}

        {copilotResponse && (
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4 shadow-lg text-xs">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-brand-400" />
                <span className="font-bold text-slate-200">AI Copilot Response</span>
              </div>
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full text-[10px] font-bold">
                {copilotResponse.confidence_score?.toUpperCase() || 'HIGH'} Confidence
              </span>
            </div>

            <div className="text-slate-200 leading-relaxed whitespace-pre-wrap font-sans text-xs">
              {copilotResponse.content}
            </div>

            {copilotResponse.tools_used && copilotResponse.tools_used.length > 0 && (
              <ToolExecutionBadge tools={copilotResponse.tools_used} />
            )}

            {copilotResponse.citations && copilotResponse.citations.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Evidence Sources</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {copilotResponse.citations.map((c, cIdx) => (
                    <CitationCard key={cIdx} citation={c} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 5. Charts Section Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* MONTHLY FINANCIAL TRENDS */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Monthly Financial Trends</h2>
            <span className="text-[11px] text-slate-500 font-mono">Income vs Expenses vs Savings</span>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.monthly_trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => formatCurrency(v, currencySymbol)} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(value: any) => [formatCurrency(Number(value), currencySymbol), '']}
                />
                <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="savings" name="Net Savings" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* EXPENSE DISTRIBUTION */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Expense Distribution</h2>
            <span className="text-[11px] text-slate-500 font-mono">Category Breakdown</span>
          </div>

          <div className="h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.category_expenses}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  innerRadius={50}
                  paddingAngle={4}
                >
                  {summary.category_expenses.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(val: any) => [formatCurrency(Number(val), currencySymbol), 'Amount']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
            {summary.category_expenses.slice(0, 4).map((cat, idx) => (
              <div key={idx} className="flex items-center justify-between text-slate-300">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  <span className="font-medium">{cat.category}</span>
                </div>
                <span className="font-bold text-slate-200">{formatCurrency(cat.amount, currencySymbol)} ({cat.percentage}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Evidence Modal */}
      {selectedEvidence && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-400" />
                <h3 className="font-bold text-slate-100 text-sm">Grounded Evidence Record</h3>
              </div>
              <button
                onClick={() => setSelectedEvidence(null)}
                className="p-1 text-slate-500 hover:text-slate-200 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block font-semibold mb-1">Insight Category:</span>
                <span className="bg-brand-500/10 text-brand-400 border border-brand-500/20 px-2.5 py-1 rounded-md font-bold uppercase font-mono">
                  {selectedEvidence.category}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold mb-1">Source Reference:</span>
                <span className="text-slate-200 font-mono bg-slate-950 p-2 rounded-lg border border-slate-800 block">
                  {selectedEvidence.source_indicator}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block font-semibold mb-1">Underlying Data Excerpt:</span>
                <p className="text-slate-300 italic bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed font-mono">
                  "{selectedEvidence.evidence_excerpt}"
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setSelectedEvidence(null)}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2.5 rounded-xl text-xs"
              >
                Close Evidence Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
