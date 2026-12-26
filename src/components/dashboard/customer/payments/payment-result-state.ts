// Pure derivation for the payment result page. It intentionally has no
// access to redirect/query parameters: only backend-returned request and
// payment states decide the result.

export type PaymentResultKind =
    | "success"
    | "processing"
    | "failed"
    | "cancelled"
    | "expired"
    | "duplicate"
    | "no-payment"
    | "needs-review";

export interface PaymentResultInput {
    requestStatus: string;
    requestPaymentStatus: string;
    latestPaymentStatus: string | null;
}

export const derivePaymentResultState = (
    input: PaymentResultInput
): PaymentResultKind => {
    const { requestStatus, requestPaymentStatus, latestPaymentStatus } =
        input;

    // Success requires both backend facts: a successful payment and a paid
    // request. Either one alone is only a review/processing state.
    if (requestPaymentStatus === "PAID") {
        return latestPaymentStatus === "SUCCESS"
            ? "success"
            : "needs-review";
    }

    if (requestStatus === "PAID" || requestStatus === "COMPLETED") {
        return latestPaymentStatus === "SUCCESS"
            ? "success"
            : "needs-review";
    }

    switch (latestPaymentStatus) {
        case "SUCCESS":
            // Payment succeeded but the request was not marked paid.
            return "needs-review";
        case "VERIFIED":
        case "PENDING":
            return "processing";
        case "FAILED":
            return "failed";
        case "CANCELLED":
            return "cancelled";
        case "EXPIRED":
            return "expired";
        case "SUPERSEDED":
            return "duplicate";
        case null:
            return "no-payment";
        default:
            return "processing";
    }
};
