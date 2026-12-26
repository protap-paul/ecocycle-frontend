"use client";

import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type KeyboardEvent,
} from "react";
import {
    AlertCircle,
    Bot,
    LoaderCircle,
    MessageCircle,
    Recycle,
    RefreshCw,
    Send,
    Sparkles,
    Trash2,
    UserRound,
    X,
} from "lucide-react";

import { sendAiAssistantMessage } from "@/lib/api/ai-assistant";

import type { AiChatMessage } from "@/types/ai";

import {
    canSendAiMessage,
    getAiAssistantErrorMessage,
    buildAiChatPayload,
} from "./ai-chat-utils";

const WELCOME_PROMPTS = [
    "Which category should I choose for old newspapers?",
    "How does EcoCycle's pickup process work?",
    "How should I prepare plastic bottles for recycling?",
    "Give me tips to reduce kitchen waste.",
];

const createMessageId = (): string =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function AiAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<AiChatMessage[]>([]);
    const [input, setInput] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const inputRef = useRef<HTMLTextAreaElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    // Guards duplicate submissions even before React re-renders.
    const isSendingRef = useRef(false);

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const focusTimeout = window.setTimeout(() => {
            inputRef.current?.focus();
        }, 0);

        const handleKeyDown = (event: globalThis.KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            window.clearTimeout(focusTimeout);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    useEffect(() => {
        scrollRef.current?.scrollTo({
            top: scrollRef.current.scrollHeight,
            behavior: "smooth",
        });
    }, [messages, isSending]);

    const sendHistory = async (history: AiChatMessage[]) => {
        if (isSendingRef.current) {
            return;
        }

        isSendingRef.current = true;
        setIsSending(true);
        setErrorMessage("");

        try {
            const response = await sendAiAssistantMessage(
                buildAiChatPayload(
                    history.map(({ role, content }) => ({
                        role,
                        content,
                    }))
                )
            );

            setMessages([
                ...history,
                {
                    id: createMessageId(),
                    role: "assistant",
                    content: response.data.reply,
                },
            ]);
        } catch (error) {
            setErrorMessage(getAiAssistantErrorMessage(error));
        } finally {
            isSendingRef.current = false;
            setIsSending(false);
        }
    };

    const handleSend = async (
        event?: FormEvent<HTMLFormElement>
    ) => {
        event?.preventDefault();

        if (!canSendAiMessage(input, isSending)) {
            return;
        }

        const nextMessages: AiChatMessage[] = [
            ...messages,
            {
                id: createMessageId(),
                role: "user",
                content: input.trim(),
            },
        ];

        setMessages(nextMessages);
        setInput("");

        await sendHistory(nextMessages);
    };

    const handlePrompt = (prompt: string) => {
        if (isSending) {
            return;
        }

        const nextMessages: AiChatMessage[] = [
            ...messages,
            {
                id: createMessageId(),
                role: "user",
                content: prompt,
            },
        ];

        setMessages(nextMessages);
        void sendHistory(nextMessages);
    };

    const handleRetry = () => {
        if (isSending || messages.length === 0) {
            return;
        }

        void sendHistory(messages);
    };

    const handleClear = () => {
        if (isSending) {
            return;
        }

        setMessages([]);
        setInput("");
        setErrorMessage("");
    };

    const handleInputKeyDown = (
        event: KeyboardEvent<HTMLTextAreaElement>
    ) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            void handleSend();
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen((open) => !open)}
                aria-label={
                    isOpen
                        ? "Close the Eco AI assistant"
                        : "Open the Eco AI assistant"
                }
                aria-expanded={isOpen}
                aria-controls="eco-ai-assistant-panel"
                className="fixed bottom-5 right-5 z-50 flex size-14 items-center justify-center rounded-full bg-forest text-white shadow-2xl shadow-emerald-950/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1B6747] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
                {isOpen ? <X size={22} /> : <MessageCircle size={24} />}
            </button>

            {isOpen && (
                <section
                    id="eco-ai-assistant-panel"
                    aria-label="Eco AI waste assistant"
                    className="fixed bottom-24 left-3 right-3 z-50 flex max-h-[min(72vh,34rem)] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-2xl sm:left-auto sm:right-5 sm:w-[24rem]"
                >
                    <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-forest to-emerald px-4 py-3 text-white">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                                <Recycle size={18} />
                            </span>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold">
                                    Eco AI Assistant
                                </p>
                                <p className="truncate text-[10px] text-white/70">
                                    Waste, recycling and EcoCycle help
                                </p>
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                            <button
                                type="button"
                                onClick={handleClear}
                                disabled={isSending || messages.length === 0}
                                aria-label="Clear conversation"
                                title="Clear conversation"
                                className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <Trash2 size={15} />
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close assistant"
                                className="rounded-lg p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    <div
                        ref={scrollRef}
                        role="log"
                        aria-live="polite"
                        aria-relevant="additions"
                        className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-cream/30 p-3.5"
                    >
                        {messages.length === 0 ? (
                            <div className="py-2 text-center">
                                <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                                    <Sparkles size={22} />
                                </div>

                                <p className="mt-3 text-sm font-bold text-forest">
                                    How can I help you waste less?
                                </p>

                                <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                                    Ask about waste categories, recycling or
                                    how EcoCycle pickup works.
                                </p>

                                <div className="mt-4 grid gap-2">
                                    {WELCOME_PROMPTS.map((prompt) => (
                                        <button
                                            key={prompt}
                                            type="button"
                                            onClick={() =>
                                                handlePrompt(prompt)
                                            }
                                            disabled={isSending}
                                            className="rounded-xl border border-border bg-white px-3 py-2 text-left text-xs leading-5 text-forest transition-colors hover:border-emerald-200 hover:bg-emerald-50/50 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`flex items-start gap-2 ${
                                        message.role === "user"
                                            ? "justify-end"
                                            : ""
                                    }`}
                                >
                                    {message.role === "assistant" && (
                                        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                            <Bot size={14} />
                                        </span>
                                    )}

                                    <p
                                        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-xs leading-5 ${
                                            message.role === "user"
                                                ? "bg-forest text-white"
                                                : "border border-border bg-white text-foreground"
                                        }`}
                                    >
                                        {message.content}
                                    </p>

                                    {message.role === "user" && (
                                        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-forest/10 text-forest">
                                            <UserRound size={14} />
                                        </span>
                                    )}
                                </div>
                            ))
                        )}

                        {isSending && (
                            <div className="flex items-center gap-2">
                                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                    <Bot size={14} />
                                </span>

                                <span className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-white px-3 py-2 text-xs text-muted-foreground">
                                    <LoaderCircle
                                        size={13}
                                        className="animate-spin"
                                    />
                                    Thinking...
                                </span>
                            </div>
                        )}
                    </div>

                    {errorMessage && (
                        <div
                            role="alert"
                            className="flex items-start justify-between gap-2 border-t border-red-100 bg-red-50 px-3 py-2 text-[11px] leading-5 text-red-700"
                        >
                            <span className="flex min-w-0 items-start gap-1.5">
                                <AlertCircle
                                    size={13}
                                    className="mt-0.5 shrink-0"
                                />
                                <span className="break-words">
                                    {errorMessage}
                                </span>
                            </span>

                            <button
                                type="button"
                                onClick={handleRetry}
                                disabled={isSending}
                                className="inline-flex shrink-0 items-center gap-1 font-semibold transition-colors hover:text-red-900 disabled:opacity-50"
                            >
                                <RefreshCw size={12} />
                                Retry
                            </button>
                        </div>
                    )}

                    <form
                        onSubmit={(event) => void handleSend(event)}
                        className="border-t border-border bg-white p-3"
                    >
                        <label
                            htmlFor="ai-assistant-input"
                            className="sr-only"
                        >
                            Message the Eco AI assistant
                        </label>

                        <div className="flex items-end gap-2">
                            <textarea
                                id="ai-assistant-input"
                                ref={inputRef}
                                value={input}
                                onChange={(event) =>
                                    setInput(event.target.value)
                                }
                                onKeyDown={handleInputKeyDown}
                                rows={1}
                                maxLength={2000}
                                disabled={isSending}
                                placeholder="Ask about waste or recycling..."
                                className="max-h-24 min-h-10 flex-1 resize-none rounded-xl border border-border bg-cream/30 px-3 py-2.5 text-xs leading-5 text-foreground outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                            />

                            <button
                                type="submit"
                                disabled={!canSendAiMessage(input, isSending)}
                                aria-label="Send message"
                                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-white transition-colors hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {isSending ? (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Send size={16} />
                                )}
                            </button>
                        </div>

                        <p className="mt-1.5 text-[10px] leading-4 text-muted-foreground">
                            The assistant cannot see your account, requests or
                            payments. Open your dashboard for those.
                        </p>
                    </form>
                </section>
            )}
        </>
    );
}
