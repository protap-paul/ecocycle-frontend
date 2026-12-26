import type {
    AiChatApiMessage,
    AiChatResponse,
} from "@/types/ai";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const AI_CHAT_URL = `${API_URL}/api/ai/chat`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class AiAssistantApiError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "AiAssistantApiError";
    }
}

// The assistant is public and informational: no JWT is sent and the backend
// has no access to private EcoCycle records.
export const sendAiAssistantMessage = async (
    messages: AiChatApiMessage[],
    signal?: AbortSignal
): Promise<AiChatResponse> => {
    const response = await fetch(AI_CHAT_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages }),
        cache: "no-store",
        signal: signal ?? null,
    });

    const result = await response.json();

    if (!response.ok) {
        const errorResult = result as Partial<ApiErrorResponse>;

        throw new AiAssistantApiError(
            errorResult.message || "Something went wrong.",
            response.status
        );
    }

    return result as AiChatResponse;
};
