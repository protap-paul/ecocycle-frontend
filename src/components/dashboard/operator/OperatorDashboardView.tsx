"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    CalendarCheck,
    CheckCircle2,
    ClipboardList,
    RefreshCw,
    Scale,
    Sparkles,
    Truck,
    type LucideIcon,
} from "lucide-react";

import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";
import RequestStatusDistributionChart from "@/components/dashboard/admin/charts/RequestStatusDistributionChart";
import WasteCategoryDistributionChart from "@/components/dashboard/admin/charts/WasteCategoryDistributionChart";

import { getOperatorDashboard } from "@/lib/api/operator-dashboard";

import type {
    OperatorDashboardData,
    OperatorDashboardMetrics,
} from "@/types/operator-dashboard";

type MetricFormat = "count" | "weight";

type MetricDefinition = {
    key: keyof OperatorDashboardMetrics;
    title: string;
    description: string;
    icon: LucideIcon;
    accent: "emerald" | "blue" | "amber" | "violet" | "rose";
    format: MetricFormat;
};

const METRIC_DEFINITIONS: MetricDefinition[] = [
    {
        key: "totalAssignedRequests",
        title: "Total Assigned Requests",
        description: "Every collection request assigned to you",
        icon: ClipboardList,
        accent: "emerald",
        format: "count",
    },
    {
        key: "newAssignedRequests",
        title: "New Assigned Requests",
        description: "Newly assigned and awaiting scheduling",
        icon: Sparkles,
        accent: "amber",
        format: "count",
    },
    {
        key: "scheduledPickups",
        title: "Scheduled Pickups",
        description: "Pickups confirmed on the schedule",
        icon: CalendarCheck,
        accent: "blue",
        format: "count",
    },
    {
        key: "collectedRequests",
        title: "Collected Requests",
        description: "Collected, awaiting payment, paid or completed",
        icon: Truck,
        accent: "violet",
        format: "count",
    },
    {
        key: "completedRequests",
        title: "Completed Requests",
        description: "Fully completed collections (subset of collected)",
        icon: CheckCircle2,
        accent: "emerald",
        format: "count",
    },
    {
        key: "totalCollectedWasteWeight",
        title: "Total Collected Waste",
        description: "Actual collected weight across your requests",
        icon: Scale,
        accent: "amber",
        format: "weight",
    },
];

const formatMetricValue = (
    value: number,
    format: MetricFormat
): string => {
    if (format === "weight") {
        return `${value.toLocaleString("en-BD", {
            maximumFractionDigits: 2,
        })} kg`;
    }

    return value.toLocaleString("en-BD");
};

export default function OperatorDashboardView() {
    const [dashboard, setDashboard] =
        useState<OperatorDashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadDashboard = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getOperatorDashboard(
                    controller.signal
                );

                if (!isCancelled) {
                    setDashboard(response.data);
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
                        : "Unable to load your Operator dashboard."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadDashboard();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [reloadKey]);

    const metrics = dashboard?.metrics;

    const hasAssignedRequests =
        (metrics?.totalAssignedRequests ?? 0) > 0;

    return (
        <div className="space-y-6">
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

            {/* Six Operator metrics */}
            <section className="space-y-5">
                <div>
                    <h2 className="text-lg font-bold tracking-tight text-forest sm:text-xl">
                        Assigned Request Summary
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Live statistics for the collection requests assigned
                        to your Operator account.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {METRIC_DEFINITIONS.map((metric, index) => {
                        const rawValue = metrics?.[metric.key];

                        return (
                            <div
                                key={metric.key}
                                style={{
                                    animationDelay: `${index * 70}ms`,
                                }}
                                className="animate-in fade-in slide-in-from-bottom-3 duration-500 fill-mode-both"
                            >
                                <DashboardStatCard
                                    title={metric.title}
                                    description={metric.description}
                                    icon={metric.icon}
                                    accent={metric.accent}
                                    isLoading={isLoading && !dashboard}
                                    value={
                                        rawValue === undefined
                                            ? "—"
                                            : formatMetricValue(
                                                  rawValue,
                                                  metric.format
                                              )
                                    }
                                />
                            </div>
                        );
                    })}
                </div>

                <p className="flex items-start gap-1.5 rounded-xl border border-border/70 bg-white px-3.5 py-2.5 text-[11px] leading-5 text-muted-foreground">
                    <AlertCircle
                        size={13}
                        className="mt-0.5 shrink-0 text-emerald-600"
                    />
                    Collected Requests includes requests in collection,
                    payment and completed stages. Completed Requests is a
                    subset of Collected Requests.
                </p>

                {!isLoading && dashboard && !hasAssignedRequests && (
                    <div className="rounded-2xl border border-dashed border-border bg-white px-5 py-8 text-center">
                        <p className="text-sm font-semibold text-forest">
                            No assigned collection requests yet
                        </p>

                        <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-muted-foreground">
                            When an Admin approves a request and assigns it
                            to you, your summary and charts will populate
                            here automatically.
                        </p>
                    </div>
                )}
            </section>

            {/* Charts */}
            <section className="space-y-5">
                <div>
                    <h2 className="text-lg font-bold tracking-tight text-forest sm:text-xl">
                        Collection Analytics
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Status and collected-weight breakdown for your
                        assigned requests.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <RequestStatusDistributionChart
                        data={dashboard?.requestStatusDistribution ?? []}
                        isLoading={isLoading}
                    />

                    <WasteCategoryDistributionChart
                        data={dashboard?.wasteCategoryDistribution ?? []}
                        isLoading={isLoading}
                    />
                </div>
            </section>
        </div>
    );
}
