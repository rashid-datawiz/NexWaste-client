'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Lock,
  RotateCcw,
  Send,
  User,
  X,
} from 'lucide-react';
import { aiApi, ApiClientError } from '@/lib/api';
import { useAuth } from '@/providers/auth-provider';

/**
 * Custom geometric AI chat vector icon: speech bubble + refined 4-point star spark.
 */
function AiChatIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5.5 4.25H18.5C19.7426 4.25 20.75 5.25736 20.75 6.5V14.75C20.75 15.9926 19.7426 17 18.5 17H11.4L7.1 20.35C6.59 20.747 5.85 20.383 5.85 19.736V17H5.5C4.25736 17 3.25 15.9926 3.25 14.75V6.5C3.25 5.25736 4.25736 4.25 5.5 4.25Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M12 6.85L12.88 9.24L15.27 10.12L12.88 11L12 13.39L11.12 11L8.73 10.12L11.12 9.24L12 6.85Z"
        fill="currentColor"
      />
      <circle cx="16.45" cy="7.55" r="0.9" fill="currentColor" opacity="0.85" />
    </svg>
  );
}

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
              <strong key={segIdx} className="font-extrabold text-forest">
                {seg.slice(2, -2)}
              </strong>
            );
          }
          return <span key={segIdx}>{seg}</span>;
        });

        if (isBullet) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-forest-mid shrink-0" />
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
            className="mb-3 w-[calc(100vw-32px)] sm:w-[395px] h-[540px] max-h-[calc(100vh-110px)] flex flex-col overflow-hidden rounded-sm border border-line bg-white shadow-2xl"
          >
            {/* Deep Forest Header */}
            <div className="flex items-center justify-between px-4 py-3.5 bg-forest text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xs border border-eco-lime/35 bg-white/10 text-eco-lime">
                  <AiChatIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold leading-none text-white truncate">
                    NexWaste AI Assistant
                  </h3>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-eco-lime flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-eco-lime animate-pulse" />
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
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close AI Assistant"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {!isAuthenticated ? (
              <div className="flex-1 p-6 flex flex-col justify-between bg-white">
                <div className="space-y-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xs bg-eco-light text-forest">
                    <Lock className="h-4 w-4" />
                  </div>
                  <h4 className="text-xl font-extrabold tracking-tight text-forest">
                    Sign in to chat with our live Gemini Recycling Guide.
                  </h4>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    Our AI assistant connects live to the NexWaste MongoDB
                    catalog to suggest exact waste categories, current per-kg
                    pricing, sorting instructions, and pickup steps.
                  </p>
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-forest-mid">
                      Sample Questions
                    </p>
                    {QUICK_PROMPTS.slice(0, 3).map((q) => (
                      <div
                        key={q}
                        className="rounded-xs border border-line bg-eco-mist px-3 py-2 text-xs font-medium text-forest"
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
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-white">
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
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${
                            isUser
                              ? 'bg-forest text-white'
                              : 'bg-eco-light text-forest'
                          }`}
                        >
                          {isUser ? (
                            <User className="h-3.5 w-3.5" />
                          ) : (
                            <AiChatIcon className="h-3.5 w-3.5" />
                          )}
                        </span>

                        <div
                          className={`max-w-[82%] rounded-sm px-3.5 py-2.5 text-xs leading-relaxed ${
                            isUser
                              ? 'bg-forest text-white font-medium'
                              : 'bg-eco-mist border border-line text-ink-body'
                          }`}
                        >
                          {isUser ? msg.text : <FormattedMessage text={msg.text} />}
                        </div>
                      </div>
                    );
                  })}

                  {messages.length === 1 && !isSending && (
                    <div className="pt-1 space-y-1.5">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-muted px-1">
                        Quick Questions
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {QUICK_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => void sendMessage(prompt)}
                            className="text-left rounded-xs border border-line bg-eco-mist/70 px-3 py-2 text-xs font-semibold text-forest hover:border-forest hover:bg-eco-light/50 transition-colors cursor-pointer"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isSending && (
                    <div className="flex items-start gap-2.5">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-eco-light text-forest">
                        <AiChatIcon className="h-3.5 w-3.5 animate-pulse" />
                      </span>
                      <div className="rounded-sm border border-line bg-eco-mist px-4 py-3 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-forest-mid animate-bounce" />
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-forest-mid animate-bounce"
                          style={{ animationDelay: '140ms' }}
                        />
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-forest-mid animate-bounce"
                          style={{ animationDelay: '280ms' }}
                        />
                      </div>
                    </div>
                  )}

                  {errorText && (
                    <div className="flex items-start gap-2 rounded-xs border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>{errorText}</span>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="p-3 border-t border-line bg-eco-mist/50 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    disabled={isSending}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Ask about recycling, ${user?.name?.split(' ')[0] ?? 'there'}...`}
                    className="flex-1 rounded-xs border border-line bg-white px-3 py-2 text-xs font-medium text-forest placeholder:text-ink-subtle focus:border-eco-lime focus:outline-none disabled:opacity-55"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !input.trim()}
                    aria-label="Send message"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xs bg-forest text-white hover:bg-forest-deep disabled:opacity-45 transition-colors cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Rich Deep-Forest + Lime Floating Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Toggle NexWaste AI Recycling Assistant"
        className="group inline-flex items-center gap-2.5 rounded-full border border-eco-lime/60 bg-forest px-5 py-3 text-xs font-extrabold text-white shadow-shell transition-transform duration-200 hover:-translate-y-0.5 hover:bg-forest-deep cursor-pointer"
      >
        <span className="relative inline-flex h-5 w-5 items-center justify-center text-eco-lime transition-transform duration-300 group-hover:scale-110">
          <AiChatIcon className="h-5 w-5" />
          {!isOpen && (
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-eco-lime ring-2 ring-forest" />
          )}
        </span>
        <span>{isOpen ? 'Close Assistant' : 'Ask Recycling AI'}</span>
      </button>
    </div>
  );
}
