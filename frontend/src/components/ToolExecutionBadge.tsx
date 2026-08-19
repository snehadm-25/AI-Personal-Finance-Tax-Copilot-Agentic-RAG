import React, { useState } from 'react';
import { Cpu, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { ToolUsed } from '../types';

interface ToolExecutionBadgeProps {
  tools: ToolUsed[];
}

export const ToolExecutionBadge: React.FC<ToolExecutionBadgeProps> = ({ tools }) => {
  const [isOpen, setIsOpen] = useState(false);

  if (!tools || tools.length === 0) return null;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden text-xs">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3.5 py-2 flex items-center justify-between bg-slate-850/60 hover:bg-slate-850 transition-colors text-slate-300 font-medium"
      >
        <div className="flex items-center gap-2">
          <Cpu className="w-3.5 h-3.5 text-brand-400" />
          <span>Executed {tools.length} Deterministic Agent Tool{tools.length > 1 ? 's' : ''}</span>
        </div>
        {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {isOpen && (
        <div className="p-3 space-y-2.5 bg-slate-950/60 border-t border-slate-800">
          {tools.map((t, idx) => (
            <div key={idx} className="space-y-1 font-mono text-[11px]">
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                <span>{t.tool_name}</span>
              </div>
              <div className="bg-slate-900 p-2 rounded border border-slate-800/80 overflow-x-auto text-slate-300">
                <pre>{JSON.stringify(t.result, null, 2)}</pre>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
