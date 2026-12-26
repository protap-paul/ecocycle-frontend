import type {
    CollectionRequestStatus,
    PaymentStatus,
} from "@/types/collection-request";
import type { PaymentAttemptStatus } from "@/types/payment";

export const formatPaymentStatusLabel = (
    status: PaymentAttemptStatus
): string => {
    switch (status) {
        case "PENDING":
            return "Pending";
        case "VERIFIED":
            return "Verified · Processing";
        case "SUCCESS":
            return "Paid";
        case "FAILED":
            return "Failed";
        case "CANCELLED":
            return "Cancelled";
        case "EXPIRED":
            return "Expired";
        case "SUPERSEDED":
            return "Superseded";
        default:
            return status;
    }
};

export const getPaymentAttemptBadgeClass = (
    status: PaymentAttemptStatus
): string => {
    switch (status) {
        case "PENDING":
            return "bg-amber-50 text-amber-700";
        case "VERIFIED":
            return "bg-sky-50 text-sky-700";
        case "SUCCESS":
            return "bg-emerald-50 text-emerald-700";
        case "FAILED":
            return "bg-red-50 text-red-700";
        case "CANCELLED":
            return "bg-slate-100 text-slate-600";
        case "EXPIRED":
            return "bg-orange-50 text-orange-700";
        case "SUPERSEDED":
            return "bg-violet-50 text-violet-700";
        default:
            return "bg-slate-100 text-slate-600";
    }
};

// Mirrors the backend eligibility rules for display only; the backend always
// re-checks ownership, status and fee.
export const canInitiatePayment = (request: {
    status: CollectionRequestStatus;
    paymentStatus: PaymentStatus;
    finalFee: number | null;
}): boolean =>
    request.status === "AWAITING_PAYMENT" &&
    request.paymentStatus !== "PAID" &&
    request.finalFee !== null &&
    request.finalFee > 0 &&
    (request.paymentStatus === "UNPAID" ||
        request.paymentStatus === "FAILED");

export const isLatestPaymentActive = (
    payment: { status: PaymentAttemptStatus; expiresAt: string } | null
): boolean => {
    if (!payment) {
        return false;
    }

    if (payment.status === "VERIFIED") {
        return true;
    }

    if (payment.status === "PENDING") {
        return new Date(payment.expiresAt).getTime() > Date.now();
    }

    return false;
};

// On the details page the latest attempt is known, so an expired PENDING
// session may be retried even though the request payment status is PENDING.
export const canRetryPayment = (
    request: {
        status: CollectionRequestStatus;
        paymentStatus: PaymentStatus;
        finalFee: number | null;
    },
    latestPayment: {
        status: PaymentAttemptStatus;
        expiresAt: string;
    } | null
): boolean =>
    request.status === "AWAITING_PAYMENT" &&
    request.paymentStatus !== "PAID" &&
    request.finalFee !== null &&
    request.finalFee > 0 &&
    !isLatestPaymentActive(latestPayment);
