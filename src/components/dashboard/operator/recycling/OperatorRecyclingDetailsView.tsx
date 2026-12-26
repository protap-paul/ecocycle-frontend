"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    LoaderCircle,
    Recycle,
    RefreshCw,
    Scale,
    UserRound,
    Wallet,
} from "lucide-react";

import {
    formatCurrency,
    formatDateTime,
    formatStatusLabel,
    formatWeight,
    getPaymentStatusBadgeClass,
    getRequestStatusBadgeClass,
} from "@/components/dashboard/customer/customer-request-utils";

import { getOperatorRecyclingDetails } from "@/lib/api/operator-recycling";

import type {
    OperatorRecyclingDetails,
    RecyclingDetails,
} from "@/types/recycling";

import RecyclingForm from "./RecyclingForm";

type OperatorRecyclingDetailsViewProps = {
    requestId: string;
};

type FlashMessage = {
    tone: "success" | "error";
    message: string;
};

export default function OperatorRecyclingDetailsView({
    requestId,
}: OperatorRecyclingDetailsViewProps) {
    const [details, setDetails] =
        useState<OperatorRecyclingDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [flashMessage, setFlashMessage] =
        useState<FlashMessage | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadDetails = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getOperatorRecyclingDetails(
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
                        : "Unable to load recycling details."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadDetails();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [requestId, reloadKey]);

    const handleSaved = (
        record: RecyclingDetails,
        message: string
    ) => {
        setDetails((current) =>
            current ? { ...current, recycling: record } : current
        );
        setFlashMessage({
            tone: "success",
            message: `${message} Processing is still required to complete the request.`,
        });
    };

    const handleProcessed = (
        _record: RecyclingDetails,
        message: string
    ) => {
        setFlashMessage({ tone: "success", message });
        // Re-fetch the authoritative request and record state.
        setReloadKey((key) => key + 1);
    };

    const handleRequestChanged = (message: string) => {
        setFlashMessage({ tone: "error", message });
        setReloadKey((key) => key + 1);
    };

    const totalCollectedWeight =
        details?.items.reduce(
            (total, item) => total + (item.actualWeight ?? 0),
            0
        ) ?? 0;

    return (
        <div className="space-y-5">
            <Link
                href="/operator/recycling"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-forest"
            >
                <ArrowLeft size={13} />
                Back to recycling queue
            </Link>

            {flashMessage && (
                <div
                    role={flashMessage.tone === "error" ? "alert" : "status"}
                    className={`flex items-start justify-between gap-3 rounded-xl border p-4 ${
                        flashMessage.tone === "error"
                            ? "border-red-200 bg-red-50"
                            : "border-emerald-200 bg-emerald-50"
                    }`}
                >
                    <div className="flex items-start gap-2.5">
                        {flashMessage.tone === "error" ? (
                            <AlertCircle
                                size={18}
                                className="mt-0.5 shrink-0 text-red-600"
                            />
                        ) : (
                            <CheckCircle2
                                size={18}
                                className="mt-0.5 shrink-0 text-emerald-600"
                            />
                        )}

                        <p
                            className={`text-sm leading-6 ${
                                flashMessage.tone === "error"
                                    ? "text-red-800"
                                    : "text-emerald-800"
                            }`}
                        >
                            {flashMessage.message}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setFlashMessage(null)}
                        aria-label="Dismiss message"
                        className="shrink-0 text-[11px] font-semibold text-muted-foreground hover:text-forest"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {isLoading ? (
                <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                    <LoaderCircle
                        size={32}
                        className="animate-spin text-emerald-600"
                    />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">
                        Loading recycling details...
                    </p>
                </div>
            ) : errorMessage && !details ? (
                <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-start gap-2.5">
                        <AlertCircle
                            size={20}
                            className="mt-0.5 shrink-0 text-red-600"
                        />
                        <div>
                            <p className="text-sm font-semibold text-red-800">
                                Recycling details unavailable
                            </p>
                            <p className="mt-1 text-sm leading-6 text-red-700">
                                {errorMessage}
                            </p>
                        </div>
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
            ) : details ? (
                <>
                    <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="font-mono text-xl font-bold tracking-tight text-forest">
                                        {details.request.requestNumber}
                                    </h1>

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getRequestStatusBadgeClass(
                                            details.request.status
                                        )}`}
                                    >
                                        {formatStatusLabel(
                                            details.request.status
                                        )}
                                    </span>

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getPaymentStatusBadgeClass(
                                            details.request.paymentStatus
                                        )}`}
                                    >
                                        Payment:{" "}
                                        {formatStatusLabel(
                                            details.request.paymentStatus
                                        )}
                                    </span>
                                </div>

                                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <UserRound size={12} />
                                    {details.request.customerName}
                                </p>

                                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Wallet size={12} />
                                    Final fee:{" "}
                                    {details.request.finalFee === null
                                        ? "Not set"
                                        : formatCurrency(
                                              details.request.finalFee
                                          )}
                                </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-emerald-100 bg-mint/40 px-3 py-2 text-forest">
                                <Scale size={15} className="text-emerald-700" />
                                <span className="text-sm font-bold">
                                    {formatWeight(totalCollectedWeight)}
                                </span>
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    collected
                                </span>
                            </div>
                        </div>
                    </section>

                    {details.recycling && (
                        <section className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="flex items-center gap-2 text-sm font-bold text-forest">
                                    <Recycle
                                        size={16}
                                        className="text-emerald-600"
                                    />
                                    Saved Recycling Record
                                </h2>

                                <span
                                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                        details.recycling
                                            .processingStatus ===
                                        "PROCESSED"
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-sky-50 text-sky-700"
                                    }`}
                                >
                                    {details.recycling.processingStatus}
                                </span>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {[
                                    {
                                        label: "Recyclable",
                                        value: formatWeight(
                                            details.recycling
                                                .recycledWeight
                                        ),
                                    },
                                    {
                                        label: "Non-recyclable",
                                        value: formatWeight(
                                            details.recycling
                                                .nonRecycledWeight
                                        ),
                                    },
                                    {
                                        label: "Collected",
                                        value: formatWeight(
                                            details.recycling
                                                .totalActualWeight
                                        ),
                                    },
                                    {
                                        label: "Processed At",
                                        value: details.recycling
                                            .processedAt
                                            ? formatDateTime(
                                                  details.recycling
                                                      .processedAt
                                              )
                                            : "Not processed",
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-xl border border-border/70 bg-cream/30 p-3"
                                    >
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            {item.label}
                                        </p>
                                        <p className="mt-1 text-xs font-semibold text-forest">
                                            {item.value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {details.recycling.notes && (
                                <p className="mt-3 whitespace-pre-wrap break-words rounded-xl border border-border/70 p-3 text-xs leading-5 text-muted-foreground">
                                    {details.recycling.notes}
                                </p>
                            )}
                        </section>
                    )}

                    {details.recycling?.processingStatus ===
                    "PROCESSED" ? (
                        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm sm:p-5">
                            <div className="flex items-start gap-2.5">
                                <CheckCircle2
                                    size={20}
                                    className="mt-0.5 shrink-0 text-emerald-600"
                                />
                                <div>
                                    <h2 className="text-sm font-bold text-forest">
                                        {details.request.status ===
                                        "COMPLETED"
                                            ? "Recycling completed"
                                            : "Record processed"}
                                    </h2>
                                    <p className="mt-1 text-xs leading-5 text-emerald-800">
                                        {details.request.status ===
                                        "COMPLETED"
                                            ? "This request has been completed. The recycling record is final and cannot be edited."
                                            : "The recycling record is processed. The request has not been marked completed yet; refresh or contact support if this persists."}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-4 overflow-x-auto rounded-xl border border-border/70 bg-white">
                                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-cream/50 text-[10px] uppercase tracking-wider text-muted-foreground">
                                            <th className="px-3 py-2.5 font-semibold">
                                                Category
                                            </th>
                                            <th className="px-3 py-2.5 font-semibold">
                                                Collected
                                            </th>
                                            <th className="px-3 py-2.5 font-semibold">
                                                Recyclable
                                            </th>
                                            <th className="px-3 py-2.5 font-semibold">
                                                Non-recyclable
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-border/70">
                                        {details.recycling.items.map(
                                            (item) => (
                                                <tr key={item.categoryId}>
                                                    <td className="px-3 py-2.5 font-semibold text-forest">
                                                        {item.name}
                                                    </td>
                                                    <td className="px-3 py-2.5 tabular-nums text-foreground">
                                                        {formatWeight(
                                                            item.actualWeight
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2.5 tabular-nums text-foreground">
                                                        {formatWeight(
                                                            item.recyclableWeight
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2.5 tabular-nums text-foreground">
                                                        {formatWeight(
                                                            item.nonRecyclableWeight
                                                        )}
                                                    </td>
                                                </tr>
                                            )
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    ) : details.canRecycle ? (
                        <section className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
                            <h2 className="flex items-center gap-2 text-sm font-bold text-forest">
                                <Recycle
                                    size={16}
                                    className="text-emerald-600"
                                />
                                Sort & Record Recycling
                            </h2>

                            <div className="mt-4">
                                <RecyclingForm
                                    key={
                                        details.recycling?.updatedAt ??
                                        "new"
                                    }
                                    requestId={details.request.id}
                                    items={details.items}
                                    record={details.recycling}
                                    canRecycle={details.canRecycle}
                                    onSaved={handleSaved}
                                    onProcessed={handleProcessed}
                                    onRequestChanged={
                                        handleRequestChanged
                                    }
                                />
                            </div>
                        </section>
                    ) : (
                        <section className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
                            <h2 className="flex items-center gap-2 text-sm font-bold text-forest">
                                <Recycle
                                    size={16}
                                    className="text-emerald-600"
                                />
                                Collected Categories
                            </h2>

                            <p className="mt-2 rounded-xl border border-dashed border-border p-3.5 text-xs leading-5 text-muted-foreground">
                                {details.request.status === "COMPLETED"
                                    ? "This request is already completed."
                                    : details.request.status ===
                                        "AWAITING_PAYMENT"
                                      ? "Recycling becomes available after the customer completes payment."
                                      : "Recycling is not available for this request right now."}
                            </p>

                            <div className="mt-3 space-y-2">
                                {details.items.map((item) => (
                                    <div
                                        key={item.categoryId}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3 text-xs"
                                    >
                                        <span className="font-semibold text-forest">
                                            {item.name}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {item.actualWeight === null
                                                ? "Weight pending"
                                                : formatWeight(
                                                      item.actualWeight
                                                  )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </>
            ) : null}
        </div>
    );
}
