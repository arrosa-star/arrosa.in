import React, { useEffect, useState } from 'react';
import { Sparkles, Send, AlertTriangle, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  'How much did I earn this month?',
  'What are my total expenses?',
  'Which expense category costs me the most?',
  'How much money is pending from customers?',
  'Which customers have unpaid invoices?',
  'Compare my revenue this month with last month.',
  'What percentage of my revenue is going toward expenses?',
];

export const AiAssistantPage: React.FC = () => {
  const { showToast } = useToast();
  const [status, setStatus] = useState<{ configured: boolean; provider: string | null } | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    apiFetch<{ configured: boolean; provider: string | null }>('/api/ai/status')
      .then(setStatus)
      .catch(() => setStatus({ configured: false, provider: null }));
  }, []);

  const askQuestion = async (q: string) => {
    const question = q.trim();
    if (!question || asking) return;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: question }];
    setMessages(nextMessages);
    setInput('');
    setAsking(true);

    try {
      const res = await apiFetch<{
        configured: boolean;
        provider: string | null;
        answer?: string;
        setupMessage?: string;
      }>('/api/ai/ask', {
        method: 'POST',
        body: JSON.stringify({ question, history: messages }),
      });

      if (!res.configured) {
        setStatus({ configured: false, provider: null });
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              res.setupMessage ||
              'AI API key is not configured on the backend server.',
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: res.answer || 'No response returned.' },
        ]);
      }
    } catch (err) {
      showToast((err as Error).message, 'error');
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${(err as Error).message}` },
      ]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#142B50] flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-[#4F9B79]" /> AI Financial Assistant
          </h1>
          <p className="text-sm text-[#758092] mt-1">
            Ask questions about your real invoices, payments, customers, and expenses.
          </p>
        </div>

        {status && (
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
              status.configured
                ? 'bg-[#EAF5EF] text-[#4F9B79]'
                : 'bg-[#E7A443]/15 text-[#E7A443]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {status.configured ? `Connected (${status.provider})` : 'Setup Required'}
          </span>
        )}
      </div>

      {status && !status.configured && (
        <div className="bg-white rounded-2xl border border-[#E7A443]/50 p-6 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#E7A443] shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h2 className="text-base font-semibold text-[#142B50]">
                AI API Key Not Configured
              </h2>
              <p className="text-sm text-[#758092] leading-relaxed">
                To keep your financial assistant grounded in real AI reasoning—without fake or
                hardcoded answers—ARROSA requires a valid API key configured on the secure backend
                server (never in frontend code).
              </p>
              <div className="bg-[#F7F9FC] border border-[#E5EAF0] rounded-xl p-3.5 text-xs font-mono text-[#182230]">
                # Add one of the following to .env and restart the server:
                <br />
                GEMINI_API_KEY=your_google_gemini_api_key
                <br />
                # or
                <br />
                OPENAI_API_KEY=your_openai_api_key
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Suggested Prompts */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] p-5 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#758092]">
          Suggested Financial Questions
        </p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              disabled={asking}
              onClick={() => askQuestion(s)}
              className="px-3 py-1.5 rounded-xl border border-[#E5EAF0] bg-[#F7F9FC] hover:border-[#142B50]/40 text-xs font-medium text-[#142B50] transition-colors cursor-pointer text-left"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="bg-white rounded-2xl border border-[#E5EAF0] flex flex-col min-h-[360px]">
        <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[460px]">
          {messages.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-[#4F9B79] mx-auto" />
              <p className="text-sm font-semibold text-[#142B50]">
                Ask anything about your business finances
              </p>
              <p className="text-xs text-[#758092] max-w-md mx-auto">
                Your question is analyzed on the backend using your authenticated invoices,
                payments, customer balances, and expenses.
              </p>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#142B50] text-white'
                      : 'bg-[#F7F9FC] border border-[#E5EAF0] text-[#182230]'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))
          )}
          {asking && (
            <div className="text-xs text-[#758092] animate-pulse">
              Analyzing your financial records...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input);
          }}
          className="p-4 border-t border-[#E5EAF0] flex gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about monthly earnings, unpaid invoices, or expense ratios..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
          />
          <button
            type="submit"
            disabled={asking || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] disabled:opacity-50 text-white text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-4 h-4" /> Ask
          </button>
        </form>
      </div>
    </div>
  );
};
