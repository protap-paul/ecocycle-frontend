export type NotificationViewerRole =
    | "admin"
    | "operator"
    | "customer";

export type NotificationFilter = "all" | "unread" | "read";

export interface NotificationItem {
    id: string;
    type: string;
    title: string;
    message: string;
    requestId: string | null;
    requestNumber: string | null;
    isRead: boolean;
    readAt: string | null;
    createdAt: string;
}

export interface NotificationPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface NotificationListResponse {
    success: boolean;
    message: string;
    data: NotificationItem[];
    total: number;
    unreadCount: number;
    pagination: NotificationPagination;
}

export interface UnreadCountResponse {
    success: boolean;
    message: string;
    data: {
        unreadCount: number;
    };
}

export interface MarkAllReadResponse {
    success: boolean;
    message: string;
    data: {
        updatedCount: number;
    };
}

export interface NotificationListParams {
    page?: number;
    limit?: number;
    status?: NotificationFilter;
    unreadOnly?: boolean;
}
