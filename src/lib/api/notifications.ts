import { getAuthToken } from "@/lib/api/auth-token";

import type {
    MarkAllReadResponse,
    NotificationItem,
    NotificationListParams,
    NotificationListResponse,
    UnreadCountResponse,
} from "@/types/notification";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const NOTIFICATIONS_URL = `${API_URL}/api/notifications`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class NotificationApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "NotificationApiError";
    }
}

// Shared authenticated request handler for the notification inbox
const notificationRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(`${NOTIFICATIONS_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        cache: "no-store",
        headers: {
            Authorization: `Bearer ${token}`,
            ...options.headers,
        },
    });

    const result = await response.json();

    if (!response.ok) {
        const errorResult = result as Partial<ApiErrorResponse>;

        throw new NotificationApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

export const getNotifications = async (
    params: NotificationListParams = {},
    signal?: AbortSignal
): Promise<NotificationListResponse> => {
    const searchParams = new URLSearchParams();

    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));
    if (params.status) searchParams.set("status", params.status);
    if (params.unreadOnly !== undefined) {
        searchParams.set("unreadOnly", String(params.unreadOnly));
    }

    const query = searchParams.toString();

    return notificationRequest<NotificationListResponse>(
        query ? `?${query}` : "",
        { signal: signal ?? null }
    );
};

export const getUnreadNotificationCount =
    async (): Promise<UnreadCountResponse> => {
        return notificationRequest<UnreadCountResponse>("/unread-count");
    };

export const markNotificationRead = async (
    id: string
): Promise<{
    success: boolean;
    message: string;
    data: NotificationItem;
}> => {
    return notificationRequest(`/${encodeURIComponent(id)}/read`, {
        method: "PATCH",
    });
};

export const markAllNotificationsRead =
    async (): Promise<MarkAllReadResponse> => {
        return notificationRequest<MarkAllReadResponse>("/read-all", {
            method: "PATCH",
        });
    };
