"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    LoaderCircle,
    RefreshCw,
} from "lucide-react";

import AdminRequestsHeader from "@/components/dashboard/admin/requests/AdminRequestsHeader";
import RequestStats from "@/components/dashboard/admin/requests/RequestStats";
import RequestToolbar from "@/components/dashboard/admin/requests/RequestToolbar";
import RequestTable from "@/components/dashboard/admin/requests/RequestTable";
import RequestPagination from "@/components/dashboard/admin/requests/RequestPagination";
import RequestDetailsModal from "@/components/dashboard/admin/requests/RequestDetailsModal";

import { getAdminCollectionRequests } from "@/lib/api/admin-collection-request";

import { useOpenDetailsFromQuery } from "@/lib/hooks/use-open-details";

import type {
    CollectionRequest,
    CollectionRequestPagination as CollectionRequestPaginationData,
    CollectionRequestStats as CollectionRequestStatsData,
    CollectionRequestStatusFilter,
    PaymentStatusFilter,
    RequestSortField,
    RequestSortOrder,
} from "@/types/collection-request";

const PAGE_LIMIT = 10;

export default function AdminRequestsPage() {
    const [requests, setRequests] = useState<CollectionRequest[]>([]);
    const [stats, setStats] =
        useState<CollectionRequestStatsData | null>(null);
    const [pagination, setPagination] =
        useState<CollectionRequestPaginationData | null>(null);

    const [searchInput, setSearchInput] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<CollectionRequestStatusFilter>("all");
    const [paymentFilter, setPaymentFilter] =
        useState<PaymentStatusFilter>("all");
    const [sortBy, setSortBy] =
        useState<RequestSortField>("createdAt");
    const [sortOrder, setSortOrder] =
        useState<RequestSortOrder>("desc");
    const [page, setPage] = useState(1);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const [viewingRequestId, setViewingRequestId] = useState<
        string | null
    >(null);

    useOpenDetailsFromQuery("request", setViewingRequestId);

    // Debounce the search input before querying the API
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setSearchQuery(searchInput.trim());
            setPage(1);
        }, 400);

        return () => window.clearTimeout(timeout);
    }, [searchInput]);

    // Load requests whenever the query state changes
    useEffect(() => {
        let isCancelled = false;

        const loadRequests = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminCollectionRequests({
                    search: searchQuery,
                    status: statusFilter,
                    paymentStatus: paymentFilter,
                    sortBy,
                    sortOrder,
                    page,
                    limit: PAGE_LIMIT,
                });

                if (!isCancelled) {
                    setRequests(response.data);
                    setPagination(response.pagination);
                    setStats(response.stats);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load collection requests."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadRequests();

        return () => {
            isCancelled = true;
        };
    }, [
        searchQuery,
        statusFilter,
        paymentFilter,
        sortBy,
        sortOrder,
        page,
        refreshKey,
    ]);

    const refresh = () => setRefreshKey((key) => key + 1);

    const sortValue = `${sortBy}:${sortOrder}`;

    const handleSortChange = (value: string) => {
        const [nextSortBy, nextSortOrder] = value.split(":");

        if (
            nextSortBy === "createdAt" ||
            nextSortBy === "requestNumber" ||
            nextSortBy === "preferredPickupDate" ||
            nextSortBy === "estimatedFee"
        ) {
            setSortBy(nextSortBy);
        }

        if (nextSortOrder === "asc" || nextSortOrder === "desc") {
            setSortOrder(nextSortOrder);
        }

        setPage(1);
    };

    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-[1600px] space-y-6">
            <AdminRequestsHeader />

            <RequestStats stats={stats} />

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
                        onClick={refresh}
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 transition-colors hover:text-red-900"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>
                </div>
            )}

            <RequestToolbar
                searchQuery={searchInput}
                onSearchChange={setSearchInput}
                statusFilter={statusFilter}
                onStatusChange={(value) => {
                    setStatusFilter(value);
                    setPage(1);
                }}
                paymentFilter={paymentFilter}
                onPaymentChange={(value) => {
                    setPaymentFilter(value);
                    setPage(1);
                }}
                sortValue={sortValue}
                onSortChange={handleSortChange}
                onRefresh={refresh}
                isLoading={isLoading}
            />

            {isLoading ? (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                    <LoaderCircle
                        size={32}
                        className="animate-spin text-emerald-600"
                    />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">
                        Loading collection requests...
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    <RequestTable
                        requests={requests}
                        onView={(request) =>
                            setViewingRequestId(request.id)
                        }
                        hasActiveFilters={Boolean(
                            searchQuery ||
                                statusFilter !== "all" ||
                                paymentFilter !== "all"
                        )}
                    />

                    <RequestPagination
                        pagination={pagination}
                        onPageChange={setPage}
                        isLoading={isLoading}
                    />
                </div>
            )}

            {viewingRequestId && (
                <RequestDetailsModal
                    requestId={viewingRequestId}
                    onClose={() => setViewingRequestId(null)}
                    onRequestUpdated={refresh}
                />
            )}
            </div>
        </main>
    );
}
