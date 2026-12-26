"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    Inbox,
    RefreshCw,
    SearchX,
} from "lucide-react";

import RequestPagination from "@/components/dashboard/admin/requests/RequestPagination";

import { getOperatorAssignedRequests } from "@/lib/api/operator-request";

import type {
    CollectionRequestPagination,
    CollectionRequestStatusFilter,
    RequestSortOrder,
} from "@/types/collection-request";

import type {
    OperatorAssignedRequestListItem,
    OperatorAssignedRequestPagination,
} from "@/types/operator-request";

import OperatorRequestCard from "./OperatorRequestCard";
import OperatorRequestsHeader from "./OperatorRequestsHeader";
import OperatorRequestsToolbar from "./OperatorRequestsToolbar";

const PAGE_LIMIT = 10;

export default function OperatorRequestsView() {
    const [requests, setRequests] = useState<
        OperatorAssignedRequestListItem[]
    >([]);
    const [pagination, setPagination] =
        useState<OperatorAssignedRequestPagination | null>(null);

    const [searchInput, setSearchInput] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<CollectionRequestStatusFilter>("all");
    const [sortOrder, setSortOrder] =
        useState<RequestSortOrder>("desc");
    const [page, setPage] = useState(1);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    // Debounce the search input and reset to the first page.
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setSearchQuery(searchInput.trim());
            setPage(1);
        }, 400);

        return () => window.clearTimeout(timeout);
    }, [searchInput]);

    // Load assigned requests whenever the query state changes. The
    // AbortController plus the cancelled flag guarantee that an outdated
    // response can never overwrite a newer search/filter result.
    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadRequests = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getOperatorAssignedRequests(
                    {
                        search: searchQuery,
                        status: statusFilter,
                        sortOrder,
                        page,
                        limit: PAGE_LIMIT,
                    },
                    controller.signal
                );

                if (!isCancelled) {
                    setRequests(response.data);
                    setPagination(response.pagination);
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
                        : "Unable to load your assigned requests."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadRequests();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [searchQuery, statusFilter, sortOrder, page, reloadKey]);

    const hasActiveFilters =
        Boolean(searchQuery) || statusFilter !== "all";

    const clearFilters = () => {
        setSearchInput("");
        setSearchQuery("");
        setStatusFilter("all");
        setPage(1);
    };

    // Adapt the Operator pagination metadata to the shared pagination
    // component used by the Admin request list.
    const paginationForUi: CollectionRequestPagination | null =
        pagination
            ? {
                  page: pagination.currentPage,
                  limit: pagination.limit,
                  total: pagination.totalItems,
                  totalPages: pagination.totalPages,
                  hasNextPage:
                      pagination.currentPage < pagination.totalPages,
                  hasPreviousPage: pagination.currentPage > 1,
              }
            : null;

    return (
        <div className="space-y-5">
            <OperatorRequestsHeader
                totalItems={pagination?.totalItems ?? null}
                isLoading={isLoading}
                hasActiveFilters={hasActiveFilters}
            />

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

            <OperatorRequestsToolbar
                searchQuery={searchInput}
                onSearchChange={setSearchInput}
                statusFilter={statusFilter}
                onStatusChange={(value) => {
                    setStatusFilter(value);
                    setPage(1);
                }}
                sortOrder={sortOrder}
                onSortOrderChange={(value) => {
                    setSortOrder(value);
                    setPage(1);
                }}
                onRefresh={() => setReloadKey((key) => key + 1)}
                isLoading={isLoading}
            />

            {isLoading ? (
                <div className="space-y-3" aria-busy="true">
                    {[0, 1, 2].map((item) => (
                        <div
                            key={item}
                            className="h-48 animate-pulse rounded-2xl border border-border/70 bg-white"
                        />
                    ))}
                </div>
            ) : requests.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                        {hasActiveFilters ? (
                            <SearchX size={26} />
                        ) : (
                            <Inbox size={26} />
                        )}
                    </div>

                    <h2 className="mt-4 text-base font-bold text-forest">
                        {hasActiveFilters
                            ? "No requests match your filters"
                            : "No assigned requests yet"}
                    </h2>

                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                        {hasActiveFilters
                            ? "Try a different request number, customer name or status filter."
                            : "When an Admin assigns collection requests to you, they will appear here with their customer, pickup and waste details."}
                    </p>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1B6747]"
                        >
                            Clear filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {requests.map((request, index) => (
                        <OperatorRequestCard
                            key={request.id}
                            request={request}
                            index={index}
                        />
                    ))}
                </div>
            )}

            <RequestPagination
                pagination={paginationForUi}
                onPageChange={setPage}
                isLoading={isLoading}
            />
        </div>
    );
}
