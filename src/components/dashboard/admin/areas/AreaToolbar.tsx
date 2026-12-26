"use client";

import {
    ArrowDownWideNarrow,
    Plus,
    RefreshCw,
    Search,
    SlidersHorizontal,
} from "lucide-react";

import type { ServiceAreaStatusFilter } from "@/types/service-area";

type AreaToolbarProps = {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    statusFilter: ServiceAreaStatusFilter;
    onStatusChange: (value: ServiceAreaStatusFilter) => void;
    sortValue: string;
    onSortChange: (value: string) => void;
    onAddArea: () => void;
    onRefresh: () => void;
    isLoading: boolean;
};

export default function AreaToolbar({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    sortValue,
    onSortChange,
    onAddArea,
    onRefresh,
    isLoading,
}: AreaToolbarProps) {
    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h2 className="text-base font-bold text-forest">
                        All Service Areas
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                        Search, filter, and manage service coverage.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onRefresh}
                        disabled={isLoading}
                        aria-label="Refresh service areas"
                        title="Refresh service areas"
                        className="inline-flex size-11 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={18}
                            className={isLoading ? "animate-spin" : ""}
                        />
                    </button>

                    <button
                        type="button"
                        onClick={onAddArea}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1B6747] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                    >
                        <Plus size={18} />
                        Add Area
                    </button>
                </div>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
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
                        placeholder="Search by area name or city..."
                        aria-label="Search service areas"
                        className="h-11 w-full rounded-xl border border-border bg-cream/40 pl-10 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10"
                    />
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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
                                        .value as ServiceAreaStatusFilter
                                )
                            }
                            aria-label="Filter service areas by status"
                            className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 sm:w-40 sm:flex-none"
                        >
                            <option value="all">All Statuses</option>
                            <option value="active">Active Only</option>
                            <option value="inactive">Inactive Only</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <ArrowDownWideNarrow
                            size={17}
                            className="shrink-0 text-muted-foreground"
                        />

                        <select
                            value={sortValue}
                            onChange={(event) =>
                                onSortChange(event.target.value)
                            }
                            aria-label="Sort service areas"
                            className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 sm:w-44 sm:flex-none"
                        >
                            <option value="createdAt:desc">Newest First</option>
                            <option value="createdAt:asc">Oldest First</option>
                            <option value="name:asc">Name A–Z</option>
                            <option value="name:desc">Name Z–A</option>
                            <option value="city:asc">City A–Z</option>
                            <option value="city:desc">City Z–A</option>
                        </select>
                    </div>
                </div>
            </div>
        </section>
    );
}
