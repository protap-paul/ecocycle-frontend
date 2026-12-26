"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

type CategoryPaginationProps = {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
    pageSizeOptions?: readonly number[];
};

export default function CategoryPagination({
    page,
    pageSize,
    totalItems,
    totalPages,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
}: CategoryPaginationProps) {
    // Nothing to paginate: keep the table's empty state as the only message.
    if (totalItems === 0) {
        return null;
    }

    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, totalItems);

    const isFirstPage = page <= 1;
    const isLastPage = page >= totalPages;

    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-white px-4 py-3 shadow-sm lg:flex-row lg:items-center lg:justify-between lg:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <p className="text-xs text-muted-foreground">
                    Showing{" "}
                    <span className="font-semibold text-forest">
                        {start}–{end}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-forest">
                        {totalItems.toLocaleString("en-BD")}
                    </span>{" "}
                    filtered categories
                </p>

                <div className="flex items-center gap-2">
                    <label
                        htmlFor="category-page-size"
                        className="text-xs font-medium text-muted-foreground"
                    >
                        Per page
                    </label>

                    <select
                        id="category-page-size"
                        value={pageSize}
                        onChange={(event) =>
                            onPageSizeChange(Number(event.target.value))
                        }
                        aria-label="Categories per page"
                        className="h-9 rounded-lg border border-border bg-white px-2.5 text-xs font-semibold text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                    >
                        {pageSizeOptions.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => onPageChange(page - 1)}
                    disabled={isFirstPage}
                    aria-label="Go to previous page"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronLeft size={15} />
                    Previous
                </button>

                <span
                    aria-live="polite"
                    className="min-w-24 text-center text-xs font-medium text-muted-foreground"
                >
                    Page {page} of {totalPages}
                </span>

                <button
                    type="button"
                    onClick={() => onPageChange(page + 1)}
                    disabled={isLastPage}
                    aria-label="Go to next page"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Next
                    <ChevronRight size={15} />
                </button>
            </div>
        </div>
    );
}
