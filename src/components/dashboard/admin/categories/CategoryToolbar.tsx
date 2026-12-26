"use client";

import { Search, Plus, SlidersHorizontal } from "lucide-react";

type CategoryToolbarProps = {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    statusFilter: "all" | "active" | "inactive";
    onStatusChange: (value: "all" | "active" | "inactive") => void;
    onAddCategory: () => void;
};

export default function CategoryToolbar({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    onAddCategory,
}: CategoryToolbarProps) {
    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h2 className="text-base font-bold text-forest">
                        All Categories
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                        Search, filter, and manage your waste categories.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onAddCategory}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1B6747] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                >
                    <Plus size={18} />
                    Add Category
                </button>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center">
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
                        placeholder="Search by category name..."
                        aria-label="Search categories"
                        className="h-11 w-full rounded-xl border border-border bg-cream/40 pl-10 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/10"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <SlidersHorizontal
                        size={17}
                        className="shrink-0 text-muted-foreground"
                    />

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            onStatusChange(
                                event.target.value as
                                | "all"
                                | "active"
                                | "inactive"
                            )
                        }
                        aria-label="Filter categories by status"
                        className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 md:w-44 md:flex-none"
                    >
                        <option value="all">All Categories</option>
                        <option value="active">Active Only</option>
                        <option value="inactive">Inactive Only</option>
                    </select>
                </div>
            </div>
        </section>
    );
}