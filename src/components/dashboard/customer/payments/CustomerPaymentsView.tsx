"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    RefreshCw,
    Wallet,
} from "lucide-react";

import {
    formatCurrency,
    formatDateTime,
} from "@/components/dashboard/customer/customer-request-utils";

import { getCustomerPayments } from "@/lib/api/customer-payment";

import type {
    CustomerPaymentSummary,
    PaymentPagination,
} from "@/types/payment";

import {
    formatPaymentStatusLabel,
    getPaymentAttemptBadgeClass,
} from "./payment-utils";

const PAGE_LIMIT = 8;

function PaymentField({
    label,
    value,
}: {
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
            </p>
            <p className="mt-1 break-words text-xs font-medium text-forest">
                {value}
            </p>
        </div>
    );
}

export default function CustomerPaymentsView() {
    const [payments, setPayments] = useState<CustomerPaymentSummary[]>([]);
    const [pagination, setPagination] =
        useState<PaymentPagination | null>(null);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadPayments = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getCustomerPayments(
                    { page, limit: PAGE_LIMIT },
                    controller.signal
                );

                if (!isCancelled) {
                    setPayments(response.data);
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
                        : "Unable to load your payments."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadPayments();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [page, reloadKey]);

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <Wallet size={13} />
                        Payment Center
                    </div>

                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-forest sm:text-3xl">
                        Payments
                    </h1>

                    <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                        Every payment attempt for your collection requests,
                        with its server-verified status.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                >
                    <RefreshCw size={14} />
                    Refresh
                </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
                <div className="min-h-52 p-2 sm:p-3">
                    {isLoading ? (
                        <div className="flex min-h-52 flex-col items-center justify-center text-center">
                            <LoaderCircle
                                size={28}
                                className="animate-spin text-emerald-600"
                            />
                            <p className="mt-3 text-sm text-muted-foreground">
                                Loading payments...
                            </p>
                        </div>
                    ) : errorMessage ? (
                        <div
                            role="alert"
                            className="flex min-h-52 flex-col items-center justify-center px-4 text-center"
                        >
                            <AlertCircle
                                size={28}
                                className="text-red-500"
                            />
                            <p className="mt-3 max-w-md text-sm leading-6 text-red-700">
                                {errorMessage}
                            </p>
                            <button
                                type="button"
                                onClick={() =>
                                    setReloadKey((key) => key + 1)
                                }
                                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                            >
                                <RefreshCw size={14} />
                                Try again
                            </button>
                        </div>
                    ) : payments.length === 0 ? (
                        <div className="flex min-h-52 flex-col items-center justify-center px-4 text-center">
                            <div className="flex size-12 items-center justify-center rounded-2xl bg-cream text-muted-foreground">
                                <Wallet size={22} />
                            </div>
                            <p className="mt-3 text-sm font-semibold text-forest">
                                No payments yet
                            </p>
                            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                                Payments appear here after you start a
                                payment for a collected request.
                            </p>
                            <Link
                                href="/dashboard/requests"
                                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-forest px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1B6747]"
                            >
                                View my requests
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {payments.map((payment) => (
                                <article
                                    key={payment.id}
                                    className="rounded-xl border border-border/70 p-4 transition-colors hover:border-emerald-200"
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link
                                                    href={`/dashboard/requests/${payment.requestId}`}
                                                    className="font-mono text-sm font-bold text-forest underline-offset-2 hover:underline"
                                                >
                                                    {payment.requestNumber ??
                                                        "Request unavailable"}
                                                </Link>

                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getPaymentAttemptBadgeClass(
                                                        payment.status
                                                    )}`}
                                                >
                                                    {formatPaymentStatusLabel(
                                                        payment.status
                                                    )}
                                                </span>

                                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                                                    {payment.gateway}
                                                </span>
                                            </div>

                                            <p className="mt-1.5 break-all font-mono text-[11px] text-muted-foreground">
                                                {payment.transactionId}
                                            </p>
                                        </div>

                                        <div className="shrink-0 sm:text-right">
                                            <p className="text-lg font-bold tracking-tight text-forest">
                                                {formatCurrency(
                                                    payment.amount
                                                )}
                                            </p>
                                            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                                {payment.currency}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border/60 pt-3 sm:grid-cols-4">
                                        <PaymentField
                                            label="Created"
                                            value={formatDateTime(
                                                payment.createdAt
                                            )}
                                        />

                                        <PaymentField
                                            label="Verified"
                                            value={
                                                payment.verifiedAt
                                                    ? formatDateTime(
                                                          payment.verifiedAt
                                                      )
                                                    : "Not verified"
                                            }
                                        />

                                        <PaymentField
                                            label="Paid"
                                            value={
                                                payment.paidAt
                                                    ? formatDateTime(
                                                          payment.paidAt
                                                      )
                                                    : "Not paid"
                                            }
                                        />

                                        <PaymentField
                                            label="Request"
                                            value={
                                                payment.requestStatus
                                                    ? `${payment.requestStatus.replaceAll(
                                                          "_",
                                                          " "
                                                      )} · ${
                                                          payment.requestPaymentStatus ??
                                                          "UNKNOWN"
                                                      }`
                                                    : "Unavailable"
                                            }
                                        />
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>

                {pagination && pagination.total > 0 && (
                    <div className="flex flex-col gap-3 border-t border-border bg-cream/30 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <p className="text-xs text-muted-foreground">
                            Showing{" "}
                            <span className="font-semibold text-forest">
                                {(pagination.page - 1) * pagination.limit +
                                    1}
                                –
                                {Math.min(
                                    pagination.page * pagination.limit,
                                    pagination.total
                                )}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-forest">
                                {pagination.total.toLocaleString("en-BD")}
                            </span>{" "}
                            payments
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() =>
                                    setPage((current) => current - 1)
                                }
                                disabled={!pagination.hasPreviousPage}
                                aria-label="Previous payment page"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={15} />
                                Previous
                            </button>

                            <span className="min-w-24 text-center text-xs font-medium text-muted-foreground">
                                Page {pagination.page} of{" "}
                                {pagination.totalPages}
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    setPage((current) => current + 1)
                                }
                                disabled={!pagination.hasNextPage}
                                aria-label="Next payment page"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
