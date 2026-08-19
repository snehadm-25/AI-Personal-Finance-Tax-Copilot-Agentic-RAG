import React, { useEffect, useState } from 'react';
import { Plus, AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';
import { budgetService } from '../services/api';
import { Budget } from '../types';
import { formatCurrency, formatBudgetStatus, getCurrencySymbol } from '../utils/formatters';

export const Budgets: React.FC = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const currencySymbol = getCurrencySymbol(localStorage.getItem('currencyCode') || 'USD');

  const [category, setCategory] = useState('Food/Groceries');
  const [monthlyLimit, setMonthlyLimit] = useState('700');
  const [monthYear, setMonthYear] = useState('2026-08');

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    setLoading(true);
    try {
      const data = await budgetService.getAll();
      setBudgets(data);
    } catch (err) {
      console.error('Failed to load budgets', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const limit = parseFloat(monthlyLimit);
    if (isNaN(limit) || limit <= 0) return;

    try {
      await budgetService.create({ category, monthly_limit: limit, month_year: monthYear });
      setShowModal(false);
      fetchBudgets();
    } catch (err) {
      console.error('Failed to create budget', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await budgetService.delete(id);
      fetchBudgets();
    } catch (err) {
      console.error('Failed to delete budget', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Category Budgets</h1>
          <p className="text-xs text-slate-400 mt-0.5">Set monthly spending limits and monitor category utilization</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-brand-500/20 flex items-center gap-2 transition-all w-fit"
        >
          <Plus className="w-4 h-4" /> Create Category Budget
        </button>
      </div>

      {/* Budget Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {budgets.map((b) => {
          const status = formatBudgetStatus(b.spent_amount, b.monthly_limit, currencySymbol);
          return (
            <div
              key={b.id}
              className={`bg-slate-900 border rounded-2xl p-5 space-y-4 shadow-lg transition-all ${
                status.isOver ? 'border-rose-500/40 bg-rose-500/5' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-200 text-base">{b.category}</h3>
                  <span className="text-xs text-slate-500 font-mono">Period: {b.month_year}</span>
                </div>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                  title="Delete budget"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-400">Spent: {formatCurrency(b.spent_amount, currencySymbol)}</span>
                  <span className={status.isOver ? 'text-rose-400 font-bold' : 'text-slate-300'}>
                    Limit: {formatCurrency(b.monthly_limit, currencySymbol)}
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      status.isOver ? 'bg-rose-500' : status.percentage > 80 ? 'bg-amber-500' : 'bg-brand-500'
                    }`}
                    style={{ width: `${Math.min(100, status.percentage)}%` }}
                  ></div>
                </div>
              </div>

              {/* Footer status (Requirement 7 & 22) */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                <div className="flex items-center gap-1.5">
                  {status.isOver ? (
                    <>
                      <AlertCircle className="w-4 h-4 text-rose-500" />
                      <span className="text-rose-400 font-semibold">{status.remainingText}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-slate-400">{status.remainingText}</span>
                    </>
                  )}
                </div>
                <span className={`font-bold ${status.isOver ? 'text-rose-400' : 'text-slate-300'}`}>
                  {status.utilizedLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-100">Set Monthly Category Budget</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                >
                  <option value="Housing">Housing</option>
                  <option value="Food/Groceries">Food/Groceries</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Transportation">Transportation</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Entertainment">Entertainment</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Monthly Limit ({currencySymbol})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={monthlyLimit}
                  onChange={(e) => setMonthlyLimit(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Month Period</label>
                <input
                  type="text"
                  required
                  value={monthYear}
                  onChange={(e) => setMonthYear(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500 font-mono"
                  placeholder="YYYY-MM"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-medium text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-brand-600 hover:bg-brand-500 text-white py-2.5 rounded-xl font-medium text-xs shadow-lg shadow-brand-500/20"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
