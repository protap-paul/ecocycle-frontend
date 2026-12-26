import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { derivePaymentResultState } from "../src/components/dashboard/customer/payments/payment-result-state.ts";
import {
    canInitiatePayment,
    canRetryPayment,
    isLatestPaymentActive,
} from "../src/components/dashboard/customer/payments/payment-utils.ts";

describe("derivePaymentResultState", () => {
    it("reports success only when payment and request agree", () => {
        assert.equal(
            derivePaymentResultState({
                requestStatus: "PAID",
                requestPaymentStatus: "PAID",
                latestPaymentStatus: "SUCCESS",
            }),
            "success"
        );
    });

    it("cannot be fooled by redirect-style hints", () => {
        // Extra properties simulate untrusted query parameters; the pure
        // derivation never reads them.
        const result = derivePaymentResultState({
            requestStatus: "AWAITING_PAYMENT",
            requestPaymentStatus: "PENDING",
            latestPaymentStatus: "PENDING",
            ...({ payment: "paid", status: "SUCCESS" } as object),
        });

        assert.equal(result, "processing");
    });

    it("reports processing for verified and pending attempts", () => {
        for (const latestPaymentStatus of ["VERIFIED", "PENDING"]) {
            assert.equal(
                derivePaymentResultState({
                    requestStatus: "AWAITING_PAYMENT",
                    requestPaymentStatus: "PENDING",
                    latestPaymentStatus,
                }),
                "processing"
            );
        }
    });

    it("reports non-success terminal attempts", () => {
        const cases: Array<[string, string]> = [
            ["FAILED", "failed"],
            ["CANCELLED", "cancelled"],
            ["EXPIRED", "expired"],
            ["SUPERSEDED", "duplicate"],
        ];

        for (const [latestPaymentStatus, expected] of cases) {
            assert.equal(
                derivePaymentResultState({
                    requestStatus: "AWAITING_PAYMENT",
                    requestPaymentStatus: "FAILED",
                    latestPaymentStatus,
                }),
                expected
            );
        }
    });

    it("reports no payment when there is no attempt", () => {
        assert.equal(
            derivePaymentResultState({
                requestStatus: "AWAITING_PAYMENT",
                requestPaymentStatus: "UNPAID",
                latestPaymentStatus: null,
            }),
            "no-payment"
        );
    });

    it("reports needs-review for inconsistent backend states", () => {
        // Request paid but no successful payment record.
        assert.equal(
            derivePaymentResultState({
                requestStatus: "PAID",
                requestPaymentStatus: "PAID",
                latestPaymentStatus: "VERIFIED",
            }),
            "needs-review"
        );

        // Payment succeeded but the request was not marked paid.
        assert.equal(
            derivePaymentResultState({
                requestStatus: "AWAITING_PAYMENT",
                requestPaymentStatus: "PENDING",
                latestPaymentStatus: "SUCCESS",
            }),
            "needs-review"
        );
    });
});

describe("payment eligibility", () => {
    const baseRequest = {
        status: "AWAITING_PAYMENT" as const,
        paymentStatus: "UNPAID" as const,
        finalFee: 100,
    };

    it("allows payment only for awaiting, unpaid, positive-fee requests", () => {
        assert.equal(canInitiatePayment(baseRequest), true);

        assert.equal(
            canInitiatePayment({ ...baseRequest, status: "SCHEDULED" }),
            false
        );
        assert.equal(
            canInitiatePayment({
                ...baseRequest,
                paymentStatus: "PAID",
            }),
            false
        );
        assert.equal(
            canInitiatePayment({ ...baseRequest, finalFee: null }),
            false
        );
        assert.equal(
            canInitiatePayment({ ...baseRequest, finalFee: 0 }),
            false
        );
        assert.equal(
            canInitiatePayment({
                ...baseRequest,
                paymentStatus: "PENDING",
            }),
            false
        );
        assert.equal(
            canInitiatePayment({
                ...baseRequest,
                paymentStatus: "FAILED",
            }),
            true
        );
    });

    it("allows retry only when the latest attempt is not active", () => {
        const expired = {
            status: "PENDING" as const,
            expiresAt: new Date(Date.now() - 60_000).toISOString(),
        };

        const active = {
            status: "PENDING" as const,
            expiresAt: new Date(Date.now() + 60_000).toISOString(),
        };

        assert.equal(isLatestPaymentActive(expired), false);
        assert.equal(isLatestPaymentActive(active), true);
        assert.equal(
            isLatestPaymentActive({
                status: "VERIFIED",
                expiresAt: expired.expiresAt,
            }),
            true
        );

        assert.equal(
            canRetryPayment(
                { ...baseRequest, paymentStatus: "PENDING" },
                expired
            ),
            true
        );
        assert.equal(
            canRetryPayment(
                { ...baseRequest, paymentStatus: "PENDING" },
                active
            ),
            false
        );
        assert.equal(
            canRetryPayment(
                { ...baseRequest, paymentStatus: "PAID" },
                null
            ),
            false
        );
    });
});
