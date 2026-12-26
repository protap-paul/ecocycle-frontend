"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    AlertCircle,
    Bell,
    CheckCheck,
    Inbox,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";

import {
    getNotifications,
    getUnreadNotificationCount,
    markAllNotificationsRead,
    markNotificationRead,
} from "@/lib/api/notifications";

import type {
    NotificationItem,
    NotificationViewerRole,
} from "@/types/notification";

import NotificationItemRow from "./NotificationItemRow";
import { getNotificationTargetHref } from "./notification-utils";

type NotificationBellProps = {
    role: NotificationViewerRole;
    viewAllHref: string;
    pollIntervalMs?: number;
};

const DEFAULT_POLL_INTERVAL_MS = 30_000;
const RECENT_LIMIT = 6;

const toErrorMessage = (error: unknown): string =>
    error instanceof Error
        ? error.message
        : "Unable to load notifications.";

export default function NotificationBell({
    role,
    viewAllHref,
    pollIntervalMs = DEFAULT_POLL_INTERVAL_MS,
}: NotificationBellProps) {
    const router = useRouter();

    const [isOpen, setIsOpen] = useState(false);
    const [recent, setRecent] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [isMarkingAll, setIsMarkingAll] = useState(false);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const isFetchingRef = useRef(false);

    const loadNotifications = useCallback(async (silent = false) => {
        // Prevent overlapping polling requests
        if (isFetchingRef.current) {
            return;
        }

        isFetchingRef.current = true;

        if (!silent) {
            setIsLoading(true);
        }

        try {
            const [listResponse, countResponse] = await Promise.all([
                getNotifications({
                    page: 1,
                    limit: RECENT_LIMIT,
                    status: "all",
                }),
                getUnreadNotificationCount(),
            ]);

            setRecent(listResponse.data);
            setUnreadCount(countResponse.data.unreadCount);
            setErrorMessage("");
        } catch (error) {
            setErrorMessage(toErrorMessage(error));
        } finally {
            isFetchingRef.current = false;

            if (!silent) {
                setIsLoading(false);
            }
        }
    }, []);

    // Poll while mounted; cleanup on unmount
    useEffect(() => {
        // Deferred one tick so the effect itself does not synchronously
        // trigger a state update.
        const initialLoad = window.setTimeout(() => {
            void loadNotifications();
        }, 0);

        const interval = window.setInterval(() => {
            void loadNotifications(true);
        }, pollIntervalMs);

        return () => {
            window.clearTimeout(initialLoad);
            window.clearInterval(interval);
        };
    }, [loadNotifications, pollIntervalMs, reloadKey]);

    // Close the dropdown on outside click or Escape
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        const handlePointerDown = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("mousedown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const handleToggle = () => {
        const nextOpen = !isOpen;

        setIsOpen(nextOpen);

        if (nextOpen) {
            void loadNotifications(true);
        }
    };

    const handleMarkAll = async () => {
        if (unreadCount === 0 || isMarkingAll) {
            return;
        }

        setIsMarkingAll(true);

        try {
            await markAllNotificationsRead();

            setRecent((current) =>
                current.map((notification) => ({
                    ...notification,
                    isRead: true,
                    readAt:
                        notification.readAt ?? new Date().toISOString(),
                }))
            );
            setUnreadCount(0);
            setErrorMessage("");
        } catch (error) {
            setErrorMessage(toErrorMessage(error));
        } finally {
            setIsMarkingAll(false);
        }
    };

    const handleSelect = async (notification: NotificationItem) => {
        setBusyId(notification.id);

        try {
            if (!notification.isRead) {
                await markNotificationRead(notification.id);

                setRecent((current) =>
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
                setUnreadCount((current) => Math.max(0, current - 1));
            }

            const href = getNotificationTargetHref(role, notification);

            if (href) {
                setIsOpen(false);
                router.push(href);
            }
        } catch (error) {
            setErrorMessage(toErrorMessage(error));
        } finally {
            setBusyId(null);
        }
    };

    const badgeLabel =
        unreadCount > 99 ? "99+" : String(unreadCount);

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={handleToggle}
                aria-label={
                    unreadCount > 0
                        ? `Notifications, ${unreadCount} unread`
                        : "Notifications"
                }
                aria-expanded={isOpen}
                aria-controls="notification-dropdown"
                className="group relative flex size-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald/30 hover:bg-mint/50 hover:text-forest"
            >
                <Bell
                    size={19}
                    className="transition-transform duration-300 group-hover:rotate-12"
                />

                {unreadCount > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                        {badgeLabel}
                    </span>
                )}
            </button>

            {isOpen && (
                <div
                    id="notification-dropdown"
                    role="region"
                    aria-label="Recent notifications"
                    className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-white shadow-2xl"
                >
                    <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                        <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-forest">
                                Notifications
                            </p>

                            {unreadCount > 0 && (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                    {unreadCount} unread
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => void handleMarkAll()}
                            disabled={unreadCount === 0 || isMarkingAll}
                            className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {isMarkingAll ? (
                                <LoaderCircle
                                    size={12}
                                    className="animate-spin"
                                />
                            ) : (
                                <CheckCheck size={13} />
                            )}
                            Mark all read
                        </button>
                    </div>

                    <div className="max-h-[min(60vh,22rem)] overflow-y-auto overscroll-contain p-1.5">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                                <LoaderCircle
                                    size={22}
                                    className="animate-spin text-emerald-600"
                                />
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Loading notifications...
                                </p>
                            </div>
                        ) : errorMessage ? (
                            <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                                <AlertCircle
                                    size={22}
                                    className="text-red-500"
                                />
                                <p className="mt-2 text-xs leading-5 text-red-600">
                                    {errorMessage}
                                </p>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setReloadKey((key) => key + 1)
                                    }
                                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-semibold text-forest transition-colors hover:bg-mint"
                                >
                                    <RefreshCw size={12} />
                                    Try again
                                </button>
                            </div>
                        ) : recent.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                                <Inbox
                                    size={24}
                                    className="text-muted-foreground"
                                />
                                <p className="mt-2 text-xs font-medium text-muted-foreground">
                                    You&apos;re all caught up.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-0.5">
                                {recent.map((notification) => (
                                    <NotificationItemRow
                                        key={notification.id}
                                        notification={notification}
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

                    <div className="border-t border-border bg-cream/30 px-3 py-2">
                        <Link
                            href={viewAllHref}
                            onClick={() => setIsOpen(false)}
                            className="flex h-9 items-center justify-center rounded-lg text-xs font-semibold text-forest transition-colors hover:bg-white"
                        >
                            View all notifications
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
