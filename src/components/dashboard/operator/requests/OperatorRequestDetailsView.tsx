"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
    AlertCircle,
    ArrowLeft,
    CalendarCheck,
    CalendarClock,
    CalendarDays,
    CheckCircle2,
    Clock3,
    CreditCard,
    FileQuestion,
    History,
    ImageOff,
    Link2,
    Mail,
    MapPin,
    PackageCheck,
    Phone,
    Recycle,
    RefreshCw,
    Scale,
    StickyNote,
    Truck,
    UserRound,
    Wallet,
    X,
} from "lucide-react";

import {
    getOperatorAssignedRequestById,
    OperatorRequestApiError,
} from "@/lib/api/operator-request";

import type { OperatorAssignedRequestDetails } from "@/types/operator-request";

import type { CollectionRequestStatus } from "@/types/collection-request";

import {
    REQUEST_STATUS_COLORS,
    formatCurrency,
    formatDate,
    formatDateTime,
    formatStatusLabel,
    formatWeight,
    getPaymentStatusBadgeClass,
    getRequestStatusBadgeClass,
} from "@/components/dashboard/customer/customer-request-utils";

import SchedulePickupForm from "./SchedulePickupForm";
import CollectWasteForm from "./CollectWasteForm";

type OperatorRequestDetailsViewProps = {
    requestId: string;
};

// Statuses where a scheduled pickup is still part of the active workflow.
const ACTIVE_SCHEDULE_STATUSES: CollectionRequestStatus[] = [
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

function InfoTile({
    icon,
    label,
    value,
}: {
    icon: ReactNode;
    label: string;
    value: ReactNode;
}) {
    return (
        <div className="rounded-xl border border-border/70 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {icon}
                {label}
            </p>

            <div className="mt-1.5 break-words text-sm font-medium text-forest">
                {value}
            </div>
        </div>
    );
}

function SectionCard({
    icon,
    title,
    description,
    children,
}: {
    icon: ReactNode;
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-forest">
                <span className="text-emerald-600">{icon}</span>
                {title}
            </h2>

            {description && (
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {description}
                </p>
            )}

            <div className="mt-4">{children}</div>
        </section>
    );
}

function SummaryCard({
    icon,
    label,
    value,
    hint,
}: {
    icon: ReactNode;
    label: string;
    value: string;
    hint?: string;
}) {
    return (
        <div className="rounded-2xl border border-border/70 bg-white p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span className="text-emerald-600">{icon}</span>
                {label}
            </p>

            <p className="mt-2 text-xl font-bold tracking-tight text-forest">
                {value}
            </p>

            {hint && (
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                    {hint}
                </p>
            )}
        </div>
    );
}

export default function OperatorRequestDetailsView({
    requestId,
}: OperatorRequestDetailsViewProps) {
    const [request, setRequest] =
        useState<OperatorAssignedRequestDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [isNotFound, setIsNotFound] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [workflowNotice, setWorkflowNotice] = useState("");
    const [collectionSuccessMessage, setCollectionSuccessMessage] =
        useState("");

    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadRequest = async () => {
            setIsLoading(true);
            setErrorMessage("");
            setIsNotFound(false);

            try {
                const response =
                    await getOperatorAssignedRequestById(
                        requestId,
                        controller.signal
                    );

                if (!isCancelled) {
                    setRequest(response.data);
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

                setIsNotFound(
                    error instanceof OperatorRequestApiError &&
                        error.status === 404
                );

                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : "Unable to load this assigned request."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadRequest();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [requestId, reloadKey]);

    const handleScheduled = (
        updatedRequest: OperatorAssignedRequestDetails
    ) => {
        setRequest(updatedRequest);
        setWorkflowNotice("");
    };

    const handleCollected = (
        updatedRequest: OperatorAssignedRequestDetails,
        message: string
    ) => {
        setRequest(updatedRequest);
        setWorkflowNotice("");
        setCollectionSuccessMessage(message);
    };

    // A 409/404 means the request changed (or was reassigned) while a form
    // was submitting: keep the server message and reload the details.
    const handleRequestChanged = (message: string) => {
        setWorkflowNotice(message);
        setCollectionSuccessMessage("");
        setReloadKey((key) => key + 1);
    };

    if (isLoading) {
        return (
            <div className="space-y-5" aria-busy="true">
                <div className="h-24 animate-pulse rounded-2xl border border-border/70 bg-white" />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {[0, 1, 2].map((item) => (
                        <div
                            key={item}
                            className="h-24 animate-pulse rounded-2xl border border-border/70 bg-white"
                        />
                    ))}
                </div>

                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    {[0, 1].map((item) => (
                        <div
                            key={item}
                            className="h-64 animate-pulse rounded-2xl border border-border/70 bg-white"
                        />
                    ))}
                </div>

                <div className="h-56 animate-pulse rounded-2xl border border-border/70 bg-white" />
                <div className="h-64 animate-pulse rounded-2xl border border-border/70 bg-white" />
            </div>
        );
    }

    if (isNotFound) {
        return (
            <div className="space-y-4">
                <Link
                    href="/operator/requests"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-forest"
                >
                    <ArrowLeft size={13} />
                    Back to My Assigned Requests
                </Link>

                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                        <FileQuestion size={26} />
                    </div>

                    <h1 className="mt-4 text-base font-bold text-forest">
                        Request not found
                    </h1>

                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                        This request may have been reassigned to another
                        Operator or may no longer exist.
                    </p>

                    <Link
                        href="/operator/requests"
                        className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1B6747]"
                    >
                        <ArrowLeft size={14} />
                        Back to My Assigned Requests
                    </Link>
                </div>
            </div>
        );
    }

    if (errorMessage || !request) {
        return (
            <div className="space-y-4">
                <Link
                    href="/operator/requests"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-forest"
                >
                    <ArrowLeft size={13} />
                    Back to My Assigned Requests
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
                                    "This request could not be loaded."}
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

    const hasScheduledPickup =
        Boolean(request.scheduledPickupDate) &&
        Boolean(request.scheduledPickupTime);

    const isActiveSchedule =
        hasScheduledPickup &&
        ACTIVE_SCHEDULE_STATUSES.includes(request.status);

    const isHistoricalSchedule =
        hasScheduledPickup &&
        HISTORICAL_SCHEDULE_STATUSES.includes(request.status);

    const canSchedule = request.status === "APPROVED";

    const hasCollectionRecord =
        request.collectedAt !== null || request.finalFee !== null;

    const totalActualWeight = request.wasteCategories.some(
        (item) => item.actualWeight !== null
    )
        ? request.wasteCategories.reduce(
              (total, item) => total + (item.actualWeight ?? 0),
              0
          )
        : null;

    return (
        <div className="space-y-5">
            {/* Request header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <Link
                        href="/operator/requests"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-forest"
                    >
                        <ArrowLeft size={13} />
                        Back to My Assigned Requests
                    </Link>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <h1 className="font-mono text-xl font-bold tracking-tight text-forest sm:text-2xl">
                            {request.requestNumber}
                        </h1>

                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${getRequestStatusBadgeClass(
                                request.status
                            )}`}
                        >
                            <span className="size-1.5 rounded-full bg-current opacity-70" />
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
                        Assigned {formatDateTime(request.createdAt)}
                    </p>
                </div>

                <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-emerald-100 bg-mint/50 px-3 py-2 text-xs font-semibold text-forest">
                    <Truck size={14} />
                    Operator Assignment
                </div>
            </div>

            {/* Estimated summary */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <SummaryCard
                    icon={<Scale size={13} />}
                    label="Total Estimated Weight"
                    value={formatWeight(request.totalEstimatedWeight)}
                    hint="Sum of the estimated category weights"
                />

                <SummaryCard
                    icon={<Wallet size={13} />}
                    label="Total Estimated Fee"
                    value={formatCurrency(request.estimatedFee)}
                    hint="Saved estimate, not the final collection fee"
                />

                <SummaryCard
                    icon={<Recycle size={13} />}
                    label="Waste Categories"
                    value={String(request.wasteCategories.length)}
                    hint="Categories included in this request"
                />
            </div>

            <p className="flex items-start gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[11px] leading-5 text-amber-800">
                <AlertCircle size={13} className="mt-0.5 shrink-0" />
                Estimated fees use the saved category prices and estimated
                weights. This is an estimate only; the final collection fee is
                confirmed after collection.
            </p>

            {workflowNotice && (
                <div
                    role="alert"
                    className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
                >
                    <div className="flex items-start gap-2.5">
                        <AlertCircle
                            size={18}
                            className="mt-0.5 shrink-0 text-amber-600"
                        />

                        <div>
                            <p className="text-sm font-semibold text-amber-800">
                                Request was not updated
                            </p>

                            <p className="mt-1 text-sm leading-6 text-amber-700">
                                {workflowNotice}
                            </p>

                            <p className="mt-1 text-xs text-amber-700/80">
                                The latest request details are being
                                reloaded.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setWorkflowNotice("")}
                        aria-label="Dismiss workflow message"
                        className="shrink-0 rounded-md p-1 text-amber-700 transition-colors hover:bg-amber-100"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {collectionSuccessMessage && (
                <div
                    role="status"
                    className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
                >
                    <div className="flex items-start gap-2.5">
                        <CheckCircle2
                            size={18}
                            className="mt-0.5 shrink-0 text-emerald-600"
                        />

                        <div>
                            <p className="text-sm font-semibold text-emerald-800">
                                Collection recorded
                            </p>

                            <p className="mt-1 text-sm leading-6 text-emerald-700">
                                {collectionSuccessMessage}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setCollectionSuccessMessage("")}
                        aria-label="Dismiss collection message"
                        className="shrink-0 rounded-md p-1 text-emerald-700 transition-colors hover:bg-emerald-100"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {canSchedule && (
                <SectionCard
                    icon={<CalendarClock size={16} />}
                    title="Schedule Pickup"
                    description="Confirm the pickup date and time for this assignment. Scheduling moves the request from APPROVED to SCHEDULED."
                >
                    <SchedulePickupForm
                        requestId={request.id}
                        preferredPickupDate={request.preferredPickupDate}
                        preferredPickupTime={request.preferredPickupTime}
                        onScheduled={handleScheduled}
                        onRequestChanged={handleRequestChanged}
                    />
                </SectionCard>
            )}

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
                            : "Scheduled Pickup"
                    }
                    description={
                        isHistoricalSchedule
                            ? "This request was previously scheduled. The values below are historical and are not an active pickup."
                            : "The confirmed pickup window for this assignment, separate from the Customer's preferred date and time."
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
                                label="Scheduled Time Slot"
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

            {request.status === "SCHEDULED" && (
                <SectionCard
                    icon={<PackageCheck size={16} />}
                    title="Record Waste Collection"
                    description="Enter the actual collected weight for every category. The final fee is calculated by the server from the saved price snapshots."
                >
                    <CollectWasteForm
                        requestId={request.id}
                        wasteCategories={request.wasteCategories}
                        onCollected={handleCollected}
                        onRequestChanged={handleRequestChanged}
                    />
                </SectionCard>
            )}

            {hasCollectionRecord && (
                <SectionCard
                    icon={<PackageCheck size={16} />}
                    title="Collection Results"
                    description="Recorded values from the server. The final fee was calculated from the saved category prices."
                >
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                                <CheckCircle2 size={11} />
                                Collected
                            </p>

                            <p className="text-[11px] text-muted-foreground">
                                {request.collectedAt
                                    ? formatDateTime(request.collectedAt)
                                    : "Timestamp not recorded"}
                            </p>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <InfoTile
                                icon={<Wallet size={12} />}
                                label="Final Collection Fee"
                                value={
                                    request.finalFee === null
                                        ? "Not calculated"
                                        : formatCurrency(request.finalFee)
                                }
                            />

                            <InfoTile
                                icon={<Scale size={12} />}
                                label="Total Actual Weight"
                                value={
                                    totalActualWeight === null
                                        ? "Not recorded"
                                        : formatWeight(totalActualWeight)
                                }
                            />

                            <div className="sm:col-span-2">
                                <InfoTile
                                    icon={<Link2 size={12} />}
                                    label="Collection Proof"
                                    value={
                                        request.collectionProofUrl ? (
                                            <a
                                                href={
                                                    request.collectionProofUrl
                                                }
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-emerald-700 underline underline-offset-2"
                                            >
                                                View collection proof
                                            </a>
                                        ) : (
                                            "Not provided"
                                        )
                                    }
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <InfoTile
                                    icon={<StickyNote size={12} />}
                                    label="Collection Notes"
                                    value={
                                        request.collectionNotes ||
                                        "None provided"
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </SectionCard>
            )}

            {/* Customer and pickup information */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <SectionCard
                    icon={<UserRound size={16} />}
                    title="Customer Information"
                >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <InfoTile
                            icon={<UserRound size={12} />}
                            label="Customer Name"
                            value={request.customer.name}
                        />

                        <InfoTile
                            icon={<Mail size={12} />}
                            label="Email"
                            value={request.customer.email}
                        />

                        <div className="sm:col-span-2">
                            <InfoTile
                                icon={<Phone size={12} />}
                                label="Phone Number"
                                value={
                                    request.customer.phoneNumber ||
                                    "Not provided"
                                }
                            />
                        </div>
                    </div>
                </SectionCard>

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
                            value={request.serviceArea.name}
                        />

                        <InfoTile
                            icon={<MapPin size={12} />}
                            label="City"
                            value={request.serviceArea.city}
                        />

                        <InfoTile
                            icon={<CalendarDays size={12} />}
                            label="Customer Preferred Date"
                            value={formatDate(request.preferredPickupDate)}
                        />

                        <InfoTile
                            icon={<Clock3 size={12} />}
                            label="Customer Preferred Time"
                            value={request.preferredPickupTime}
                        />

                        <div className="sm:col-span-2">
                            <InfoTile
                                icon={<Truck size={12} />}
                                label="Pickup Instructions"
                                value={
                                    request.pickupInstructions ||
                                    "None provided"
                                }
                            />
                        </div>
                    </div>
                </SectionCard>
            </div>

            {/* Waste category breakdown */}
            <SectionCard
                icon={<Recycle size={16} />}
                title="Waste Category Breakdown"
                description="Saved category snapshots from the moment the request was submitted."
            >
                <div className="space-y-3">
                    {request.wasteCategories.map((item, index) => (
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
                                    </div>
                                </div>

                                <div className="grid shrink-0 grid-cols-2 gap-3 text-xs sm:text-right">
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Est. Weight
                                        </p>

                                        <p className="mt-0.5 font-semibold text-forest">
                                            {formatWeight(
                                                item.estimatedWeight
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Est. Fee
                                        </p>

                                        <p className="mt-0.5 font-semibold text-forest">
                                            {item.estimatedFee === null
                                                ? "Not saved"
                                                : formatCurrency(
                                                      item.estimatedFee
                                                  )}
                                        </p>
                                    </div>

                                    {item.actualWeight !== null && (
                                        <>
                                            <div>
                                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                                    Actual Weight
                                                </p>

                                                <p className="mt-0.5 font-semibold text-emerald-700">
                                                    {formatWeight(
                                                        item.actualWeight
                                                    )}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                                    Actual Fee
                                                </p>

                                                <p className="mt-0.5 font-semibold text-emerald-700">
                                                    {item.actualLineTotal ===
                                                    null
                                                        ? "Pending"
                                                        : formatCurrency(
                                                              item.actualLineTotal
                                                          )}
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </SectionCard>

            {/* Timeline */}
            <SectionCard
                icon={<History size={16} />}
                title="Request Timeline"
                description="Chronological history of this collection request."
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

            <p className="flex items-center gap-1.5 pb-2 text-[11px] text-muted-foreground">
                <CreditCard size={12} className="text-emerald-600" />
                Payment handling is managed outside this view.
            </p>
        </div>
    );
}
