"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import type { OperatorPagination as OperatorPaginationData } from "@/types/operator";

type OperatorPaginationProps = {
    pagination: OperatorPaginationData | null;
    onPageChange: (page: number) => void;
    isLoading: boolean;
};

export default function OperatorPagination({
    pagination,
    onPageChange,
    isLoading,
}: OperatorPaginationProps) {
    if (!pagination || pagination.total === 0) {
        return null;
    }

    const start =
        (pagination.page - 1) * pagination.limit + 1;

    const end = Math.min(
        pagination.page * pagination.limit,
        pagination.total
    );

    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-xs text-muted-foreground">
                Showing{" "}
                <span className="font-semibold text-forest">
                    {start}–{end}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-forest">
                    {pagination.total.toLocaleString("en-BD")}
                </span>{" "}
                operators
            </p>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => onPageChange(pagination.page - 1)}
                    disabled={
                        !pagination.hasPreviousPage || isLoading
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronLeft size={15} />
                    Previous
                </button>

                <span className="min-w-24 text-center text-xs font-medium text-muted-foreground">
                    Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                    type="button"
                    onClick={() => onPageChange(pagination.page + 1)}
                    disabled={!pagination.hasNextPage || isLoading}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Next
                    <ChevronRight size={15} />
                </button>
            </div>
        </div>
    );
}
