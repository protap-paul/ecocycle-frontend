import {
    Bell,
    CalendarClock,
    CheckCircle2,
    PackageCheck,
    Recycle,
    RefreshCw,
    Truck,
    UserMinus,
    Wallet,
    XCircle,
    type LucideIcon,
} from "lucide-react";

import type {
    NotificationItem,
    NotificationViewerRole,
} from "@/types/notification";

export const formatNotificationTime = (value: string): string => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    const elapsedMs = Date.now() - date.getTime();

    if (elapsedMs < 60_000) {
        return "Just now";
    }

    const minutes = Math.floor(elapsedMs / 60_000);

    if (minutes < 60) {
        return `${minutes}m ago`;
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
        return `${hours}h ago`;
    }

    const days = Math.floor(hours / 24);

    if (days < 7) {
        return `${days}d ago`;
    }

    return date.toLocaleDateString("en-BD", {
        month: "short",
        day: "numeric",
        year:
            date.getFullYear() === new Date().getFullYear()
                ? undefined
                : "numeric",
    });
};

export const getNotificationTypeStyle = (
    type: string
): { icon: LucideIcon; className: string } => {
    switch (type) {
        case "REQUEST_APPROVED":
            return {
                icon: CheckCircle2,
                className: "bg-emerald-50 text-emerald-700",
            };
        case "REQUEST_REJECTED":
            return {
                icon: XCircle,
                className: "bg-red-50 text-red-600",
            };
        case "REQUEST_ASSIGNED":
            return {
                icon: Truck,
                className: "bg-blue-50 text-blue-600",
            };
        case "REQUEST_REASSIGNED":
            return {
                icon: RefreshCw,
                className: "bg-violet-50 text-violet-600",
            };
        case "REQUEST_UNASSIGNED":
            return {
                icon: UserMinus,
                className: "bg-amber-50 text-amber-600",
            };
        case "REQUEST_SCHEDULED":
            return {
                icon: CalendarClock,
                className: "bg-violet-50 text-violet-600",
            };
        case "REQUEST_COLLECTED":
            return {
                icon: PackageCheck,
                className: "bg-emerald-50 text-emerald-700",
            };
        case "PAYMENT_SUCCESS":
            return {
                icon: Wallet,
                className: "bg-emerald-50 text-emerald-700",
            };
        case "RECYCLING_COMPLETED":
            return {
                icon: Recycle,
                className: "bg-emerald-50 text-emerald-700",
            };
        default:
            return {
                icon: Bell,
                className: "bg-slate-100 text-slate-600",
            };
    }
};

// Request-scoped notifications open the details page for the viewer's role.
// Notifications without a requestId stay non-navigable.
export const getNotificationTargetHref = (
    role: NotificationViewerRole,
    notification: NotificationItem
): string | null => {
    if (!notification.requestId) {
        return null;
    }

    const requestId = encodeURIComponent(notification.requestId);

    switch (role) {
        case "admin":
            return `/admin/requests?view=${requestId}`;
        case "operator":
            return `/operator/requests/${requestId}`;
        case "customer":
            return `/dashboard/requests/${requestId}`;
        default:
            return null;
    }
};
