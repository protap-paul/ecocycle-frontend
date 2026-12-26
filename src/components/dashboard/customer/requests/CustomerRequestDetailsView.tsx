"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowLeft,
    Ban,
    CalendarCheck,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Clock3,
    CreditCard,
    History,
    ImageOff,
    Link2,
    LoaderCircle,
    Mail,
    MapPin,
    Package,
    Phone,
    Recycle,
    RefreshCw,
    Scale,
    Truck,
    UserRound,
    Wallet,
    X,
} from "lucide-react";

import {
    cancelCustomerCollectionRequest,
    getCustomerCollectionRequestById,
} from "@/lib/api/customer-collection-request";

import { getCustomerRequestPayments } from "@/lib/api/customer-payment";

import type {
    CollectionRequestDetails,
    CollectionRequestStatus,
} from "@/types/collection-request";
import type { CustomerRequestPayments } from "@/types/payment";

import { getSafeExternalUrl } from "@/lib/utils";

import PayNowButton from "@/components/dashboard/customer/payments/PayNowButton";
import {
    canRetryPayment,
    formatPaymentStatusLabel,
    getPaymentAttemptBadgeClass,
} from "@/components/dashboard/customer/payments/payment-utils";

import RecyclingVisibilitySummary from "@/components/dashboard/shared/RecyclingVisibilitySummary";

import CancelRequestDialog from "./CancelRequestDialog";

import {
    REQUEST_STATUS_COLORS,
    formatCurrency,
    formatDate,
    formatDateTime,
    formatStatusLabel,
    formatWeight,
    getPaymentStatusBadgeClass,
    getRequestStatusBadgeClass,
} from "../customer-request-utils";

const CANCELLABLE_STATUSES: CollectionRequestStatus[] = [
    "REQUESTED",
    "APPROVED",
    "SCHEDULED",
];

const PICKUP_CONFIRMED_STATUSES: CollectionRequestStatus[] = [
    "SCHEDULED",
    "COLLECTED",
    "AWAITING_PAYMENT",
    "PAID",
    "COMPLETED",
];

// Terminal statuses keep any stored schedule as historical information.
const HISTORICAL_SCHEDULE_STATUSES: CollectionRequestStatus[] = [
    "REJECTED",
    "CANCELLED",
];

type CustomerRequestDetailsViewProps = {
    requestId: string;
};

function InfoTile({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="rounded-xl border border-border/70 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {icon}
                {label}
            </p>

            <div className="mt-1.5 text-sm font-medium text-forest">
                {value}
            </div>
        </div>
    );
}

function SectionCard({
    icon,
    title,
    children,
    action,
}: {
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
    action?: React.ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-bold text-forest">
                    <span className="text-emerald-600">{icon}</span>
                    {title}
                </h2>

                {action}
            </div>

            <div className="mt-4">{children}</div>
        </section>
    );
}

export default function CustomerRequestDetailsView({
    requestId,
}: CustomerRequestDetailsViewProps) {
    const [request, setRequest] =
        useState<CollectionRequestDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);

    const [requestPayments, setRequestPayments] =
        useState<CustomerRequestPayments | null>(null);
    const [isLoadingPayments, setIsLoadingPayments] = useState(true);
    const [paymentsError, setPaymentsError] = useState("");
    const [paymentsReloadKey, setPaymentsReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        const loadRequest = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response =
                    await getCustomerCollectionRequestById(requestId);

                if (!isCancelled) {
                    setRequest(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load this collection request."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadRequest();

        return () => {
            isCancelled = true;
        };
    }, [requestId, reloadKey]);

    // Payment state is always read from the backend; a failed payment fetch
    // never blocks the request details.
    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadPayments = async () => {
            setIsLoadingPayments(true);
            setPaymentsError("");

            try {
                const response = await getCustomerRequestPayments(
                    requestId,
                    controller.signal
                );

                if (!isCancelled) {
                    setRequestPayments(response.data);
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

                setPaymentsError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load payment information."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoadingPayments(false);
                }
            }
        };

        void loadPayments();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [requestId, paymentsReloadKey]);

    const handleCancelRequest = async () => {
        setIsCancelling(true);

        try {
            const response = await cancelCustomerCollectionRequest(
                requestId
            );

            setRequest(response.data);
            setSuccessMessage(response.message);
            setIsCancelDialogOpen(false);
        } finally {
            setIsCancelling(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                <LoaderCircle
                    size={32}
                    className="animate-spin text-emerald-600"
                />
                <p className="mt-3 text-sm font-medium text-muted-foreground">
                    Loading request details...
                </p>
            </div>
        );
    }

    if (errorMessage || !request) {
        return (
            <div className="space-y-4">
                <Link
                    href="/dashboard/requests"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-forest"
                >
                    <ArrowLeft size={13} />
                    Back to my requests
                </Link>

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
                                Request unavailable
                            </p>
                            <p className="mt-1 text-sm leading-6 text-red-700">
                                {errorMessage ||
                                    "This request could not be found."}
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
            </div>
        );
    }

    const canCancel = CANCELLABLE_STATUSES.includes(request.status);

    const hasScheduledPickup =
        Boolean(request.scheduledPickupDate) &&
        Boolean(request.scheduledPickupTime);

    const isActiveSchedule =
        hasScheduledPickup &&
        PICKUP_CONFIRMED_STATUSES.includes(request.status);

    const isHistoricalSchedule =
        hasScheduledPickup &&
        HISTORICAL_SCHEDULE_STATUSES.includes(request.status);

    const collectedWeight = request.items.reduce(
        (total, item) => total + (item.actualWeight ?? 0),
        0
    );

    const hasActualWeights = request.items.some(
        (item) => item.actualWeight !== null
    );

    const safeCollectionProofUrl = getSafeExternalUrl(
        request.collectionProofUrl
    );

    const hasCollectionMetadata =
        Boolean(safeCollectionProofUrl) ||
        Boolean(request.collectionNotes) ||
        Boolean(request.collectedAt);

    const latestPayment = requestPayments?.payments[0] ?? null;

    const showPaymentSection =
        request.status === "AWAITING_PAYMENT" ||
        request.status === "PAID" ||
        request.status === "COMPLETED" ||
        request.paymentStatus !== "UNPAID" ||
        (requestPayments?.payments.length ?? 0) > 0;

    const canPay = canRetryPayment(
        {
            status: request.status,
            paymentStatus: request.paymentStatus,
            finalFee: request.finalFee,
        },
        latestPayment
    );

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <Link
                        href="/dashboard/requests"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-forest"
                    >
                        <ArrowLeft size={13} />
                        Back to my requests
                    </Link>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <h1 className="font-mono text-xl font-bold tracking-tight text-forest sm:text-2xl">
                            {request.requestNumber}
                        </h1>

                        <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getRequestStatusBadgeClass(
                                request.status
                            )}`}
                        >
                            {formatStatusLabel(request.status)}
                        </span>

                        <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getPaymentStatusBadgeClass(
                                request.paymentStatus
                            )}`}
                        >
                            Payment: {formatStatusLabel(request.paymentStatus)}
                        </span>
                    </div>

                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays size={12} />
                        Submitted {formatDateTime(request.createdAt)}
                    </p>
                </div>

                {canCancel && (
                    <button
                        type="button"
                        onClick={() => setIsCancelDialogOpen(true)}
                        className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100"
                    >
                        <Ban size={15} />
                        Cancel Request
                    </button>
                )}
            </div>

            {successMessage && (
                <div
                    role="status"
                    className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
                >
                    <div className="flex items-start gap-2.5">
                        <CheckCircle2
                            size={19}
                            className="mt-0.5 shrink-0 text-emerald-600"
                        />
                        <p className="text-sm leading-6 text-emerald-800">
                            {successMessage}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSuccessMessage("")}
                        aria-label="Dismiss message"
                        className="shrink-0 rounded-md p-1 text-emerald-700 transition-colors hover:bg-emerald-100"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Fee and weight summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        label: "Estimated Fee",
                        value: formatCurrency(request.estimatedFee),
                        icon: Wallet,
                    },
                    {
                        label: "Final Fee",
                        value:
                            request.finalFee === null
                                ? "Pending"
                                : formatCurrency(request.finalFee),
                        icon: CreditCard,
                    },
                    {
                        label: "Estimated Weight",
                        value: formatWeight(
                            request.items.reduce(
                                (total, item) =>
                                    total + item.estimatedWeight,
                                0
                            )
                        ),
                        icon: Scale,
                    },
                    {
                        label: "Actual Collected",
                        value: hasActualWeights
                            ? formatWeight(collectedWeight)
                            : "Pending",
                        icon: Package,
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm"
                        >
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                <Icon size={13} />
                                {item.label}
                            </p>

                            <p className="mt-2 text-xl font-bold tracking-tight text-forest">
                                {item.value}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <SectionCard
                    icon={<MapPin size={16} />}
                    title="Pickup Information"
                >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <InfoTile
                                icon={<MapPin size={12} />}
                                label="Pickup Address"
                                value={request.pickupAddress}
                            />
                        </div>

                        <InfoTile
                            icon={<MapPin size={12} />}
                            label="Service Area"
                            value={`${request.serviceArea.name}, ${request.serviceArea.city}`}
                        />

                        <InfoTile
                            icon={<Clock3 size={12} />}
                            label="Preferred Pickup"
                            value={
                                <>
                                    <p>
                                        {formatDate(
                                            request.preferredPickupDate
                                        )}
                                    </p>
                                    <p className="mt-0.5 text-xs font-normal text-muted-foreground">
                                        {request.preferredPickupTime}
                                    </p>
                                    <p className="mt-1 text-[11px] font-normal text-muted-foreground">
                                        Customer&apos;s requested window, not
                                        a confirmed schedule.
                                    </p>
                                </>
                            }
                        />

                        <div className="sm:col-span-2">
                            <InfoTile
                                icon={<ClipboardList size={12} />}
                                label="Additional Instructions"
                                value={
                                    request.pickupInstructions ||
                                    "None provided"
                                }
                            />
                        </div>
                    </div>
                </SectionCard>

                <SectionCard
                    icon={<Truck size={16} />}
                    title="Assigned Operator"
                >
                    {request.assignedOperator ? (
                        <div className="flex flex-col gap-3 rounded-xl bg-cream/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex size-11 items-center justify-center rounded-full bg-forest text-white">
                                    <UserRound size={19} />
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-forest">
                                        {request.assignedOperator.name}
                                    </p>

                                    <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                                        <Mail size={11} />
                                        {request.assignedOperator.email}
                                    </p>
                                </div>
                            </div>

                            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Phone size={12} />
                                {request.assignedOperator.phoneNumber ||
                                    "No phone"}
                            </p>
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                            No operator has been assigned yet. You will be
                            notified when an operator is assigned.
                        </div>
                    )}
                </SectionCard>
            </div>

            {(isActiveSchedule || isHistoricalSchedule) && (
                <SectionCard
                    icon={
                        isHistoricalSchedule ? (
                            <History size={16} />
                        ) : (
                            <CalendarCheck size={16} />
                        )
                    }
                    title={
                        isHistoricalSchedule
                            ? "Scheduled Pickup (Historical)"
                            : "Confirmed Scheduled Pickup"
                    }
                >
                    <div
                        className={`rounded-xl border p-4 ${
                            isHistoricalSchedule
                                ? "border-amber-200 bg-amber-50/40"
                                : "border-emerald-200 bg-emerald-50/50"
                        }`}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                    isHistoricalSchedule
                                        ? "bg-amber-100 text-amber-800"
                                        : "bg-emerald-100 text-emerald-800"
                                }`}
                            >
                                {isHistoricalSchedule ? (
                                    <History size={11} />
                                ) : (
                                    <CheckCircle2 size={11} />
                                )}

                                {isHistoricalSchedule
                                    ? "Historical · No longer active"
                                    : "Confirmed schedule"}
                            </p>

                            <p className="text-[11px] text-muted-foreground">
                                {isHistoricalSchedule
                                    ? `Request is ${formatStatusLabel(
                                          request.status
                                      )}`
                                    : "Set by the assigned Operator"}
                            </p>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <InfoTile
                                icon={<CalendarDays size={12} />}
                                label="Scheduled Date"
                                value={
                                    request.scheduledPickupDate
                                        ? formatDate(
                                              request.scheduledPickupDate
                                          )
                                        : "Not set"
                                }
                            />

                            <InfoTile
                                icon={<Clock3 size={12} />}
                                label="Scheduled Time"
                                value={
                                    request.scheduledPickupTime ??
                                    "Not set"
                                }
                            />

                            <InfoTile
                                icon={<CalendarCheck size={12} />}
                                label="Scheduled On"
                                value={
                                    request.scheduledAt
                                        ? formatDateTime(
                                              request.scheduledAt
                                          )
                                        : "Not recorded"
                                }
                            />
                        </div>

                        {isHistoricalSchedule && (
                            <p className="mt-3 text-[11px] leading-5 text-amber-800">
                                This request is no longer active. The
                                schedule above is kept for reference only.
                            </p>
                        )}
                    </div>
                </SectionCard>
            )}

            {/* Waste categories */}
            <SectionCard
                icon={<Recycle size={16} />}
                title="Waste Categories"
            >
                <div className="space-y-3">
                    {request.items.map((item, index) => (
                        <div
                            key={`${item.categoryId}-${index}`}
                            className="rounded-xl border border-border/70 p-3.5"
                        >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex min-w-0 items-start gap-2.5">
                                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-emerald-50">
                                        {item.image ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            <ImageOff
                                                size={15}
                                                className="text-emerald-700"
                                            />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-forest">
                                            {item.name}
                                        </p>

                                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                                            Saved price:{" "}
                                            {formatCurrency(item.pricePerKg)}{" "}
                                            / kg
                                        </p>

                                        {item.description && (
                                            <p className="mt-1 text-xs italic text-foreground/70">
                                                {item.description}
                                            </p>
                                        )}

                                        {item.wasteImage && (
                                            <a
                                                href={item.wasteImage}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-1 inline-block text-[11px] font-semibold text-emerald-700 underline underline-offset-2"
                                            >
                                                View waste image
                                            </a>
                                        )}
                                    </div>
                                </div>

                                <div className="grid shrink-0 grid-cols-2 gap-3 text-xs sm:text-right">
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Estimated
                                        </p>
                                        <p className="mt-0.5 font-semibold text-forest">
                                            {formatWeight(
                                                item.estimatedWeight
                                            )}
                                        </p>
                                        <p className="text-muted-foreground">
                                            {formatCurrency(
                                                item.estimatedLineTotal
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Actual
                                        </p>
                                        <p className="mt-0.5 font-semibold text-forest">
                                            {item.actualWeight === null
                                                ? "Pending"
                                                : formatWeight(
                                                      item.actualWeight
                                                  )}
                                        </p>
                                        <p className="text-muted-foreground">
                                            {item.actualLineTotal === null
                                                ? "Pending"
                                                : formatCurrency(
                                                      item.actualLineTotal
                                                  )}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </SectionCard>

            {/* Collection and recycling */}
            <SectionCard
                icon={<Package size={16} />}
                title="Collection & Recycling Summary"
            >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <InfoTile
                        icon={<Truck size={12} />}
                        label="Collection Status"
                        value={formatStatusLabel(request.status)}
                    />

                    <InfoTile
                        icon={<Scale size={12} />}
                        label="Collected Weight"
                        value={
                            hasActualWeights
                                ? formatWeight(collectedWeight)
                                : "Pending collection"
                        }
                    />

                    <InfoTile
                        icon={<Recycle size={12} />}
                        label="Recycled Weight"
                        value={
                            request.recycling
                                ? formatWeight(
                                      request.recycling.recycledWeight
                                  )
                                : "Pending processing"
                        }
                    />
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {hasCollectionMetadata && (
                        <div className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 sm:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                                    <CheckCircle2 size={11} />
                                    {request.collectedAt
                                        ? "Collection Recorded"
                                        : "Collection Details"}
                                </p>

                                {request.collectedAt && (
                                    <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                        <CalendarDays size={11} />
                                        {formatDateTime(
                                            request.collectedAt
                                        )}
                                    </p>
                                )}
                            </div>

                            <div className="mt-3 min-w-0 space-y-3">
                                {safeCollectionProofUrl && (
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Collection Proof
                                        </p>

                                        <a
                                            href={safeCollectionProofUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-1 inline-flex max-w-full items-center gap-1.5 text-xs font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
                                        >
                                            <Link2
                                                size={12}
                                                className="shrink-0"
                                            />
                                            View collection proof
                                        </a>
                                    </div>
                                )}

                                {request.collectionNotes && (
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Collection Notes
                                        </p>

                                        <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-foreground">
                                            {request.collectionNotes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <RecyclingVisibilitySummary
                        recycling={request.recycling}
                    />
                </div>
            </SectionCard>

            {/* Payment */}
            {showPaymentSection && (
                <SectionCard icon={<Wallet size={16} />} title="Payment">
                    {isLoadingPayments ? (
                        <div className="flex items-center gap-2 rounded-xl border border-border/70 p-4 text-sm text-muted-foreground">
                            <LoaderCircle
                                size={16}
                                className="animate-spin text-emerald-600"
                            />
                            Loading payment information...
                        </div>
                    ) : paymentsError ? (
                        <div
                            role="alert"
                            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <p className="text-sm leading-6 text-red-700">
                                {paymentsError}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setPaymentsReloadKey(
                                        (key) => key + 1
                                    )
                                }
                                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 transition-colors hover:text-red-900"
                            >
                                <RefreshCw size={15} />
                                Try again
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <InfoTile
                                    icon={<Wallet size={12} />}
                                    label="Amount Due"
                                    value={
                                        request.finalFee === null
                                            ? "Pending collection"
                                            : `${formatCurrency(
                                                  request.finalFee
                                              )} BDT`
                                    }
                                />

                                <InfoTile
                                    icon={<CreditCard size={12} />}
                                    label="Payment Status"
                                    value={formatStatusLabel(
                                        request.paymentStatus
                                    )}
                                />

                                <InfoTile
                                    icon={<History size={12} />}
                                    label="Latest Attempt"
                                    value={
                                        latestPayment
                                            ? formatPaymentStatusLabel(
                                                  latestPayment.status
                                              )
                                            : "No attempts yet"
                                    }
                                />
                            </div>

                            {latestPayment && (
                                <div className="min-w-0 rounded-xl border border-border/70 bg-cream/30 p-3.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getPaymentAttemptBadgeClass(
                                                latestPayment.status
                                            )}`}
                                        >
                                            {formatPaymentStatusLabel(
                                                latestPayment.status
                                            )}
                                        </span>

                                        <p className="text-[11px] text-muted-foreground">
                                            Started{" "}
                                            {formatDateTime(
                                                latestPayment.createdAt
                                            )}
                                        </p>
                                    </div>

                                    <p className="mt-2 break-all font-mono text-[11px] text-muted-foreground">
                                        {latestPayment.transactionId}
                                    </p>

                                    {latestPayment.paidAt && (
                                        <p className="mt-1 text-[11px] font-medium text-emerald-700">
                                            Paid{" "}
                                            {formatDateTime(
                                                latestPayment.paidAt
                                            )}
                                        </p>
                                    )}

                                    {!latestPayment.paidAt &&
                                        latestPayment.verifiedAt && (
                                            <p className="mt-1 text-[11px] font-medium text-sky-700">
                                                Gateway verified{" "}
                                                {formatDateTime(
                                                    latestPayment.verifiedAt
                                                )}
                                            </p>
                                        )}
                                </div>
                            )}

                            {request.paymentStatus === "PAID" ? (
                                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5">
                                    <CheckCircle2
                                        size={16}
                                        className="mt-0.5 shrink-0 text-emerald-600"
                                    />
                                    <p className="text-xs leading-5 text-emerald-800">
                                        Payment confirmed. This request has
                                        been paid.
                                    </p>
                                </div>
                            ) : canPay ? (
                                <div className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-xs font-semibold text-forest">
                                            Pay securely with SSLCommerz
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                                            The final amount is calculated
                                            by the server.
                                        </p>
                                    </div>

                                    <PayNowButton
                                        requestId={request.id}
                                        amount={request.finalFee ?? 0}
                                    />
                                </div>
                            ) : latestPayment &&
                              (latestPayment.status === "PENDING" ||
                                  latestPayment.status ===
                                      "VERIFIED") ? (
                                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
                                    <Clock3
                                        size={16}
                                        className="mt-0.5 shrink-0 text-amber-600"
                                    />
                                    <p className="text-xs leading-5 text-amber-800">
                                        A payment is in progress. Refresh
                                        this page to see the latest status.
                                    </p>
                                </div>
                            ) : (
                                <p className="rounded-xl border border-dashed border-border p-3.5 text-xs leading-5 text-muted-foreground">
                                    Payment is not available for this
                                    request.
                                </p>
                            )}
                        </div>
                    )}
                </SectionCard>
            )}

            {request.rejection && (
                <section className="rounded-2xl border border-red-200 bg-red-50/50 p-4 shadow-sm sm:p-5">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-forest">
                        <span className="text-red-600">
                            <Ban size={16} />
                        </span>
                        Rejection Information
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-red-800">
                        {request.rejection.reason}
                    </p>

                    <p className="mt-1 text-[11px] text-red-700">
                        Rejected {formatDateTime(request.rejection.rejectedAt)}
                    </p>
                </section>
            )}

            {/* Timeline */}
            <SectionCard
                icon={<History size={16} />}
                title="Request Timeline"
            >
                {request.timeline.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No timeline entries recorded yet.
                    </p>
                ) : (
                    <ol className="space-y-5 border-l border-border pl-5">
                        {request.timeline.map((entry, index) => (
                            <li
                                key={`${entry.status}-${entry.createdAt}-${index}`}
                                className="relative"
                            >
                                <span
                                    className="absolute -left-[26px] top-1.5 size-2.5 rounded-full ring-4 ring-white"
                                    style={{
                                        backgroundColor:
                                            REQUEST_STATUS_COLORS[
                                                entry.status
                                            ],
                                    }}
                                />

                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getRequestStatusBadgeClass(
                                            entry.status
                                        )}`}
                                    >
                                        {formatStatusLabel(entry.status)}
                                    </span>

                                    <span className="text-[11px] font-medium capitalize text-muted-foreground">
                                        {entry.actorRole}
                                    </span>

                                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                        <CalendarDays size={11} />
                                        {formatDateTime(entry.createdAt)}
                                    </span>
                                </div>

                                <p className="mt-1.5 text-sm leading-6 text-foreground">
                                    {entry.message}
                                </p>
                            </li>
                        ))}
                    </ol>
                )}
            </SectionCard>

            {isCancelDialogOpen && (
                <CancelRequestDialog
                    request={request}
                    isSubmitting={isCancelling}
                    onConfirm={handleCancelRequest}
                    onClose={() => setIsCancelDialogOpen(false)}
                />
            )}
        </div>
    );
}
