import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
    toProfileUpdatePayload,
    validateProfileDraft,
} from "../src/components/dashboard/customer/profile/profile-utils.ts";

describe("customer profile form helpers", () => {
    it("accepts valid name and phone", () => {
        assert.deepEqual(
            validateProfileDraft({
                name: "Test Customer",
                phoneNumber: "01700000000",
            }),
            {}
        );
    });

    it("rejects short or oversized values", () => {
        assert.ok(
            validateProfileDraft({ name: "A", phoneNumber: "123" }).name
        );
        assert.ok(
            validateProfileDraft({
                name: "x".repeat(101),
                phoneNumber: "123",
            }).name
        );
        assert.ok(
            validateProfileDraft({
                name: "Test",
                phoneNumber: "123",
            }).phoneNumber
        );
        assert.ok(
            validateProfileDraft({
                name: "Test",
                phoneNumber: "1".repeat(21),
            }).phoneNumber
        );
    });

    it("sends only editable trimmed fields", () => {
        const payload = toProfileUpdatePayload({
            name: "  Test Customer  ",
            phoneNumber: " 01700000000 ",
        });

        assert.deepEqual(payload, {
            name: "Test Customer",
            phoneNumber: "01700000000",
        });
        assert.deepEqual(Object.keys(payload).sort(), [
            "name",
            "phoneNumber",
        ]);
    });
});
