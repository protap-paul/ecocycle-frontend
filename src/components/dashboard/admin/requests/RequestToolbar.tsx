"use client";

import {
    ArrowDownWideNarrow,
    CreditCard,
    RefreshCw,
    Search,
    SlidersHorizontal,
} from "lucide-react";

import {
    COLLECTION_REQUEST_STATUSES,
    PAYMENT_STATUSES,
    type CollectionRequestStatusFilter,
    type PaymentStatusFilter,
} from "@/types/collection-request";

import { formatStatusLabel } from "./request-utils";

type RequestToolbarProps = {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    statusFilter: CollectionRequestStatusFilter;
    onStatusChange: (value: CollectionRequestStatusFilter) => void;
    paymentFilter: PaymentStatusFilter;
    onPaymentChange: (value: PaymentStatusFilter) => void;
    sortValue: string;
    onSortChange: (value: string) => void;
    onRefresh: () => void;
    isLoading: boolean;
};

export default function RequestToolbar({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    paymentFilter,
    onPaymentChange,
    sortValue,
    onSortChange,
    onRefresh,
    isLoading,
}: RequestToolbarProps) {
    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h2 className="text-base font-bold text-forest">
                        All Collection Requests
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                        Search, filter, and review collection requests.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onRefresh}
                    disabled={isLoading}
                    aria-label="Refresh collection requests"
                    title="Refresh collection requests"
                    className="inline-flex h-11 w-fit items-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={isLoading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                <div className="relative min-w-0 flex-1">
                    <Search
                        size={18}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />

                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) =>
                            onSearchChange(event.target.value)
                        }
                        placeholder="Search by request number or customer name..."
                        aria-label="Search collection requests"
                        className="h-11 w-full rounded-xl border border-border bg-cream/40 pl-10 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10"
                    />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:flex xl:items-center">
                    <div className="flex items-center gap-2">
                        <SlidersHorizontal
                            size={17}
                            className="shrink-0 text-muted-foreground"
                        />

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                onStatusChange(
                                    event.target
                                        .value as CollectionRequestStatusFilter
                                )
                            }
                            aria-label="Filter by request status"
                            className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 xl:w-44 xl:flex-none"
                        >
                            <option value="all">All Statuses</option>
                            {COLLECTION_REQUEST_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {formatStatusLabel(status)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <CreditCard
                            size={17}
                            className="shrink-0 text-muted-foreground"
                        />

                        <select
                            value={paymentFilter}
                            onChange={(event) =>
                                onPaymentChange(
                                    event.target
                                        .value as PaymentStatusFilter
                                )
                            }
                            aria-label="Filter by payment status"
                            className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 xl:w-40 xl:flex-none"
                        >
                            <option value="all">All Payments</option>
                            {PAYMENT_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                    {formatStatusLabel(status)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-2 sm:col-span-2 xl:col-span-1">
                        <ArrowDownWideNarrow
                            size={17}
                            className="shrink-0 text-muted-foreground"
                        />

                        <select
                            value={sortValue}
                            onChange={(event) =>
                                onSortChange(event.target.value)
                            }
                            aria-label="Sort collection requests"
                            className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 xl:w-52 xl:flex-none"
                        >
                            <option value="createdAt:desc">Newest First</option>
                            <option value="createdAt:asc">Oldest First</option>
                            <option value="preferredPickupDate:asc">
                                Pickup Date (Soonest)
                            </option>
                            <option value="preferredPickupDate:desc">
                                Pickup Date (Latest)
                            </option>
                            <option value="estimatedFee:desc">
                                Amount (High → Low)
                            </option>
                            <option value="estimatedFee:asc">
                                Amount (Low → High)
                            </option>
                            <option value="requestNumber:asc">
                                Request # A–Z
                            </option>
                            <option value="requestNumber:desc">
                                Request # Z–A
                            </option>
                        </select>
                    </div>
                </div>
            </div>
        </section>
    );
}
