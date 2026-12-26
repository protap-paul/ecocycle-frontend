"use client";

import { ChevronRight, LoaderCircle } from "lucide-react";

import type { NotificationItem } from "@/types/notification";

import {
    formatNotificationTime,
    getNotificationTypeStyle,
} from "./notification-utils";

type NotificationItemRowProps = {
    notification: NotificationItem;
    onSelect: (notification: NotificationItem) => void;
    isBusy?: boolean;
    isNavigable?: boolean;
    variant?: "compact" | "full";
};

export default function NotificationItemRow({
    notification,
    onSelect,
    isBusy = false,
    isNavigable = false,
    variant = "compact",
}: NotificationItemRowProps) {
    const { icon: Icon, className } = getNotificationTypeStyle(
        notification.type
    );

    return (
        <button
            type="button"
            onClick={() => onSelect(notification)}
            disabled={isBusy}
            className={`group flex w-full items-start gap-3 rounded-xl px-3 text-left transition-colors disabled:cursor-wait disabled:opacity-70 ${
                variant === "compact" ? "py-2.5" : "py-3.5"
            } ${
                notification.isRead
                    ? "hover:bg-cream/70"
                    : "bg-emerald-50/40 hover:bg-emerald-50/80"
            }`}
        >
            <span
                className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${className}`}
            >
                {isBusy ? (
                    <LoaderCircle size={16} className="animate-spin" />
                ) : (
                    <Icon size={16} />
                )}
            </span>

            <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                    <span
                        className={`block text-sm text-forest ${
                            notification.isRead
                                ? "font-medium"
                                : "font-semibold"
                        }`}
                    >
                        {notification.title}
                    </span>

                    {!notification.isRead && (
                        <span
                            aria-label="Unread"
                            className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-500"
                        />
                    )}
                </span>

                <span
                    className={`mt-0.5 block text-xs leading-5 text-muted-foreground ${
                        variant === "compact"
                            ? "line-clamp-2"
                            : "whitespace-pre-wrap break-words"
                    }`}
                >
                    {notification.message}
                </span>

                <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span>
                        {formatNotificationTime(notification.createdAt)}
                    </span>

                    {notification.requestNumber && (
                        <>
                            <span aria-hidden>·</span>
                            <span className="font-mono">
                                {notification.requestNumber}
                            </span>
                        </>
                    )}
                </span>
            </span>

            {isNavigable && (
                <ChevronRight
                    size={15}
                    className="mt-1 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5"
                />
            )}
        </button>
    );
}
