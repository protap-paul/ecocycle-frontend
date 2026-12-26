"use client";

import {
    ArrowDownWideNarrow,
    RefreshCw,
    Search,
    SlidersHorizontal,
} from "lucide-react";

import {
    COLLECTION_REQUEST_STATUSES,
    type CollectionRequestStatusFilter,
    type RequestSortOrder,
} from "@/types/collection-request";

import { formatStatusLabel } from "@/components/dashboard/customer/customer-request-utils";

type OperatorRequestsToolbarProps = {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    statusFilter: CollectionRequestStatusFilter;
    onStatusChange: (value: CollectionRequestStatusFilter) => void;
    sortOrder: RequestSortOrder;
    onSortOrderChange: (value: RequestSortOrder) => void;
    onRefresh: () => void;
    isLoading: boolean;
};

export default function OperatorRequestsToolbar({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    sortOrder,
    onSortOrderChange,
    onRefresh,
    isLoading,
}: OperatorRequestsToolbarProps) {
    return (
        <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5 xl:flex-row xl:items-center">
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
                    aria-label="Search assigned requests by request number or customer name"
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
                        aria-label="Filter assigned requests by status"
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
                    <ArrowDownWideNarrow
                        size={17}
                        className="shrink-0 text-muted-foreground"
                    />

                    <select
                        value={sortOrder}
                        onChange={(event) =>
                            onSortOrderChange(
                                event.target.value as RequestSortOrder
                            )
                        }
                        aria-label="Sort assigned requests by creation date"
                        className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 xl:w-44 xl:flex-none"
                    >
                        <option value="desc">Newest First</option>
                        <option value="asc">Oldest First</option>
                    </select>
                </div>
            </div>

            <button
                type="button"
                onClick={onRefresh}
                disabled={isLoading}
                aria-label="Refresh assigned requests"
                title="Refresh assigned requests"
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
            >
                <RefreshCw
                    size={16}
                    className={isLoading ? "animate-spin" : ""}
                />
                Refresh
            </button>
        </section>
    );
}
