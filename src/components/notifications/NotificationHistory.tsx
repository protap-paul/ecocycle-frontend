"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    AlertCircle,
    Bell,
    CheckCheck,
    ChevronLeft,
    ChevronRight,
    Inbox,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";

import {
    getNotifications,
    markAllNotificationsRead,
    markNotificationRead,
} from "@/lib/api/notifications";

import type {
    NotificationFilter,
    NotificationItem,
    NotificationPagination,
    NotificationViewerRole,
} from "@/types/notification";

import NotificationItemRow from "./NotificationItemRow";
import { getNotificationTargetHref } from "./notification-utils";

type NotificationHistoryProps = {
    role: NotificationViewerRole;
    title: string;
    description: string;
};

const PAGE_LIMIT = 10;

const FILTERS: Array<{ value: NotificationFilter; label: string }> = [
    { value: "all", label: "All" },
    { value: "unread", label: "Unread" },
    { value: "read", label: "Read" },
];

export default function NotificationHistory({
    role,
    title,
    description,
}: NotificationHistoryProps) {
    const router = useRouter();

    const [filter, setFilter] = useState<NotificationFilter>("all");
    const [page, setPage] = useState(1);

    const [notifications, setNotifications] = useState<
        NotificationItem[]
    >([]);
    const [pagination, setPagination] =
        useState<NotificationPagination | null>(null);
    const [unreadCount, setUnreadCount] = useState(0);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [isMarkingAll, setIsMarkingAll] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadNotifications = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getNotifications(
                    {
                        page,
                        limit: PAGE_LIMIT,
                        status: filter,
                    },
                    controller.signal
                );

                if (!isCancelled) {
                    setNotifications(response.data);
                    setPagination(response.pagination);
                    setUnreadCount(response.unreadCount);
                }
            } catch (error) {
                if (isCancelled) {
                    return;
                }

                if (
                    error instanceof DOMException &&
                    error.name === "AbortError"
                ) {
                    return;
                }

                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : "Unable to load notifications."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadNotifications();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [filter, page, reloadKey]);

    const handleFilterChange = (value: NotificationFilter) => {
        setFilter(value);
        setPage(1);
    };

    const handleMarkAll = async () => {
        if (unreadCount === 0 || isMarkingAll) {
            return;
        }

        setIsMarkingAll(true);

        try {
            await markAllNotificationsRead();
            setPage(1);
            setReloadKey((key) => key + 1);
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to mark notifications as read."
            );
        } finally {
            setIsMarkingAll(false);
        }
    };

    const handleSelect = async (notification: NotificationItem) => {
        setBusyId(notification.id);

        try {
            if (!notification.isRead) {
                await markNotificationRead(notification.id);

                if (filter === "unread") {
                    setReloadKey((key) => key + 1);
                } else {
                    setNotifications((current) =>
                        current.map((item) =>
                            item.id === notification.id
                                ? {
                                      ...item,
                                      isRead: true,
                                      readAt: new Date().toISOString(),
                                  }
                                : item
                        )
                    );
                    setUnreadCount((current) =>
                        Math.max(0, current - 1)
                    );
                }
            }

            const href = getNotificationTargetHref(role, notification);

            if (href) {
                router.push(href);
            }
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to open this notification."
            );
        } finally {
            setBusyId(null);
        }
    };

    const start = pagination
        ? (pagination.page - 1) * pagination.limit + 1
        : 0;

    const end = pagination
        ? Math.min(
              pagination.page * pagination.limit,
              pagination.total
          )
        : 0;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <Bell size={13} />
                        Notification Center
                    </div>

                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-forest sm:text-3xl">
                        {title}
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                        {description}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void handleMarkAll()}
                    disabled={unreadCount === 0 || isMarkingAll}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {isMarkingAll ? (
                        <LoaderCircle size={14} className="animate-spin" />
                    ) : (
                        <CheckCheck size={14} />
                    )}
                    Mark all as read
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {FILTERS.map((item) => {
                    const isActive = filter === item.value;

                    return (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => handleFilterChange(item.value)}
                            aria-pressed={isActive}
                            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                                isActive
                                    ? "bg-forest text-white shadow-sm"
                                    : "border border-border bg-white text-muted-foreground hover:bg-mint hover:text-forest"
                            }`}
                        >
                            {item.label}

                            {item.value === "unread" &&
                                unreadCount > 0 && (
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                                            isActive
                                                ? "bg-white/20 text-white"
                                                : "bg-emerald-50 text-emerald-700"
                                        }`}
                                    >
                                        {unreadCount > 99
                                            ? "99+"
                                            : unreadCount}
                                    </span>
                                )}
                        </button>
                    );
                })}
            </div>

            <div className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
                <div className="min-h-52 p-2 sm:p-3">
                    {isLoading ? (
                        <div className="flex min-h-52 flex-col items-center justify-center text-center">
                            <LoaderCircle
                                size={28}
                                className="animate-spin text-emerald-600"
                            />
                            <p className="mt-3 text-sm text-muted-foreground">
                                Loading notifications...
                            </p>
                        </div>
                    ) : errorMessage ? (
                        <div
                            role="alert"
                            className="flex min-h-52 flex-col items-center justify-center px-4 text-center"
                        >
                            <AlertCircle
                                size={28}
                                className="text-red-500"
                            />
                            <p className="mt-3 max-w-md text-sm leading-6 text-red-700">
                                {errorMessage}
                            </p>
                            <button
                                type="button"
                                onClick={() =>
                                    setReloadKey((key) => key + 1)
                                }
                                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                            >
                                <RefreshCw size={14} />
                                Try again
                            </button>
                        </div>
                    ) : notifications.length === 0 ? (
                        <div className="flex min-h-52 flex-col items-center justify-center px-4 text-center">
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-cream text-muted-foreground">
                                <Inbox size={22} />
                            </div>
                            <p className="mt-3 text-sm font-semibold text-forest">
                                {filter === "unread"
                                    ? "No unread notifications"
                                    : filter === "read"
                                      ? "No read notifications yet"
                                      : "No notifications yet"}
                            </p>
                            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                                Notifications about your requests,
                                assignments and platform activity will
                                appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {notifications.map((notification) => (
                                <NotificationItemRow
                                    key={notification.id}
                                    notification={notification}
                                    variant="full"
                                    isBusy={busyId === notification.id}
                                    isNavigable={Boolean(
                                        getNotificationTargetHref(
                                            role,
                                            notification
                                        )
                                    )}
                                    onSelect={(item) =>
                                        void handleSelect(item)
                                    }
                                />
                            ))}
                        </div>
                    )}
                </div>

                {pagination && pagination.total > 0 && (
                    <div className="flex flex-col gap-3 border-t border-border bg-cream/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <p className="text-xs text-muted-foreground">
                            Showing{" "}
                            <span className="font-semibold text-forest">
                                {start}–{end}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-forest">
                                {pagination.total.toLocaleString("en-BD")}
                            </span>{" "}
                            notifications
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPage((current) => current - 1)}
                                disabled={!pagination.hasPreviousPage}
                                aria-label="Previous notification page"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={15} />
                                Previous
                            </button>

                            <span className="min-w-24 text-center text-xs font-medium text-muted-foreground">
                                Page {pagination.page} of{" "}
                                {pagination.totalPages}
                            </span>

                            <button
                                type="button"
                                onClick={() => setPage((current) => current + 1)}
                                disabled={!pagination.hasNextPage}
                                aria-label="Next notification page"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
