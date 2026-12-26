"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowLeft,
    Ban,
    CheckCircle2,
    Clock3,
    CreditCard,
    LoaderCircle,
    RefreshCw,
    XCircle,
    type LucideIcon,
} from "lucide-react";

import {
    formatCurrency,
    formatDateTime,
    formatStatusLabel,
} from "@/components/dashboard/customer/customer-request-utils";

import { getCustomerRequestPayments } from "@/lib/api/customer-payment";

import type { CustomerRequestPayments } from "@/types/payment";

import {
    derivePaymentResultState,
    type PaymentResultKind,
} from "./payment-result-state";

import {
    formatPaymentStatusLabel,
    getPaymentAttemptBadgeClass,
    isLatestPaymentActive,
} from "./payment-utils";

type PaymentResultViewProps = {
    requestId: string | null;
};

type ResultTone = "emerald" | "amber" | "red" | "slate" | "violet";

const RESULT_CONFIG: Record<
    PaymentResultKind,
    {
        icon: LucideIcon;
        title: string;
        description: string;
        tone: ResultTone;
    }
> = {
    success: {
        icon: CheckCircle2,
        title: "Payment successful",
        description:
            "The server confirmed your payment and marked the collection request as paid.",
        tone: "emerald",
    },
    processing: {
        icon: Clock3,
        title: "Payment is processing",
        description:
            "The gateway has not finished confirming this payment yet. Refresh to check the server again.",
        tone: "amber",
    },
    failed: {
        icon: XCircle,
        title: "Payment failed",
        description:
            "No payment was confirmed for this request. You can try again from the request details page.",
        tone: "red",
    },
    cancelled: {
        icon: Ban,
        title: "Payment cancelled",
        description:
            "The payment was cancelled and no payment was confirmed. You can try again safely.",
        tone: "slate",
    },
    expired: {
        icon: Clock3,
        title: "Payment session expired",
        description:
            "The previous payment session expired. Start a new payment from the request details page.",
        tone: "amber",
    },
    duplicate: {
        icon: AlertCircle,
        title: "Payment needs review",
        description:
            "Another payment already settled this request. This transaction is kept for reconciliation.",
        tone: "violet",
    },
    "no-payment": {
        icon: CreditCard,
        title: "No payment recorded yet",
        description:
            "There is no payment attempt for this request yet.",
        tone: "slate",
    },
    "needs-review": {
        icon: AlertCircle,
        title: "Payment needs review",
        description:
            "The server has not confirmed a matching successful payment for this request. If money was deducted, please contact support.",
        tone: "violet",
    },
};

const TONE_CLASSES: Record<
    ResultTone,
    { card: string; icon: string; badge: string }
> = {
    emerald: {
        card: "border-emerald-200 bg-emerald-50/50",
        icon: "bg-emerald-100 text-emerald-700",
        badge: "bg-emerald-100 text-emerald-800",
    },
    amber: {
        card: "border-amber-200 bg-amber-50/50",
        icon: "bg-amber-100 text-amber-700",
        badge: "bg-amber-100 text-amber-800",
    },
    red: {
        card: "border-red-200 bg-red-50/50",
        icon: "bg-red-100 text-red-700",
        badge: "bg-red-100 text-red-800",
    },
    slate: {
        card: "border-border bg-cream/30",
        icon: "bg-muted text-muted-foreground",
        badge: "bg-muted text-muted-foreground",
    },
    violet: {
        card: "border-violet-200 bg-violet-50/50",
        icon: "bg-violet-100 text-violet-700",
        badge: "bg-violet-100 text-violet-800",
    },
};

function ResultField({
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
            <div className="mt-1 break-words text-xs font-medium text-forest">
                {value}
            </div>
        </div>
    );
}

export default function PaymentResultView({
    requestId,
}: PaymentResultViewProps) {
    const [details, setDetails] = useState<CustomerRequestPayments | null>(
        null
    );
    const [isLoading, setIsLoading] = useState(Boolean(requestId));
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        if (!requestId) {
            return;
        }

        let isCancelled = false;
        const controller = new AbortController();

        const loadStatus = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getCustomerRequestPayments(
                    requestId,
                    controller.signal
                );

                if (!isCancelled) {
                    setDetails(response.data);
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
                        : "Unable to check the payment status."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadStatus();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [requestId, reloadKey]);

    if (!requestId) {
        return (
            <div className="rounded-2xl border border-border/70 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                    <AlertCircle size={22} />
                </div>

                <h1 className="mt-4 text-lg font-bold text-forest">
                    No payment reference
                </h1>

                <p className="mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
                    This page needs a collection request reference. Open a
                    request from your list to check its payment.
                </p>

                <Link
                    href="/dashboard/requests"
                    className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1B6747]"
                >
                    <ArrowLeft size={14} />
                    Back to my requests
                </Link>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                <LoaderCircle
                    size={32}
                    className="animate-spin text-emerald-600"
                />
                <p className="mt-3 text-sm font-medium text-muted-foreground">
                    Checking payment status...
                </p>
            </div>
        );
    }

    if (errorMessage || !details) {
        return (
            <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-5 sm:p-6"
            >
                <div className="flex items-start gap-2.5">
                    <AlertCircle
                        size={20}
                        className="mt-0.5 shrink-0 text-red-600"
                    />
                    <div>
                        <p className="text-sm font-semibold text-red-800">
                            Unable to check this payment
                        </p>
                        <p className="mt-1 text-sm leading-6 text-red-700">
                            {errorMessage ||
                                "This payment could not be found."}
                        </p>
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setReloadKey((key) => key + 1)}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                    >
                        <RefreshCw size={14} />
                        Try again
                    </button>

                    <Link
                        href="/dashboard/requests"
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                    >
                        <ArrowLeft size={14} />
                        My requests
                    </Link>
                </div>
            </div>
        );
    }

    const latestPayment = details.payments[0] ?? null;

    const kind = derivePaymentResultState({
        requestStatus: details.request.status,
        requestPaymentStatus: details.request.paymentStatus,
        latestPaymentStatus: latestPayment?.status ?? null,
    });

    const config = RESULT_CONFIG[kind];
    const tone = TONE_CLASSES[config.tone];
    const Icon = config.icon;

    const canRetry =
        details.request.status === "AWAITING_PAYMENT" &&
        details.request.paymentStatus !== "PAID" &&
        details.request.finalFee !== null &&
        details.request.finalFee > 0 &&
        !isLatestPaymentActive(latestPayment);

    return (
        <div className="space-y-5">
            <div className={`rounded-2xl border p-5 sm:p-6 ${tone.card}`}>
                <div className="flex items-start gap-4">
                    <div
                        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${tone.icon}`}
                    >
                        <Icon size={24} />
                    </div>

                    <div className="min-w-0">
                        <p
                            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${tone.badge}`}
                        >
                            Server-checked status
                        </p>

                        <h1 className="mt-2 text-xl font-bold tracking-tight text-forest sm:text-2xl">
                            {config.title}
                        </h1>

                        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                            {config.description}
                        </p>
                    </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/70 pt-4 sm:grid-cols-4">
                    <ResultField
                        label="Request"
                        value={
                            <Link
                                href={`/dashboard/requests/${details.request.id}`}
                                className="font-mono underline-offset-2 hover:underline"
                            >
                                {details.request.requestNumber}
                            </Link>
                        }
                    />

                    <ResultField
                        label="Final Fee"
                        value={
                            details.request.finalFee === null
                                ? "Not set"
                                : formatCurrency(details.request.finalFee)
                        }
                    />

                    <ResultField
                        label="Request Status"
                        value={formatStatusLabel(details.request.status)}
                    />

                    <ResultField
                        label="Payment Status"
                        value={formatStatusLabel(
                            details.request.paymentStatus
                        )}
                    />

                    <ResultField
                        label="Latest Attempt"
                        value={
                            latestPayment ? (
                                <span
                                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${getPaymentAttemptBadgeClass(
                                        latestPayment.status
                                    )}`}
                                >
                                    {formatPaymentStatusLabel(
                                        latestPayment.status
                                    )}
                                </span>
                            ) : (
                                "None"
                            )
                        }
                    />

                    <ResultField
                        label="Attempt Amount"
                        value={
                            latestPayment
                                ? `${formatCurrency(
                                      latestPayment.amount
                                  )} ${latestPayment.currency}`
                                : "—"
                        }
                    />

                    <ResultField
                        label="Transaction"
                        value={
                            latestPayment ? (
                                <span className="break-all font-mono text-[11px]">
                                    {latestPayment.transactionId}
                                </span>
                            ) : (
                                "—"
                            )
                        }
                    />

                    <ResultField
                        label="Created"
                        value={
                            latestPayment
                                ? formatDateTime(latestPayment.createdAt)
                                : "—"
                        }
                    />
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                >
                    <RefreshCw size={14} />
                    Refresh status
                </button>

                {canRetry && (
                    <Link
                        href={`/dashboard/requests/${details.request.id}`}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                        <CreditCard size={14} />
                        Try payment again
                    </Link>
                )}

                <Link
                    href={`/dashboard/requests/${details.request.id}`}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                >
                    <ArrowLeft size={14} />
                    View request
                </Link>

                <Link
                    href="/dashboard/payments"
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-white px-4 text-xs font-semibold text-forest transition-colors hover:bg-mint"
                >
                    <CreditCard size={14} />
                    Payment history
                </Link>
            </div>

            <p className="max-w-3xl text-[11px] leading-5 text-muted-foreground">
                This page always re-checks the status from the server.
                Gateway redirect parameters are never used as proof of
                payment.
            </p>
        </div>
    );
}
