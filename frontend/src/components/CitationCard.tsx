import React, { useState } from 'react';
import { FileText, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { Citation } from '../types';

interface CitationCardProps {
  citation: Citation;
}

export const CitationCard: React.FC<CitationCardProps> = ({ citation }) => {
  const [expanded, setExpanded] = useState(false);
  const isTax = citation.source_type === 'tax_knowledge';
  const relevance = citation.relevance_percentage || 95;
  const pageLabel = citation.page_number ? `Page ${citation.page_number}` : 'Page 1';
  const sectionLabel = citation.section || 'General';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 hover:border-brand-500/40 transition-all text-xs space-y-2 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-slate-100">
          {isTax ? (
            <BookOpen className="w-4 h-4 text-amber-400" />
          ) : (
            <FileText className="w-4 h-4 text-brand-400" />
          )}
          <span className="truncate max-w-[220px] font-mono text-[12px]">{citation.filename}</span>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
            {relevance}% match
          </span>
          {citation.tax_year && (
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-bold">
              Tax Year {citation.tax_year}
            </span>
          )}
        </div>
      </div>

      <div className="text-[11px] text-slate-300 font-mono">
        {pageLabel} · <span className="text-slate-400">{sectionLabel}</span>
      </div>

      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left text-[11px] text-brand-400 hover:text-brand-300 font-semibold flex items-center justify-between pt-1.5 border-t border-slate-800/80 transition-colors"
      >
        <span>{expanded ? 'Hide Evidence Text' : 'View Evidence'}</span>
        {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      </button>

      {expanded && (
        <p className="text-slate-300 italic bg-slate-950/80 p-2.5 rounded-lg border border-slate-800 text-[11px] leading-relaxed font-mono mt-1">
          "{citation.excerpt}"
        </p>
      )}
    </div>
  );
};
