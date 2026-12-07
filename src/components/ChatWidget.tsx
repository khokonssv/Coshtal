import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_SMOOTH } from '../lib/motion';
import {
  CHAT_ERROR_MESSAGE,
  getOrCreateChatSessionId,
  parseBookingHandoffContent,
  resetChatSessionId,
  sendChatMessage,
} from '../services/chatService';
import { ChatBookingFormCard } from './ChatBookingFormCard';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  isError?: boolean;
  retryPrompt?: string;
}

const WELCOME_MESSAGE =
  "Hi there! 👋 Welcome to Cohostal.\n\nI'm your virtual guest assistant. I can help you explore our furnished residences, amenities, guest capacity, rental pricing, and accommodation information.\n\nWhat would you like to know?";

const SUGGESTED_QUESTIONS = [
  'Explore our residences',
  'What amenities are included?',
  'How does monthly pricing work?',
  'I want to request a rental quote',
] as const;

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function createInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'welcome',
      role: 'assistant',
      content: WELCOME_MESSAGE,
      createdAt: Date.now(),
    },
  ];
}

function renderInlineBold(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-[#1C1E1C]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function FormattedChatContent({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);

  return (
    <div className="flex flex-col gap-2 text-[13.5px] leading-[1.55]">
      {blocks.map((block, blockIndex) => {
        const lines = block
          .split('\n')
          .map((line) => line.trimEnd())
          .filter((line) => line.trim().length > 0);

        if (lines.length === 0) return null;

        const allBullets = lines.every((line) =>
          /^[-*•]\s+/.test(line.trim())
        );
        if (allBullets) {
          return (
            <ul key={blockIndex} className="flex flex-col gap-1 pl-4 list-disc">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {renderInlineBold(line.trim().replace(/^[-*•]\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }

        const allNumbered = lines.every((line) =>
          /^\d+[.)]\s+/.test(line.trim())
        );
        if (allNumbered) {
          return (
            <ol
              key={blockIndex}
              className="flex flex-col gap-1 pl-4 list-decimal"
            >
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {renderInlineBold(line.trim().replace(/^\d+[.)]\s+/, ''))}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={blockIndex} className="whitespace-pre-line break-words">
            {lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 && <br />}
                {renderInlineBold(line)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function TypingDots() {
  return (
    <div
      className="inline-flex items-center gap-1.5 py-1"
      aria-label="Cohostal assistant is typing"
    >
      <span className="h-2 w-2 rounded-full bg-[#1E4D3B]/65 animate-bounce [animation-delay:-0.28s]" />
      <span className="h-2 w-2 rounded-full bg-[#1E4D3B]/65 animate-bounce [animation-delay:-0.14s]" />
      <span className="h-2 w-2 rounded-full bg-[#1E4D3B]/65 animate-bounce" />
    </div>
  );
}

export function ChatWidget() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [isOpen, setIsOpen] = useState(false);
  const [hasUnreadIndicator, setHasUnreadIndicator] = useState(true);
  const [sessionId, setSessionId] = useState<string>(() =>
    getOrCreateChatSessionId()
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    createInitialMessages()
  );
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(
    null
  );

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const hasUserSpoken = messages.some((m) => m.role === 'user');

  const scrollToBottom = useCallback((smooth = true) => {
    window.requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({
        behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto',
        block: 'end',
      });
    });
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom(true);
    }
  }, [isOpen, messages, streamingMessageId, scrollToBottom]);

  useEffect(() => {
    if (isOpen) {
      setHasUnreadIndicator(false);
      const timer = window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 120);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  function resizeTextarea(el: HTMLTextAreaElement | null) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 108)}px`;
  }

  async function dispatchMessage(
    promptText: string,
    options?: { skipUserBubble?: boolean; replaceErrorId?: string }
  ) {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const assistantId = makeId('assistant');

    setIsSending(true);
    setStreamingMessageId(assistantId);

    setMessages((prev) => {
      const base = options?.replaceErrorId
        ? prev.filter((item) => item.id !== options.replaceErrorId)
        : prev;

      const next = [...base];
      if (!options?.skipUserBubble) {
        next.push({
          id: makeId('user'),
          role: 'user',
          content: trimmed,
          createdAt: Date.now(),
        });
      }
      next.push({
        id: assistantId,
        role: 'assistant',
        content: '',
        createdAt: Date.now(),
      });
      return next;
    });

    try {
      const finalReply = await sendChatMessage({
        sessionId,
        chatInput: trimmed,
        signal: controller.signal,
        onToken: (partial) => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId ? { ...msg, content: partial } : msg
            )
          );
        },
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? { ...msg, content: finalReply, isError: false }
            : msg
        )
      );
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMessages((prev) =>
          prev.filter(
            (msg) => !(msg.id === assistantId && msg.content.trim() === '')
          )
        );
        return;
      }

      const errorText =
        err instanceof Error && err.message.trim()
          ? err.message
          : CHAT_ERROR_MESSAGE;

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? {
                ...msg,
                content: errorText,
                isError: true,
                retryPrompt: trimmed,
              }
            : msg
        )
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setStreamingMessageId(null);
      setIsSending(false);
    }
  }

  function handleSendSubmit() {
    if (!inputText.trim() || isSending) return;
    const prompt = inputText;
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    void dispatchMessage(prompt);
  }

  function handleTextareaKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendSubmit();
    }
  }

  function handleClearConversation() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    const nextSession = resetChatSessionId();
    setSessionId(nextSession);
    setStreamingMessageId(null);
    setIsSending(false);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setMessages(createInitialMessages());
  }

  function handleToggleWidget() {
    setIsOpen((prev) => !prev);
  }

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section
            id="cohostal-support-chat-window"
            role="dialog"
            aria-label="Cohostal Guest Support Chat"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.97 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.22,
              ease: EASE_SMOOTH,
            }}
            className="fixed inset-2 z-50 flex h-[calc(100dvh-16px)] flex-col overflow-hidden rounded-[22px] border border-[#E7E4DC] bg-[#FAF9F6] shadow-[0_20px_54px_rgba(20,32,28,0.18)] sm:inset-auto sm:bottom-[100px] sm:right-6 sm:h-[580px] sm:max-h-[calc(100dvh-116px)] sm:w-[380px] sm:rounded-[24px]"
          >
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E7E4DC] bg-white px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1E4D3B] text-white shadow-xs">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span
                    className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#2E8B57]"
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate font-display text-[15px] font-semibold tracking-tight text-[#1C1E1C]">
                      Cohostal Guest Support
                    </h2>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EFF4F1] px-2 py-0.5 text-[10.5px] font-medium text-[#1E4D3B]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#2E8B57]"
                        aria-hidden="true"
                      />
                      Online
                    </span>
                  </div>
                  <p className="truncate text-xs text-[#615850]">
                    Here to help with your stay.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={handleClearConversation}
                  title="Start a new conversation"
                  aria-label="Clear conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#615850] transition-colors hover:bg-[#F1EFE9] hover:text-[#1C1E1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    launcherRef.current?.focus();
                  }}
                  aria-label="Close guest support chat"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#615850] transition-colors hover:bg-[#F1EFE9] hover:text-[#1C1E1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Messages Thread */}
            <div
              className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5"
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
            >
              {messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[84%] rounded-2xl rounded-br-sm bg-[#1E4D3B] px-3.5 py-2.5 text-[13.5px] leading-[1.5] text-white shadow-xs whitespace-pre-wrap break-words">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                if (msg.isError) {
                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div
                        role="alert"
                        className="max-w-[88%] rounded-2xl rounded-bl-sm border border-[#E5C5C0] bg-[#FDF6F5] px-3.5 py-3 text-[13px] text-[#7C2D25] shadow-xs"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <p className="leading-relaxed">{msg.content}</p>
                        </div>
                        {msg.retryPrompt && (
                          <button
                            type="button"
                            onClick={() =>
                              void dispatchMessage(msg.retryPrompt as string, {
                                skipUserBubble: true,
                                replaceErrorId: msg.id,
                              })
                            }
                            disabled={isSending}
                            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#D8B4AE] bg-white px-3 py-1 text-xs font-medium text-[#7C2D25] transition-colors hover:bg-[#FAF0EE] disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            Retry
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                const isMessageStreaming = streamingMessageId === msg.id;
                const { displayText, hasBookingForm } =
                  parseBookingHandoffContent(msg.content, isMessageStreaming);

                const showTypingPlaceholder =
                  isMessageStreaming &&
                  displayText.length === 0 &&
                  !hasBookingForm;

                return (
                  <div
                    key={msg.id}
                    className="flex flex-col items-start gap-2.5"
                  >
                    {(displayText.length > 0 || showTypingPlaceholder) && (
                      <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-[#E7E4DC] bg-white px-3.5 py-2.5 text-[#2B2520] shadow-[0_1px_4px_rgba(28,30,28,0.03)]">
                        {showTypingPlaceholder ? (
                          <TypingDots />
                        ) : (
                          <FormattedChatContent text={displayText} />
                        )}
                      </div>
                    )}

                    {hasBookingForm && (
                      <div className="w-full max-w-[96%]">
                        <ChatBookingFormCard
                          onSubmitted={() => scrollToBottom(true)}
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              {!hasUserSpoken && !isSending && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void dispatchMessage(question)}
                      className="rounded-full border border-[#D7DDD8] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#1E4D3B] transition-colors hover:border-[#1E4D3B] hover:bg-[#EFF4F1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} className="h-px" />
            </div>

            {/* Composer */}
            <div className="shrink-0 border-t border-[#E7E4DC] bg-white px-3.5 py-3">
              <div className="flex items-end gap-2 rounded-2xl border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-2 focus-within:border-[#1E4D3B] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1E4D3B]/15 transition-colors">
                <label htmlFor="cohostal-chat-input" className="sr-only">
                  Ask a question about Cohostal stays
                </label>
                <textarea
                  ref={textareaRef}
                  id="cohostal-chat-input"
                  rows={1}
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    resizeTextarea(e.target);
                  }}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder="Ask about residences, pricing, or dates..."
                  maxLength={2000}
                  className="max-h-[108px] min-h-[24px] flex-1 resize-none bg-transparent py-0.5 text-[13.5px] leading-snug text-[#1C1E1C] placeholder:text-[#82796F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSendSubmit}
                  disabled={!inputText.trim() || isSending}
                  aria-label="Send message"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1E4D3B] text-white transition-colors hover:bg-[#163B2D] disabled:cursor-not-allowed disabled:bg-[#C3CDC7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-1 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <button
        ref={launcherRef}
        type="button"
        onClick={handleToggleWidget}
        aria-expanded={isOpen}
        aria-controls="cohostal-support-chat-window"
        aria-label={
          isOpen ? 'Close Cohostal Guest Support' : 'Open Cohostal Guest Support'
        }
        className="fixed bottom-6 right-6 z-50 inline-flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#1E4D3B] text-white shadow-[0_10px_28px_rgba(20,32,28,0.22)] transition-all duration-200 hover:scale-[1.04] hover:bg-[#163B2D] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] sm:h-16 sm:w-16 cursor-pointer"
      >
        {isOpen ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-6 w-6" aria-hidden="true" />
        )}

        {!isOpen && hasUnreadIndicator && (
          <span
            className="absolute top-1.5 right-1.5 h-3 w-3 rounded-full border-2 border-[#1E4D3B] bg-[#A7C4B5]"
            aria-hidden="true"
          />
        )}
      </button>
    </>
  );
}
