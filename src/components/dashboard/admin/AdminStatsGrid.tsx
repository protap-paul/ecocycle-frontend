"use client";

import { useEffect, useState } from "react";
import {
    Users,
    UserRoundCog,
    ClipboardList,
    Clock3,
    CalendarCheck,
    CheckCircle2,
    Scale,
    Recycle,
    Trash2,
    Wallet,
    AlertCircle,
    RefreshCw,
    type LucideIcon,
} from "lucide-react";

import { getAdminDashboardSummary } from "@/lib/api/admin-dashboard";

import type { AdminDashboardSummary } from "@/types/admin-dashboard";

import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";

type StatFormat = "count" | "weight" | "currency";

type StatDefinition = {
    key: keyof AdminDashboardSummary;
    title: string;
    description: string;
    icon: LucideIcon;
    accent: "emerald" | "blue" | "amber" | "violet" | "rose";
    format: StatFormat;
};

const stats: readonly StatDefinition[] = [
    {
        key: "totalCustomers",
        title: "Total Customers",
        description: "Registered customer accounts",
        icon: Users,
        accent: "emerald",
        format: "count",
    },
    {
        key: "totalOperators",
        title: "Total Operators",
        description: "Registered operator accounts",
        icon: UserRoundCog,
        accent: "blue",
        format: "count",
    },
    {
        key: "totalCollectionRequests",
        title: "Total Collection Requests",
        description: "All submitted collection requests",
        icon: ClipboardList,
        accent: "violet",
        format: "count",
    },
    {
        key: "pendingRequests",
        title: "Pending Requests",
        description: "Requests awaiting admin review",
        icon: Clock3,
        accent: "amber",
        format: "count",
    },
    {
        key: "scheduledPickups",
        title: "Scheduled Pickups",
        description: "Pickups scheduled for collection",
        icon: CalendarCheck,
        accent: "blue",
        format: "count",
    },
    {
        key: "completedRequests",
        title: "Completed Requests",
        description: "Successfully completed collections",
        icon: CheckCircle2,
        accent: "emerald",
        format: "count",
    },
    {
        key: "totalWasteCollected",
        title: "Total Waste Collected",
        description: "Total weight of collected waste (kg)",
        icon: Scale,
        accent: "amber",
        format: "weight",
    },
    {
        key: "totalRecycledWaste",
        title: "Total Recycled Waste",
        description: "Total weight of recycled waste (kg)",
        icon: Recycle,
        accent: "emerald",
        format: "weight",
    },
    {
        key: "totalNonRecycledWaste",
        title: "Total Non-Recycled Waste",
        description: "Processed weight that is not recyclable (kg)",
        icon: Trash2,
        accent: "rose",
        format: "weight",
    },
    {
        key: "totalRevenue",
        title: "Total Revenue",
        description: "Total successfully collected revenue",
        icon: Wallet,
        accent: "violet",
        format: "currency",
    },
] as const;

const formatStatValue = (
    value: number,
    format: StatFormat
): string => {
    if (format === "weight") {
        return `${value.toLocaleString("en-BD", {
            maximumFractionDigits: 2,
        })} kg`;
    }

    if (format === "currency") {
        return `৳${value.toLocaleString("en-BD", {
            maximumFractionDigits: 2,
        })}`;
    }

    return value.toLocaleString("en-BD");
};

export default function AdminStatsGrid() {
    const [summary, setSummary] =
        useState<AdminDashboardSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        const loadSummary = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminDashboardSummary();

                if (!isCancelled) {
                    setSummary(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load dashboard statistics."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadSummary();

        return () => {
            isCancelled = true;
        };
    }, [reloadKey]);

    const hasAnyActivity =
        summary !== null &&
        Object.values(summary).some((value) => value > 0);

    return (
        <div className="space-y-4">
            {errorMessage && (
                <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-start gap-2.5">
                        <AlertCircle
                            size={19}
                            className="mt-0.5 shrink-0 text-red-600"
                        />

                        <p className="text-sm leading-6 text-red-700">
                            {errorMessage}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setReloadKey((key) => key + 1)}
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 transition-colors hover:text-red-900"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>
                </div>
            )}

            <section
                aria-label="Dashboard statistics"
                aria-busy={isLoading}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
                {stats.map((stat, index) => {
                    const rawValue = summary?.[stat.key];

                    return (
                        <div
                            key={stat.title}
                            style={{
                                animationDelay: `${index * 70}ms`,
                            }}
                            className="animate-in fade-in slide-in-from-bottom-3 duration-500 fill-mode-both"
                        >
                            <DashboardStatCard
                                title={stat.title}
                                description={stat.description}
                                icon={stat.icon}
                                accent={stat.accent}
                                isLoading={isLoading && summary === null}
                                value={
                                    rawValue === undefined
                                        ? "—"
                                        : formatStatValue(
                                              rawValue,
                                              stat.format
                                          )
                                }
                            />
                        </div>
                    );
                })}
            </section>

            {!isLoading && !errorMessage && summary && !hasAnyActivity && (
                <p className="rounded-xl border border-dashed border-border bg-white px-4 py-3 text-sm text-muted-foreground">
                    No platform activity has been recorded yet. Statistics
                    will populate as customers, operators and requests are
                    created.
                </p>
            )}
        </div>
    );
}
