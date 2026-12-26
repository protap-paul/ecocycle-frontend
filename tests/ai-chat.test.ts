import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
    MAX_UI_AI_MESSAGES,
    MAX_UI_AI_MESSAGE_LENGTH,
    buildAiChatPayload,
    canSendAiMessage,
    getAiAssistantErrorMessage,
} from "../src/components/ai/ai-chat-utils.ts";

describe("AI chat helpers", () => {
    it("sends only role and trimmed content", () => {
        const payload = buildAiChatPayload([
            { role: "user", content: "  Hello  " },
            { role: "assistant", content: "Hi there" },
            { role: "user", content: "   " },
            { role: "user", content: "Recycle glass?" },
        ]);

        assert.deepEqual(payload, [
            { role: "user", content: "Hello" },
            { role: "assistant", content: "Hi there" },
            { role: "user", content: "Recycle glass?" },
        ]);
    });

    it("caps history to the newest messages", () => {
        const history = Array.from(
            { length: MAX_UI_AI_MESSAGES + 3 },
            (_, index) => ({
                role: index % 2 === 0 ? ("user" as const) : ("assistant" as const),
                content: `message-${index}`,
            })
        );

        const payload = buildAiChatPayload(history);

        assert.equal(payload.length, MAX_UI_AI_MESSAGES);
        assert.equal(payload[0]?.content, "message-3");
        assert.equal(
            payload.at(-1)?.content,
            `message-${MAX_UI_AI_MESSAGES + 2}`
        );
    });

    it("caps a single message length", () => {
        const payload = buildAiChatPayload([
            { role: "user", content: "x".repeat(2500) },
        ]);

        assert.equal(
            payload[0]?.content.length,
            MAX_UI_AI_MESSAGE_LENGTH
        );
    });

    it("blocks empty, oversized and in-flight submissions", () => {
        assert.equal(canSendAiMessage("", false), false);
        assert.equal(canSendAiMessage("   ", false), false);
        assert.equal(
            canSendAiMessage("x".repeat(2001), false),
            false
        );
        assert.equal(canSendAiMessage("Hello", true), false);
        assert.equal(canSendAiMessage("Hello", false), true);
    });

    it("returns a safe error message", () => {
        assert.equal(
            getAiAssistantErrorMessage(new Error("The assistant is busy.")),
            "The assistant is busy."
        );
        assert.equal(
            getAiAssistantErrorMessage("unknown"),
            "The assistant is unavailable right now. Please try again."
        );
    });
});
