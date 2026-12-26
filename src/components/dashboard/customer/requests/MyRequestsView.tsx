"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowDownWideNarrow,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Eye,
    Package,
    RefreshCw,
    Scale,
    Search,
    SlidersHorizontal,
    Truck,
    Wallet,
} from "lucide-react";

import { getCustomerCollectionRequests } from "@/lib/api/customer-collection-request";

import PayNowButton from "@/components/dashboard/customer/payments/PayNowButton";
import { canInitiatePayment } from "@/components/dashboard/customer/payments/payment-utils";

import {
    COLLECTION_REQUEST_STATUSES,
    type CollectionRequestPagination,
    type CollectionRequestStatusFilter,
    type CustomerCollectionRequestListItem,
    type RequestSortOrder,
} from "@/types/collection-request";

import {
    formatCurrency,
    formatDate,
    formatStatusLabel,
    formatWeight,
    getPaymentStatusBadgeClass,
    getRequestStatusBadgeClass,
} from "../customer-request-utils";

const PAGE_LIMIT = 10;

export default function MyRequestsView() {
    const [requests, setRequests] = useState<
        CustomerCollectionRequestListItem[]
    >([]);
    const [pagination, setPagination] =
        useState<CollectionRequestPagination | null>(null);

    const [searchInput, setSearchInput] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<CollectionRequestStatusFilter>("all");
    const [sortOrder, setSortOrder] = useState<RequestSortOrder>("desc");
    const [page, setPage] = useState(1);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    // Debounce request-number search and reset to the first page.
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setSearchQuery(searchInput.trim());
            setPage(1);
        }, 400);

        return () => window.clearTimeout(timeout);
    }, [searchInput]);

    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadRequests = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getCustomerCollectionRequests(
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
                        : "Unable to load your collection requests."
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

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <ClipboardList size={13} />
                        My Collection Requests
                    </div>

                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-forest sm:text-3xl">
                        Your Pickup Requests
                    </h1>

                    <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                        Search, filter and track every collection request tied
                        to your account.
                    </p>
                </div>

                <Link
                    href="/dashboard/request-pickup"
                    className="inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                >
                    <Truck size={16} />
                    Request a Pickup
                </Link>
            </div>

            {/* Toolbar */}
            <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5 xl:flex-row xl:items-center">
                <div className="relative min-w-0 flex-1">
                    <Search
                        size={18}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />

                    <input
                        type="search"
                        value={searchInput}
                        onChange={(event) =>
                            setSearchInput(event.target.value)
                        }
                        placeholder="Search by request number..."
                        aria-label="Search collection requests by request number"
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
                            onChange={(event) => {
                                setStatusFilter(
                                    event.target
                                        .value as CollectionRequestStatusFilter
                                );
                                setPage(1);
                            }}
                            aria-label="Filter requests by status"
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
                            onChange={(event) => {
                                setSortOrder(
                                    event.target
                                        .value as RequestSortOrder
                                );
                                setPage(1);
                            }}
                            aria-label="Sort requests by date"
                            className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 xl:w-44 xl:flex-none"
                        >
                            <option value="desc">Newest First</option>
                            <option value="asc">Oldest First</option>
                        </select>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    disabled={isLoading}
                    aria-label="Refresh collection requests"
                    title="Refresh collection requests"
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={isLoading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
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

            {isLoading ? (
                <div className="space-y-3">
                    {[0, 1, 2].map((item) => (
                        <div
                            key={item}
                            className="h-44 animate-pulse rounded-2xl border border-border/70 bg-white"
                        />
                    ))}
                </div>
            ) : requests.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                        <Package size={26} />
                    </div>

                    <h2 className="mt-4 text-base font-bold text-forest">
                        {hasActiveFilters
                            ? "No requests match your filters"
                            : "No collection requests yet"}
                    </h2>

                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                        {hasActiveFilters
                            ? "Try a different request number or status filter."
                            : "Submit your first pickup request and it will appear here with its live status."}
                    </p>

                    {!hasActiveFilters && (
                        <Link
                            href="/dashboard/request-pickup"
                            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1B6747]"
                        >
                            <Truck size={14} />
                            Request a Pickup
                        </Link>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {requests.map((request) => (
                        <article
                            key={request.id}
                            className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm transition-all duration-200 hover:border-emerald-200 hover:shadow-md sm:p-5"
                        >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-mono text-sm font-bold text-forest">
                                            {request.requestNumber}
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
                                        <CalendarDays size={11} />
                                        Requested{" "}
                                        {formatDate(request.createdAt)}
                                    </p>
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center gap-2">
                                    {canInitiatePayment({
                                        status: request.status,
                                        paymentStatus: request.paymentStatus,
                                        finalFee: request.finalFee,
                                    }) && (
                                        <PayNowButton
                                            requestId={request.id}
                                            amount={request.finalFee ?? 0}
                                        />
                                    )}

                                    <Link
                                        href={`/dashboard/requests/${request.id}`}
                                        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                                    >
                                        <Eye size={13} />
                                        View Details
                                    </Link>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-1.5">
                                {request.categories.map((category, index) => (
                                    <span
                                        key={`${category}-${index}`}
                                        className="rounded-md border border-emerald-100 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800"
                                    >
                                        {category}
                                    </span>
                                ))}
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/60 pt-3 sm:grid-cols-4">
                                <div>
                                    <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        <Scale size={10} />
                                        Estimated
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-forest">
                                        {formatWeight(
                                            request.estimatedWeight
                                        )}
                                    </p>
                                </div>

                                <div>
                                    <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        <Scale size={10} />
                                        Actual
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-forest">
                                        {request.actualWeight === null
                                            ? "Pending"
                                            : formatWeight(
                                                  request.actualWeight
                                              )}
                                    </p>
                                </div>

                                <div>
                                    <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        <Wallet size={10} />
                                        Estimated Fee
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-forest">
                                        {formatCurrency(
                                            request.estimatedFee
                                        )}
                                    </p>
                                </div>

                                <div>
                                    <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        <Wallet size={10} />
                                        Final Fee
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-forest">
                                        {request.finalFee === null
                                            ? "Pending"
                                            : formatCurrency(
                                                  request.finalFee
                                              )}
                                    </p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {pagination && pagination.total > 0 && (
                <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
                    <p className="text-xs text-muted-foreground">
                        Showing{" "}
                        <span className="font-semibold text-forest">
                            {(pagination.page - 1) * pagination.limit + 1}–
                            {Math.min(
                                pagination.page * pagination.limit,
                                pagination.total
                            )}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-forest">
                            {pagination.total.toLocaleString("en-BD")}
                        </span>{" "}
                        requests
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setPage((current) => current - 1)}
                            disabled={!pagination.hasPreviousPage}
                            aria-label="Previous request page"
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
                            onClick={() => setPage((current) => current + 1)}
                            disabled={!pagination.hasNextPage}
                            aria-label="Next request page"
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight size={15} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
