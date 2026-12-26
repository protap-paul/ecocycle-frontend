import type {
    CollectionRequestStatus,
    PaymentStatus,
} from "@/types/collection-request";

export const REQUEST_STATUS_COLORS: Record<
    CollectionRequestStatus,
    string
> = {
    REQUESTED: "#E8A83E",
    APPROVED: "#3B82F6",
    REJECTED: "#E05252",
    SCHEDULED: "#8B5CF6",
    COLLECTED: "#0D9488",
    AWAITING_PAYMENT: "#F97316",
    PAID: "#16A36A",
    COMPLETED: "#15803D",
    CANCELLED: "#94A3B8",
};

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

export const formatStatusLabel = (status: string): string =>
    status
        .toLowerCase()
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");

export const formatCurrency = (value: number): string =>
    `৳${value.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })}`;

export const formatWeight = (value: number): string =>
    `${value.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })} kg`;

export const formatDate = (value: string): string => {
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

export const formatDateTime = (value: string): string => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
    });
};
