"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowRight,
    CalendarCheck,
    CalendarDays,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    ClipboardList,
    Clock3,
    LoaderCircle,
    MapPin,
    Package,
    RefreshCw,
    Scale,
    Truck,
    UserRound,
    Wallet,
    type LucideIcon,
} from "lucide-react";
import {
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
} from "recharts";

import { getCustomerDashboard } from "@/lib/api/customer-dashboard";
import { authClient } from "@/lib/auth-client";

import type {
    CustomerDashboardData,
    CustomerRecentRequest,
} from "@/types/customer-dashboard";

import DashboardStatCard from "@/components/dashboard/shared/DashboardStatCard";

import {
    REQUEST_STATUS_COLORS,
    formatCurrency,
    formatDate,
    formatDateTime,
    formatStatusLabel,
    formatWeight,
    getPaymentStatusBadgeClass,
    getRequestStatusBadgeClass,
} from "@/components/dashboard/customer/customer-request-utils";

type StatDefinition = {
    key: keyof CustomerDashboardData["stats"];
    title: string;
    description: string;
    icon: LucideIcon;
    accent: "emerald" | "blue" | "amber" | "violet";
    format: "count" | "weight" | "currency";
};

const STAT_DEFINITIONS: StatDefinition[] = [
    {
        key: "totalRequests",
        title: "Total Requests",
        description: "All pickup requests you have submitted",
        icon: ClipboardList,
        accent: "emerald",
        format: "count",
    },
    {
        key: "pendingRequests",
        title: "Pending Requests",
        description: "Requests awaiting Admin review",
        icon: Clock3,
        accent: "amber",
        format: "count",
    },
    {
        key: "scheduledPickups",
        title: "Scheduled Pickups",
        description: "Pickups confirmed for collection",
        icon: CalendarCheck,
        accent: "blue",
        format: "count",
    },
    {
        key: "completedCollections",
        title: "Completed Collections",
        description: "Requests fully collected and closed",
        icon: CheckCircle2,
        accent: "emerald",
        format: "count",
    },
    {
        key: "totalWasteCollected",
        title: "Total Waste Collected",
        description: "Actual weight collected from your pickups",
        icon: Scale,
        accent: "violet",
        format: "weight",
    },
    {
        key: "totalAmountPaid",
        title: "Total Amount Paid",
        description: "Successfully paid collection fees",
        icon: Wallet,
        accent: "amber",
        format: "currency",
    },
];

const formatStatValue = (
    value: number,
    format: StatDefinition["format"]
): string => {
    if (format === "weight") {
        return formatWeight(value);
    }

    if (format === "currency") {
        return formatCurrency(value);
    }

    return value.toLocaleString("en-BD");
};

function RequestDetailsPanel({
    request,
}: {
    request: CustomerRecentRequest;
}) {
    return (
        <div className="mt-3 rounded-xl border border-border/70 bg-cream/40 p-3.5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Pickup
                    </p>
                    <p className="mt-1 text-sm text-foreground">
                        {request.pickupAddress}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {request.serviceAreaName}, {request.serviceAreaCity}
                    </p>
                </div>

                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Preferred Schedule
                    </p>
                    <p className="mt-1 text-sm text-foreground">
                        {formatDate(request.preferredPickupDate)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {request.preferredPickupTime}
                    </p>
                </div>

                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Assigned Operator
                    </p>
                    <p className="mt-1 text-sm text-foreground">
                        {request.assignedOperatorName ?? "Not assigned yet"}
                    </p>
                </div>

                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Fee
                    </p>
                    <p className="mt-1 text-sm text-foreground">
                        Estimated {formatCurrency(request.estimatedFee)}
                        {request.finalFee !== null
                            ? ` · Final ${formatCurrency(request.finalFee)}`
                            : ""}
                    </p>
                </div>
            </div>

            {request.pickupInstructions && (
                <div className="mt-3 border-t border-border/60 pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Instructions
                    </p>
                    <p className="mt-1 text-sm leading-6 text-foreground">
                        {request.pickupInstructions}
                    </p>
                </div>
            )}

            {request.rejectionReason && (
                <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm leading-6 text-red-700">
                    <span className="font-semibold">
                        Rejection reason:
                    </span>{" "}
                    {request.rejectionReason}
                </div>
            )}

            <div className="mt-3 border-t border-border/60 pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Categories & Weight
                </p>

                <div className="mt-2 space-y-1.5">
                    {request.items.map((item, index) => (
                        <div
                            key={`${item.name}-${index}`}
                            className="flex items-center justify-between gap-3 text-xs"
                        >
                            <span className="min-w-0 truncate font-medium text-forest">
                                {item.name}
                            </span>

                            <span className="shrink-0 text-muted-foreground">
                                {item.actualWeight !== null
                                    ? `${formatWeight(
                                          item.actualWeight
                                      )} actual`
                                    : `${formatWeight(
                                          item.estimatedWeight
                                      )} estimated`}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function DashboardView() {
    const { data: session } = authClient.useSession();

    const [dashboard, setDashboard] =
        useState<CustomerDashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [expandedRequestId, setExpandedRequestId] = useState<
        string | null
    >(null);

    useEffect(() => {
        let isCancelled = false;

        const loadDashboard = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getCustomerDashboard();

                if (!isCancelled) {
                    setDashboard(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load your dashboard."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadDashboard();

        return () => {
            isCancelled = true;
        };
    }, [reloadKey]);

    const customerName = session?.user.name ?? "Customer";
    const firstName = customerName.split(" ")[0] ?? customerName;

    const stats = dashboard?.stats;
    const recentRequests = dashboard?.recentRequests ?? [];
    const statusOverview = dashboard?.statusOverview ?? [];

    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-4 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-[1600px] space-y-8">
                {/* Welcome hero */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest via-[#174D37] to-[#16734C] p-6 text-white shadow-xl shadow-forest/10 sm:p-9">
                    <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border-[40px] border-white/[0.04]" />

                    <div className="pointer-events-none absolute -bottom-32 right-1/4 size-72 rounded-full bg-emerald-400/10 blur-3xl" />

                    <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
                                Customer Dashboard
                            </p>

                            <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                                Welcome back, {firstName}!
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base">
                                Track your pickups, review your collection
                                requests, and keep your recycling impact
                                moving.
                            </p>
                        </div>

                        <Link
                            href="/dashboard/request-pickup"
                            className="inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-forest shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-50 hover:shadow-md"
                        >
                            <Truck size={17} />
                            Request a Pickup
                            <ArrowRight size={15} />
                        </Link>
                    </div>
                </section>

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

                {/* Six customer statistics */}
                <section className="space-y-5">
                    <div>
                        <h2 className="text-lg font-bold tracking-tight text-forest sm:text-xl">
                            Your Activity
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            A snapshot of your pickup requests and collections.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {STAT_DEFINITIONS.map((stat) => (
                            <DashboardStatCard
                                key={stat.key}
                                title={stat.title}
                                description={stat.description}
                                icon={stat.icon}
                                accent={stat.accent}
                                value={formatStatValue(
                                    stats?.[stat.key] ?? 0,
                                    stat.format
                                )}
                                isLoading={isLoading && dashboard === null}
                            />
                        ))}
                    </div>
                </section>

                {/* Recent requests + status overview */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-forest">
                                    Recent Collection Requests
                                </h2>

                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Your five most recent pickup requests.
                                </p>
                            </div>

                            <span className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                                {recentRequests.length} shown
                            </span>
                        </div>

                        {isLoading && dashboard === null ? (
                            <div className="mt-5 space-y-3">
                                {[0, 1, 2].map((item) => (
                                    <div
                                        key={item}
                                        className="h-24 animate-pulse rounded-xl bg-muted/60"
                                    />
                                ))}
                            </div>
                        ) : recentRequests.length === 0 ? (
                            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-5 py-12 text-center">
                                <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                                    <Package size={22} />
                                </div>

                                <p className="mt-3 text-sm font-semibold text-forest">
                                    No collection requests yet
                                </p>

                                <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                                    Submit your first pickup request and it
                                    will appear here with its live status.
                                </p>

                                <Link
                                    href="/dashboard/request-pickup"
                                    className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1B6747]"
                                >
                                    <Truck size={14} />
                                    Request a Pickup
                                </Link>
                            </div>
                        ) : (
                            <div className="mt-5 space-y-3">
                                {recentRequests.map((request) => {
                                    const isExpanded =
                                        expandedRequestId === request.id;

                                    const estimatedWeight =
                                        request.items.reduce(
                                            (total, item) =>
                                                total +
                                                item.estimatedWeight,
                                            0
                                        );

                                    const actualWeight =
                                        request.items.reduce(
                                            (total, item) =>
                                                total +
                                                (item.actualWeight ?? 0),
                                            0
                                        );

                                    return (
                                        <article
                                            key={request.id}
                                            className="rounded-xl border border-border/70 p-4 transition-colors hover:border-emerald-200"
                                        >
                                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="font-mono text-sm font-semibold text-forest">
                                                            {
                                                                request.requestNumber
                                                            }
                                                        </p>

                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getRequestStatusBadgeClass(
                                                                request.status
                                                            )}`}
                                                        >
                                                            {formatStatusLabel(
                                                                request.status
                                                            )}
                                                        </span>

                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getPaymentStatusBadgeClass(
                                                                request.paymentStatus
                                                            )}`}
                                                        >
                                                            Payment:{" "}
                                                            {formatStatusLabel(
                                                                request.paymentStatus
                                                            )}
                                                        </span>
                                                    </div>

                                                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                                        <CalendarDays
                                                            size={11}
                                                        />
                                                        {formatDateTime(
                                                            request.createdAt
                                                        )}
                                                    </p>

                                                    <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                                                        {request.items
                                                            .map(
                                                                (item) =>
                                                                    item.name
                                                            )
                                                            .join(
                                                                ", "
                                                            )}
                                                    </p>

                                                    <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-forest">
                                                        <Scale size={11} />
                                                        {actualWeight > 0
                                                            ? `${formatWeight(
                                                                  actualWeight
                                                              )} collected`
                                                            : `${formatWeight(
                                                                  estimatedWeight
                                                              )} estimated`}
                                                    </p>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setExpandedRequestId(
                                                            isExpanded
                                                                ? null
                                                                : request.id
                                                        )
                                                    }
                                                    aria-expanded={
                                                        isExpanded
                                                    }
                                                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                                                >
                                                    View Details
                                                    {isExpanded ? (
                                                        <ChevronUp
                                                            size={13}
                                                        />
                                                    ) : (
                                                        <ChevronDown
                                                            size={13}
                                                        />
                                                    )}
                                                </button>
                                            </div>

                                            {isExpanded && (
                                                <RequestDetailsPanel
                                                    request={request}
                                                />
                                            )}
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* Status overview */}
                    <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-6">
                        <div>
                            <h2 className="text-base font-bold text-forest">
                                Request Status Overview
                            </h2>

                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Where your requests stand right now.
                            </p>
                        </div>

                        {isLoading && dashboard === null ? (
                            <div className="mt-5 flex h-64 items-center justify-center">
                                <LoaderCircle
                                    size={26}
                                    className="animate-spin text-emerald-600"
                                />
                            </div>
                        ) : statusOverview.length === 0 ? (
                            <div className="mt-5 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream/40 px-4 text-center">
                                <ClipboardList
                                    size={24}
                                    className="text-muted-foreground"
                                />

                                <p className="mt-2 text-sm font-semibold text-forest">
                                    No status data yet
                                </p>

                                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                    Your request status mix appears after
                                    your first submission.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="mt-4 h-56 w-full">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <PieChart>
                                            <Pie
                                                data={statusOverview}
                                                dataKey="count"
                                                nameKey="status"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={55}
                                                outerRadius={82}
                                                paddingAngle={2}
                                                stroke="none"
                                                animationDuration={900}
                                            >
                                                {statusOverview.map(
                                                    (entry) => (
                                                        <Cell
                                                            key={
                                                                entry.status
                                                            }
                                                            fill={
                                                                REQUEST_STATUS_COLORS[
                                                                    entry
                                                                        .status
                                                                ]
                                                            }
                                                        />
                                                    )
                                                )}
                                            </Pie>

                                            <Tooltip
                                                formatter={(
                                                    value,
                                                    name
                                                ) => [
                                                    `${Number(
                                                        value ?? 0
                                                    ).toLocaleString(
                                                        "en-BD"
                                                    )} requests`,
                                                    formatStatusLabel(
                                                        String(name ?? "")
                                                    ),
                                                ]}
                                                contentStyle={{
                                                    borderRadius:
                                                        "12px",
                                                    border:
                                                        "1px solid #E8EEE9",
                                                    boxShadow:
                                                        "0 8px 24px rgba(18, 59, 42, 0.08)",
                                                }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>

                                <div className="mt-2 space-y-2 border-t border-border/60 pt-4">
                                    {statusOverview.map((entry) => (
                                        <div
                                            key={entry.status}
                                            className="flex items-center justify-between gap-2 text-xs"
                                        >
                                            <span className="flex min-w-0 items-center gap-2">
                                                <span
                                                    className="size-2 shrink-0 rounded-full"
                                                    style={{
                                                        backgroundColor:
                                                            REQUEST_STATUS_COLORS[
                                                                entry.status
                                                            ],
                                                    }}
                                                />
                                                <span className="truncate text-muted-foreground">
                                                    {formatStatusLabel(
                                                        entry.status
                                                    )}
                                                </span>
                                            </span>

                                            <span className="shrink-0 font-semibold text-forest">
                                                {entry.count.toLocaleString(
                                                    "en-BD"
                                                )}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </section>
                </div>

                <p className="flex items-center justify-center gap-1.5 pb-2 text-[11px] text-muted-foreground">
                    <UserRound size={12} />
                    Statistics are calculated from your own EcoCycle records.
                    <MapPin size={12} className="ml-2" />
                    All times shown in your local timezone.
                </p>
            </div>
        </main>
    );
}
