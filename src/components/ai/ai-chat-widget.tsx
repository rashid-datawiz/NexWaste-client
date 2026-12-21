'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Lock,
  RotateCcw,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { aiApi, ApiClientError } from '@/lib/api';
import { useAuth } from '@/providers/auth-provider';

interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const QUICK_PROMPTS = [
  'Which category fits plastic water bottles & what is the rate/kg?',
  'How are paper, glass, and aluminum recycled?',
  'Guide me through the NexWaste pickup process.',
  'Practical tips to reduce household waste.',
] as const;

/** Lightweight inline formatter for **bold** and line breaks without unsafe HTML */
function FormattedMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={lineIdx} className="h-1" />;

        const isBullet = /^[-*•]\s+/.test(trimmed);
        const cleanLine = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : line;
        const segments = cleanLine.split(/(\*\*[^*]+\*\*)/g);

        const content = segments.map((seg, segIdx) => {
          if (seg.startsWith('**') && seg.endsWith('**')) {
            return (
              <strong key={segIdx} className="font-semibold text-ink">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          return <span key={segIdx}>{seg}</span>;
        });

        if (isBullet) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-brand-green shrink-0" />
              <span>{content}</span>
            </div>
          );
        }

        return <p key={lineIdx}>{content}</p>;
      })}
    </div>
  );
}

export function AiChatWidget() {
  const { isAuthenticated, user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello! I am the **NexWaste Recycling Assistant**. Ask me which waste category fits an item, current per-kg rates, how materials are recycled, or how our pickup workflow operates.',
    },
  ]);
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    setErrorText(null);
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userTurn]);
    setInput('');
    setIsSending(true);

    try {
      const response = await aiApi.chat(trimmed, historyForApi);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: response.data.reply,
        },
      ]);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : 'Unable to reach the AI assistant right now. Please try again.';
      setErrorText(message);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const resetConversation = () => {
    setErrorText(null);
    setMessages([
      {
        id: 'welcome',
        role: 'model',
        text: 'Conversation cleared. How can I help you sort or recycle your waste today?',
      },
    ]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            aria-label="NexWaste AI Recycling Assistant"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-32px)] sm:w-[395px] h-[540px] max-h-[calc(100vh-110px)] flex flex-col overflow-hidden rounded-[10px] border border-[#385070] bg-[#071529]/95 shadow-2xl backdrop-blur-xl"
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3.5 border-b border-[#1d3657]"
              style={{
                background: 'linear-gradient(110deg, #0b2647 0%, #071930 100%)',
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-brand-green/40 bg-[#0b3324] text-brand-mintSoft">
                  <Sparkles className="h-4 w-4 text-brand-green" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display text-lg leading-none text-ink truncate">
                    NexWaste AI Assistant
                  </h3>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[1.4px] text-brand-green flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-green animate-pulse" />
                    DB-Grounded Gemini Guide
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {isAuthenticated && messages.length > 1 && (
                  <button
                    type="button"
                    aria-label="Reset conversation"
                    title="Clear chat"
                    onClick={resetConversation}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-[#0e2647] hover:text-ink transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close AI Assistant"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted hover:bg-[#0e2647] hover:text-ink transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            {!isAuthenticated ? (
              <div className="flex-1 p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2a4a73] bg-[#0c213f] text-brand-green">
                    <Lock className="h-4 w-4" />
                  </div>
                  <h4 className="font-display text-2xl text-ink">
                    Sign in to chat with our live Gemini Recycling Guide.
                  </h4>
                  <p className="text-xs leading-[1.8] text-ink-muted">
                    Our AI assistant connects live to the NexWaste MongoDB
                    catalog to suggest exact waste categories, current per-kg
                    pricing, sorting instructions, and pickup steps.
                  </p>
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-[#9eb2ca]">
                      Sample Questions
                    </p>
                    {QUICK_PROMPTS.slice(0, 3).map((q) => (
                      <div
                        key={q}
                        className="rounded border border-[#1b3252] bg-[#061224] px-3 py-2 text-[11.5px] text-ink-body"
                      >
                        “{q}”
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="nw-btn-green w-full"
                >
                  <span>Sign In (1-Click Demo Available)</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <>
                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex items-start gap-2.5 ${
                          isUser ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs ${
                            isUser
                              ? 'border-[#2f5888] bg-[#0d2749] text-ink'
                              : 'border-brand-green/40 bg-[#0b3123] text-brand-mintSoft'
                          }`}
                        >
                          {isUser ? (
                            <User className="h-3.5 w-3.5" />
                          ) : (
                            <Bot className="h-3.5 w-3.5" />
                          )}
                        </span>

                        <div
                          className={`max-w-[82%] rounded-[8px] px-3.5 py-2.5 text-xs leading-[1.7] ${
                            isUser
                              ? 'bg-[#0e2d56] border border-[#2d5789] text-ink'
                              : 'bg-[#091a32] border border-[#1c3455] text-ink-body'
                          }`}
                        >
                          {isUser ? msg.text : <FormattedMessage text={msg.text} />}
                        </div>
                      </div>
                    );
                  })}

                  {/* Quick Prompt Chips when conversation just started */}
                  {messages.length === 1 && !isSending && (
                    <div className="pt-1 space-y-1.5">
                      <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-ink-muted px-1">
                        Quick Questions
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {QUICK_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void sendMessage(prompt)}
                            className="text-left rounded-[6px] border border-[#1f395c] bg-[#081931] px-3 py-2 text-[11.5px] text-ink-body hover:border-brand-green hover:text-brand-mintSoft transition-colors cursor-pointer"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Loading Skeleton Bubble */}
                  {isSending && (
                    <div className="flex items-start gap-2.5">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-green/40 bg-[#0b3123] text-brand-mintSoft">
                        <Bot className="h-3.5 w-3.5 animate-pulse" />
                      </span>
                      <div className="rounded-[8px] border border-[#1c3455] bg-[#091a32] px-4 py-3 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-green animate-bounce" />
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-brand-green animate-bounce"
                          style={{ animationDelay: '140ms' }}
                        />
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-brand-green animate-bounce"
                          style={{ animationDelay: '280ms' }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Error Alert */}
                  {errorText && (
                    <div className="flex items-start gap-2 rounded-md border border-[#682834] bg-[#261018] p-3 text-[11.5px] text-[#f5a39c]">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{errorText}</span>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>

                {/* Input Bar */}
                <form
                  onSubmit={handleSubmit}
                  className="p-3 border-t border-[#1b3252] bg-[#051123] flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    disabled={isSending}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Ask about recycling, ${user?.name?.split(' ')[0] ?? 'there'}...`}
                    className="flex-1 rounded-[5px] border border-[#2a476d] bg-[#081931] px-3 py-2 text-xs text-ink placeholder:text-[#7388a2] focus:border-brand-green focus:outline-none disabled:opacity-55"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !input.trim()}
                    aria-label="Send message"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] bg-brand-greenDark text-white hover:bg-brand-greenPrimary disabled:opacity-45 transition-colors cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle NexWaste AI Recycling Assistant"
        className="group inline-flex items-center gap-2.5 rounded-full border border-brand-green/50 px-4 py-3 text-xs font-semibold text-ink shadow-brand-hover transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
        style={{
          background: 'linear-gradient(110deg, #00851d 0%, #062849 100%)',
        }}
      >
        <Sparkles className="h-4 w-4 text-brand-mint transition-transform duration-300 group-hover:rotate-12" />
        <span>{isOpen ? 'Close Assistant' : 'Ask Recycling AI'}</span>
      </button>
    </div>
  );
}
