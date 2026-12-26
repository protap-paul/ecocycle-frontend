export type AiChatRole = "user" | "assistant";

export interface AiChatMessage {
    id: string;
    role: AiChatRole;
    content: string;
}

export interface AiChatApiMessage {
    role: AiChatRole;
    content: string;
}

export interface AiChatResponse {
    success: boolean;
    message: string;
    data: {
        reply: string;
    };
}
