import React, { useState, useEffect } from 'react';
import { Calculator, ShieldAlert, ArrowRight, Globe } from 'lucide-react';
import { taxService } from '../services/api';
import { TaxEstimate } from '../types';
import { formatCurrency, getCurrencySymbol } from '../utils/formatters';

export const TaxCenter: React.FC = () => {
  const [annualIncome, setAnnualIncome] = useState('95000');
  const [filingStatus, setFilingStatus] = useState('single');
  const [deductions, setDeductions] = useState('0');
  const [taxYear, setTaxYear] = useState('2026');

  const [estimate, setEstimate] = useState<TaxEstimate | null>(null);
  const [loading, setLoading] = useState(false);

  const currencySymbol = getCurrencySymbol(localStorage.getItem('currencyCode') || 'USD');

  useEffect(() => {
    handleCalculate();
  }, []);

  const handleCalculate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const inc = parseFloat(annualIncome);
    if (isNaN(inc) || inc <= 0) return;

    setLoading(true);
    try {
      const data = await taxService.getEstimate(inc, filingStatus, parseFloat(deductions) || 0, taxYear);
      setEstimate(data);
    } catch (err) {
      console.error('Failed to calculate tax estimate', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Jurisdiction Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Tax Intelligence Center</h1>
          <p className="text-xs text-slate-400 mt-0.5">Estimate income tax liability and explore versioned IRS tax rules</p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
          <Globe className="w-3.5 h-3.5 text-brand-400" />
          <span className="text-slate-400 font-medium">Tax Jurisdiction: <strong className="text-slate-200">United States (US)</strong></span>
        </div>
      </div>

      {/* Tax Disclaimer Banner */}
      <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-300">
        <ShieldAlert className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-400" />
        <div>
          <h4 className="font-bold">Educational Tax Estimate Disclaimer</h4>
          <p className="mt-0.5 leading-relaxed text-amber-300/80">
            Calculations and rules provided in this module are strictly for educational and planning purposes. They do not constitute formal tax return preparation or professional tax advice.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calculator Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg h-fit">
          <div className="flex items-center gap-2 text-slate-100 font-bold text-base">
            <Calculator className="w-5 h-5 text-brand-400" />
            <span>Tax Liability Estimator</span>
          </div>

          <form onSubmit={handleCalculate} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Tax Year</label>
              <select
                value={taxYear}
                onChange={(e) => setTaxYear(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500 font-mono font-bold"
              >
                <option value="2026">Tax Year 2026 (Demo Synthetic Rules)</option>
                <option value="2025">Tax Year 2025 (IRS Inflation Adjusted)</option>
                <option value="2024">Tax Year 2024 (IRS Form 1040)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Gross Annual Income ({currencySymbol})</label>
              <input
                type="number"
                required
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Filing Status</label>
              <select
                value={filingStatus}
                onChange={(e) => setFilingStatus(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
              >
                <option value="single">Single</option>
                <option value="married_joint">Married Filing Jointly</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-400 uppercase tracking-wider mb-1">Itemized Deductions ({currencySymbol})</label>
              <input
                type="number"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500"
                placeholder="0 (Or leave for standard deduction)"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-semibold py-3 rounded-xl shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2 text-sm transition-all"
            >
              {loading ? 'Calculating...' : 'Calculate Tax Liability'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Calculation Breakdown Results */}
        {estimate && (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-100">Federal Income Tax Breakdown</h3>
                  <span className="text-xs text-slate-400 font-mono">Tax Year {estimate.tax_year} • {estimate.filing_status.toUpperCase()} • US Jurisdiction</span>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Estimated Tax Owed</span>
                  <span className="text-2xl font-extrabold text-brand-400">{formatCurrency(estimate.estimated_tax, currencySymbol)}</span>
                </div>
              </div>

              {/* Summary Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block mb-1">Gross Income</span>
                  <span className="font-bold text-slate-200 text-sm">{formatCurrency(estimate.gross_income, currencySymbol)}</span>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block mb-1">Effective Deduction</span>
                  <span className="font-bold text-slate-200 text-sm">{formatCurrency(estimate.effective_deduction, currencySymbol)}</span>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block mb-1">Taxable Income</span>
                  <span className="font-bold text-slate-200 text-sm">{formatCurrency(estimate.taxable_income, currencySymbol)}</span>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-500 block mb-1">Effective Tax Rate</span>
                  <span className="font-bold text-brand-400 text-sm">{estimate.effective_tax_rate}%</span>
                </div>
              </div>

              {/* Tax Brackets Table */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Bracket Breakdown</h4>
                <div className="border border-slate-800 rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                      <tr>
                        <th className="px-4 py-2.5">Tax Bracket Rate</th>
                        <th className="px-4 py-2.5">Taxable Amount in Bracket</th>
                        <th className="px-4 py-2.5 text-right">Tax Owed in Bracket</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-200">
                      {estimate.bracket_breakdown.map((b, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-3 font-mono font-bold text-brand-400">{b.rate}%</td>
                          <td className="px-4 py-3">{formatCurrency(b.taxable_in_bracket, currencySymbol)}</td>
                          <td className="px-4 py-3 text-right font-mono">{formatCurrency(b.tax_amount, currencySymbol)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
