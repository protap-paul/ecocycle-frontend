import type {
    CollectionRequestStatus,
    PaymentStatus,
} from "@/types/collection-request";

export const formatRequestDate = (value: string): string => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleDateString("en-BD", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

export const formatRequestDateTime = (value: string): string => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
    });
};

export const shortenId = (
    value: string | null,
    visibleCharacters = 8
): string => {
    if (!value) {
        return "—";
    }

    return value.length <= visibleCharacters
        ? value
        : `…${value.slice(-visibleCharacters)}`;
};

export const formatCurrency = (value: number): string =>
    `৳${value.toLocaleString("en-BD", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })}`;

export const formatStatusLabel = (status: string): string =>
    status
        .toLowerCase()
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");

export const getRequestStatusBadgeClass = (
    status: CollectionRequestStatus
): string => {
    const styles: Record<CollectionRequestStatus, string> = {
        REQUESTED: "bg-amber-50 text-amber-700",
        APPROVED: "bg-sky-50 text-sky-700",
        REJECTED: "bg-red-50 text-red-700",
        SCHEDULED: "bg-violet-50 text-violet-700",
        COLLECTED: "bg-teal-50 text-teal-700",
        AWAITING_PAYMENT: "bg-orange-50 text-orange-700",
        PAID: "bg-emerald-50 text-emerald-700",
        COMPLETED: "bg-green-50 text-green-700",
        CANCELLED: "bg-slate-100 text-slate-600",
    };

    return styles[status];
};

export const getRequestStatusDotClass = (
    status: CollectionRequestStatus
): string => {
    const styles: Record<CollectionRequestStatus, string> = {
        REQUESTED: "bg-amber-500",
        APPROVED: "bg-sky-500",
        REJECTED: "bg-red-500",
        SCHEDULED: "bg-violet-500",
        COLLECTED: "bg-teal-500",
        AWAITING_PAYMENT: "bg-orange-500",
        PAID: "bg-emerald-500",
        COMPLETED: "bg-green-500",
        CANCELLED: "bg-slate-400",
    };

    return styles[status];
};

export const getPaymentStatusBadgeClass = (
    status: PaymentStatus
): string => {
    const styles: Record<PaymentStatus, string> = {
        UNPAID: "bg-amber-50 text-amber-700",
        PENDING: "bg-sky-50 text-sky-700",
        PAID: "bg-emerald-50 text-emerald-700",
        FAILED: "bg-red-50 text-red-700",
    };

    return styles[status];
};
