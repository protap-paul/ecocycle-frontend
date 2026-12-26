"use client";

import Link from "next/link";
import { Leaf } from "lucide-react";

import NotificationBell from "@/components/notifications/NotificationBell";

import type { NotificationViewerRole } from "@/types/notification";

type DashboardRoleHeaderProps = {
    role: Extract<NotificationViewerRole, "customer" | "operator">;
    viewAllHref: string;
};

const ROLE_LABELS: Record<
    DashboardRoleHeaderProps["role"],
    string
> = {
    customer: "Customer Portal",
    operator: "Operator Portal",
};

export default function DashboardRoleHeader({
    role,
    viewAllHref,
}: DashboardRoleHeaderProps) {
    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/70 bg-white/85 px-4 backdrop-blur-xl sm:h-20 sm:px-8">
            <Link
                href="/"
                aria-label="EcoCycle Homepage"
                className="group flex min-w-0 items-center gap-2.5"
            >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-forest to-emerald text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
                    <Leaf size={20} />
                </span>

                <span className="truncate text-lg font-bold tracking-tight text-forest">
                    EcoCycle
                </span>

                <span className="hidden rounded-full bg-mint px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-forest sm:inline">
                    {ROLE_LABELS[role]}
                </span>
            </Link>

            <NotificationBell
                role={role}
                viewAllHref={viewAllHref}
            />
        </header>
    );
}
