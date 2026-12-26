import type { AiChatApiMessage, AiChatRole } from "@/types/ai";

// The UI sends a smaller window than the backend accepts, keeping requests
// small and fast while retaining recent context.
export const MAX_UI_AI_MESSAGES = 12;
export const MAX_UI_AI_MESSAGE_LENGTH = 2000;

export const buildAiChatPayload = (
    messages: Array<{ role: AiChatRole; content: string }>
): AiChatApiMessage[] =>
    messages
        .filter((message) => message.content.trim().length > 0)
        .slice(-MAX_UI_AI_MESSAGES)
        .map((message) => ({
            role: message.role,
            content: message.content
                .trim()
                .slice(0, MAX_UI_AI_MESSAGE_LENGTH),
        }));

export const canSendAiMessage = (
    input: string,
    isSending: boolean
): boolean => {
    const trimmed = input.trim();

    return (
        !isSending &&
        trimmed.length > 0 &&
        trimmed.length <= MAX_UI_AI_MESSAGE_LENGTH
    );
};

export const getAiAssistantErrorMessage = (error: unknown): string => {
    if (error instanceof Error && error.message.trim()) {
        return error.message;
    }

    return "The assistant is unavailable right now. Please try again.";
};
