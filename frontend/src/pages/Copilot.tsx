import React, { useEffect, useState, useRef } from 'react';
import {
  Send,
  Bot,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  ShieldAlert,
  Clock,
  Cpu,
  Layers,
  Wrench,
  FileCheck
} from 'lucide-react';
import { copilotService } from '../services/api';
import { Conversation, ChatMessage } from '../types';
import { CitationCard } from '../components/CitationCard';
import { ToolExecutionBadge } from '../components/ToolExecutionBadge';

export const Copilot: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConvId, setCurrentConvId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [taxYearFilter, setTaxYearFilter] = useState('2026');

  const TAX_YEAR_OPTIONS = [
    { label: '2026', value: '2026' },
    { label: '2025', value: '2025' },
    { label: '2024', value: '2024' }
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Requirement 11 Portfolio Quick Prompts
  const suggestedPrompts = [
    "What is Alex Morgan's annual gross income?",
    "What is the demo standard deduction for 2026?",
    "Analyze my spending this month.",
    "Which category is over budget?",
    "What is the demo standard deduction for 2030?",
    "Calculate tax estimate for $95,000 income"
  ];

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const data = await copilotService.getConversations();
      setConversations(data);
      if (data.length > 0 && !currentConvId) {
        selectConversation(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  };

  const selectConversation = async (id: string) => {
    setCurrentConvId(id);
    try {
      const conv = await copilotService.getConversation(id);
      setMessages(conv.messages);
    } catch (err) {
      console.error('Failed to load conversation detail', err);
    }
  };

  const startNewChat = () => {
    setCurrentConvId(undefined);
    setMessages([]);
  };

  const handleSend = async (textToSend?: string) => {
    const queryText = textToSend || input;
    if (!queryText.trim() || loading) return;

    setInput('');
    setLoading(true);

    // Optimistic User Message
    const tempUserMsg: ChatMessage = {
      id: Date.now().toString(),
      conversation_id: currentConvId || '',
      role: 'user',
      content: queryText,
      citations: [],
      tools_used: [],
      confidence_score: 'HIGH',
      created_at: new Date().toISOString()
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await copilotService.sendMessage(queryText, currentConvId, taxYearFilter);
      setCurrentConvId(res.conversation_id);
      setMessages((prev) => [...prev.slice(0, -1), tempUserMsg, res.message]);
      fetchConversations();
    } catch (err) {
      console.error('Failed to send message', err);
      // Clean error message on failure
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        conversation_id: currentConvId || '',
        role: 'assistant',
        content: "### Answer\n\nUnable to reach AI Copilot backend service. Please verify your connection or Gemini API key.\n\n### Confidence\n\nINSUFFICIENT\n\n### Disclaimer\n\nEducational assistant only.",
        citations: [],
        tools_used: [],
        confidence_score: 'INSUFFICIENT',
        created_at: new Date().toISOString()
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConv = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await copilotService.deleteConversation(id);
      if (currentConvId === id) {
        startNewChat();
      }
      fetchConversations();
    } catch (err) {
      console.error('Failed to delete conversation', err);
    }
  };

  return (
    <div className="h-[calc(100vh-6.5rem)] flex gap-6">
      {/* Conversation Sidebar */}
      <div className="w-72 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col h-full shadow-lg">
        <button
          onClick={startNewChat}
          className="w-full bg-brand-600 hover:bg-brand-500 text-white font-semibold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-brand-500/20 transition-all mb-4"
        >
          <Plus className="w-4 h-4" /> New Conversation
        </button>

        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">
          Chat History
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => selectConversation(c.id)}
              className={`p-3 rounded-xl cursor-pointer text-xs flex items-center justify-between group transition-all ${
                currentConvId === c.id
                  ? 'bg-brand-600/15 border border-brand-500/30 text-brand-300 font-medium'
                  : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
              }`}
            >
              <div className="truncate pr-2">
                <p className="truncate font-medium">{c.title}</p>
                <span className="text-[10px] text-slate-500 font-mono">{c.message_count} messages</span>
              </div>
              <button
                onClick={(e) => handleDeleteConv(e, c.id)}
                className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 rounded transition-all"
                title="Delete chat"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-full shadow-lg overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-slate-100 text-sm">AI Copilot</h2>
                {/* Status Badge per Requirement 10 */}
                <span className="bg-brand-500/10 text-brand-400 border border-brand-500/20 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold">
                  Agentic RAG Active
                </span>
              </div>
              {/* Architecture Badges per Requirement 10 */}
              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono mt-0.5">
                <span className="flex items-center gap-1"><Layers className="w-3 h-3 text-emerald-400" /> Hybrid Search</span>
                <span>•</span>
                <span className="flex items-center gap-1"><Wrench className="w-3 h-3 text-purple-400" /> Tool Calling</span>
                <span>•</span>
                <span className="flex items-center gap-1"><FileCheck className="w-3 h-3 text-amber-400" /> Evidence Grounded</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Tax Year:</span>
            <select
              value={taxYearFilter}
              onChange={(e) => setTaxYearFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-brand-400 font-mono focus:outline-none cursor-pointer font-bold"
            >
              {TAX_YEAR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Messages Stream Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-xl shadow-brand-500/20">
                <Sparkles className="w-8 h-8 text-white" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-100">How can I assist your financial decisions today?</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ask me about your transactions, spending habits, uploaded tax forms, standard deductions, or tax estimates.
                </p>
              </div>

              {/* Suggested Prompts (Requirement 11) */}
              <div className="w-full space-y-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Portfolio Quick Prompts</span>
                <div className="grid grid-cols-1 gap-2">
                  {suggestedPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(prompt)}
                      className="text-left text-xs bg-slate-950/70 hover:bg-brand-600/10 border border-slate-800 hover:border-brand-500/30 text-slate-300 hover:text-brand-300 p-3 rounded-xl transition-all flex items-center justify-between group"
                    >
                      <span>{prompt}</span>
                      <Sparkles className="w-3.5 h-3.5 text-slate-500 group-hover:text-brand-400 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div key={idx} className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="w-8 h-8 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`space-y-3 max-w-2xl ${isUser ? 'items-end' : 'items-start'}`}>
                    {/* Confidence Pill (Requirement 13) */}
                    {!isUser && (() => {
                      // Authoritative confidence score from backend
                      const displayConf = msg.confidence_score?.toUpperCase() || 'HIGH';
                      const isRefusal = displayConf === 'INSUFFICIENT' || displayConf === 'REFUSAL';

                      return (
                        <div className="flex items-center gap-2">
                          {isRefusal ? (
                            <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                              <ShieldAlert className="w-3 h-3" /> Factual Refusal Guardrail (<strong>INSUFFICIENT Evidence</strong>)
                            </span>
                          ) : (
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Grounded Evidence (<strong>{displayConf} Confidence</strong>)
                            </span>
                          )}
                        </div>
                      );
                    })()}

                    {/* Content Box */}
                    <div
                      className={`p-4 rounded-2xl text-xs leading-relaxed ${
                        isUser
                          ? 'bg-brand-600 text-white rounded-tr-none shadow-md shadow-brand-500/10'
                          : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none space-y-3'
                      }`}
                    >
                      <div className="whitespace-pre-wrap font-sans text-xs leading-relaxed">
                        {msg.content}
                      </div>

                      {/* Tool Execution Accordion */}
                      {!isUser && msg.tools_used && msg.tools_used.length > 0 && (
                        <ToolExecutionBadge tools={msg.tools_used} />
                      )}

                      {/* Citations Grid */}
                      {!isUser && msg.citations && msg.citations.length > 0 && (
                        <div className="pt-2 border-t border-slate-800 space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Retrieved Evidence Sources ({msg.citations.length})
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {msg.citations.map((cit, cIdx) => (
                              <CitationCard key={cIdx} citation={cit} />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex gap-3 items-center text-slate-400 text-xs font-mono">
              <div className="w-7 h-7 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20 flex items-center justify-center animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-brand-400 animate-spin" />
                <span>Agentic RAG orchestrating tools, hybrid search, and factual validation...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 focus-within:border-brand-500 transition-all"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about expenses, tax deductions, W-2 summary, or calculations..."
              className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition-all disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
