"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
    AlertCircle,
    Ban,
    CalendarCheck,
    CalendarClock,
    CalendarDays,
    CheckCircle2,
    ClipboardList,
    Clock3,
    CreditCard,
    Hash,
    History,
    ImageOff,
    Link2,
    LoaderCircle,
    Mail,
    MapPin,
    MessageSquareText,
    Package,
    PackageCheck,
    Phone,
    Recycle,
    RefreshCw,
    Scale,
    StickyNote,
    Trash2,
    UserRound,
    Wallet,
    X,
} from "lucide-react";

import {
    approveAdminCollectionRequest,
    cancelAdminCollectionRequest,
    deleteAdminCollectionRequest,
    getAdminCollectionRequestById,
    reassignAdminCollectionRequest,
    rejectAdminCollectionRequest,
} from "@/lib/api/admin-collection-request";

import { getActiveOperators } from "@/lib/api/admin-operator";

import type { ActiveOperator } from "@/types/operator";

import { getSafeExternalUrl } from "@/lib/utils";

import {
    REASSIGNABLE_STATUSES,
    REJECTION_ELIGIBLE_STATUSES,
    type CollectionRequestDetails,
    type CollectionRequestStatus,
} from "@/types/collection-request";

import ApproveRequestForm from "./ApproveRequestForm";
import AssignmentDetails from "./AssignmentDetails";
import CancelRequestDialog from "./CancelRequestDialog";
import DeleteRequestDialog from "./DeleteRequestDialog";
import ReassignOperatorDialog from "./ReassignOperatorDialog";
import RejectRequestDialog from "./RejectRequestDialog";
import RejectionDetails from "./RejectionDetails";

import RecyclingVisibilitySummary from "@/components/dashboard/shared/RecyclingVisibilitySummary";

import {
    formatCurrency,
    formatRequestDate,
    formatRequestDateTime,
    formatStatusLabel,
    getPaymentStatusBadgeClass,
    getRequestStatusBadgeClass,
    getRequestStatusDotClass,
} from "./request-utils";

type RequestDetailsModalProps = {
    requestId: string;
    onClose: () => void;
    onRequestUpdated?: () => void;
};

const formatWeight = (value: number): string =>
    `${value.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })} kg`;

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

function InfoItem({
    icon,
    label,
    value,
}: {
    icon: ReactNode;
    label: string;
    value: ReactNode;
}) {
    return (
        <div className="flex items-start gap-2.5">
            <span className="mt-0.5 shrink-0 text-muted-foreground">
                {icon}
            </span>

            <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {label}
                </p>

                <div className="mt-0.5 break-words text-sm text-foreground">
                    {value}
                </div>
            </div>
        </div>
    );
}

function SectionHeader({
    icon,
    title,
}: {
    icon: ReactNode;
    title: string;
}) {
    return (
        <h3 className="flex items-center gap-2 text-sm font-bold text-forest">
            <span className="text-emerald-600">{icon}</span>
            {title}
        </h3>
    );
}

export default function RequestDetailsModal({
    requestId,
    onClose,
    onRequestUpdated,
}: RequestDetailsModalProps) {
    const [request, setRequest] =
        useState<CollectionRequestDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    const [successMessage, setSuccessMessage] = useState("");

    const [operators, setOperators] = useState<ActiveOperator[]>([]);
    const [isLoadingOperators, setIsLoadingOperators] = useState(false);
    const [operatorsError, setOperatorsError] = useState("");
    const [operatorsReloadKey, setOperatorsReloadKey] = useState(0);

    const [isApproving, setIsApproving] = useState(false);
    const [isReassigning, setIsReassigning] = useState(false);
    const [isReassignDialogOpen, setIsReassignDialogOpen] =
        useState(false);
    const [isRejecting, setIsRejecting] = useState(false);
    const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    useEffect(() => {
        let isCancelled = false;

        const loadRequest = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminCollectionRequestById(
                    requestId
                );

                if (!isCancelled) {
                    setRequest(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load request details."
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

    const canApprove = request?.status === "REQUESTED";

    const canReassign =
        request !== null &&
        request.assignedOperator !== null &&
        REASSIGNABLE_STATUSES.includes(request.status);

    const canReject =
        request !== null &&
        REJECTION_ELIGIBLE_STATUSES.includes(request.status);

    const hasScheduledPickup =
        Boolean(request?.scheduledPickupDate) &&
        Boolean(request?.scheduledPickupTime);

    const isActiveSchedule =
        hasScheduledPickup &&
        request !== null &&
        ACTIVE_SCHEDULE_STATUSES.includes(request.status);

    const isHistoricalSchedule =
        hasScheduledPickup &&
        request !== null &&
        HISTORICAL_SCHEDULE_STATUSES.includes(request.status);

    const safeCollectionProofUrl = getSafeExternalUrl(
        request?.collectionProofUrl
    );

    const hasCollectionMetadata =
        Boolean(safeCollectionProofUrl) ||
        Boolean(request?.collectionNotes) ||
        Boolean(request?.collectedAt);

    // Active operators are only needed while an assignment action is possible
    useEffect(() => {
        if (!canApprove && !canReassign) {
            return;
        }

        let isCancelled = false;

        const loadOperators = async () => {
            setIsLoadingOperators(true);
            setOperatorsError("");

            try {
                const response = await getActiveOperators();

                if (!isCancelled) {
                    setOperators(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setOperatorsError(
                        error instanceof Error
                            ? error.message
                            : "Unable to load active operators."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoadingOperators(false);
                }
            }
        };

        void loadOperators();

        return () => {
            isCancelled = true;
        };
    }, [canApprove, canReassign, operatorsReloadKey]);

    const handleApprove = async (operatorId: string, note: string) => {
        setIsApproving(true);

        try {
            const response = await approveAdminCollectionRequest(
                requestId,
                {
                    operatorId,
                    ...(note ? { note } : {}),
                }
            );

            setRequest(response.data);
            setSuccessMessage(response.message);
            onRequestUpdated?.();
        } finally {
            setIsApproving(false);
        }
    };

    const handleReassign = async (operatorId: string, reason: string) => {
        setIsReassigning(true);

        try {
            const response = await reassignAdminCollectionRequest(
                requestId,
                {
                    operatorId,
                    ...(reason ? { reason } : {}),
                }
            );

            setRequest(response.data);
            setSuccessMessage(response.message);
            setIsReassignDialogOpen(false);
            onRequestUpdated?.();
        } finally {
            setIsReassigning(false);
        }
    };

    const handleReject = async (reason: string) => {
        setIsRejecting(true);

        try {
            const response = await rejectAdminCollectionRequest(
                requestId,
                { reason }
            );

            setRequest(response.data);
            setSuccessMessage(response.message);
            setIsRejectDialogOpen(false);
            onRequestUpdated?.();
        } finally {
            setIsRejecting(false);
        }
    };

    const handleAdminCancel = async (reason?: string) => {
        setIsCancelling(true);

        try {
            const response = await cancelAdminCollectionRequest(requestId, {
                ...(reason ? { reason } : {}),
            });

            setRequest(response.data);
            setSuccessMessage(response.message);
            setIsCancelDialogOpen(false);
            onRequestUpdated?.();
        } finally {
            setIsCancelling(false);
        }
    };

    const handleDelete = async () => {
        setIsDeleting(true);

        try {
            await deleteAdminCollectionRequest(requestId);

            setIsDeleteDialogOpen(false);
            onRequestUpdated?.();
            onClose();
        } finally {
            setIsDeleting(false);
        }
    };

    const summary = request
        ? [
              {
                  label: "Estimated Fee",
                  value: formatCurrency(request.estimatedFee),
                  icon: Wallet,
              },
              {
                  label: "Final Fee",
                  value:
                      request.finalFee === null
                          ? "Not set"
                          : formatCurrency(request.finalFee),
                  icon: CreditCard,
              },
              {
                  label: "Waste Items",
                  value: String(request.items.length),
                  icon: Package,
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
          ]
        : [];

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 backdrop-blur-sm sm:p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="request-details-title"
                className="my-auto max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <ClipboardList size={13} />
                            Request Details
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <h2
                                id="request-details-title"
                                className="font-mono text-lg font-bold text-forest sm:text-xl"
                            >
                                {request?.requestNumber ?? "Collection Request"}
                            </h2>

                            {request && (
                                <>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${getRequestStatusBadgeClass(
                                            request.status
                                        )}`}
                                    >
                                        <span
                                            className={`size-1.5 rounded-full ${getRequestStatusDotClass(
                                                request.status
                                            )}`}
                                        />
                                        {formatStatusLabel(request.status)}
                                    </span>

                                    <span
                                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getPaymentStatusBadgeClass(
                                            request.paymentStatus
                                        )}`}
                                    >
                                        {formatStatusLabel(
                                            request.paymentStatus
                                        )}
                                    </span>
                                </>
                            )}
                        </div>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {request
                                ? `Created ${formatRequestDateTime(request.createdAt)}`
                                : "Loading request information..."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close details"
                        className="shrink-0 rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <X size={19} />
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex min-h-72 flex-col items-center justify-center">
                        <LoaderCircle
                            size={32}
                            className="animate-spin text-emerald-600"
                        />
                        <p className="mt-3 text-sm font-medium text-muted-foreground">
                            Loading request details...
                        </p>
                    </div>
                ) : errorMessage ? (
                    <div
                        role="alert"
                        className="mt-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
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
                            onClick={() =>
                                setReloadKey((key) => key + 1)
                            }
                            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 transition-colors hover:text-red-900"
                        >
                            <RefreshCw size={15} />
                            Try again
                        </button>
                    </div>
                ) : request ? (
                    <div className="mt-6 space-y-6">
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
                                    onClick={() =>
                                        setSuccessMessage("")
                                    }
                                    aria-label="Dismiss message"
                                    className="shrink-0 rounded-md p-1 text-emerald-700 transition-colors hover:bg-emerald-100"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        {/* Approval workflow (REQUESTED only) */}
                        {canApprove && (
                            <ApproveRequestForm
                                operators={operators}
                                isLoadingOperators={isLoadingOperators}
                                operatorsError={operatorsError}
                                isSubmitting={isApproving}
                                onApprove={handleApprove}
                                onReloadOperators={() =>
                                    setOperatorsReloadKey((key) => key + 1)
                                }
                            />
                        )}

                        {/* Rejection workflow (before collection starts) */}
                        {canReject && (
                            <section className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-start gap-2.5">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
                                        <Ban size={18} />
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-forest">
                                            Reject This Request
                                        </h3>

                                        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                                            Allowed before collection
                                            starts. A reason is required,
                                            stored in history, and sent to
                                            the customer.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsRejectDialogOpen(true)
                                    }
                                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50"
                                >
                                    <Ban size={15} />
                                    Reject Request
                                </button>
                            </section>
                        )}

                        {/* Admin cancellation before collection starts */}
                        {canReject && (
                            <section className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-start gap-2.5">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                                        <Ban size={18} />
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-forest">
                                            Cancel This Request
                                        </h3>

                                        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                                            Allowed before collection starts.
                                            The customer and assigned operator
                                            are notified.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsCancelDialogOpen(true)
                                    }
                                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-amber-200 bg-white px-4 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-50"
                                >
                                    <Ban size={15} />
                                    Cancel Request
                                </button>
                            </section>
                        )}

                        {/* Fee and weight summary */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            {summary.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.label}
                                        className="rounded-xl border border-border/70 bg-cream/40 p-4"
                                    >
                                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            <Icon size={13} />
                                            {item.label}
                                        </p>

                                        <p className="mt-2 text-lg font-bold tracking-tight text-forest">
                                            {item.value}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Customer and pickup information */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <section className="rounded-xl border border-border/70 p-4">
                                <SectionHeader
                                    icon={<UserRound size={16} />}
                                    title="Customer Information"
                                />

                                <div className="mt-4 space-y-4">
                                    <InfoItem
                                        icon={<UserRound size={15} />}
                                        label="Full Name"
                                        value={request.customer.name}
                                    />

                                    <InfoItem
                                        icon={<Mail size={15} />}
                                        label="Email Address"
                                        value={request.customer.email}
                                    />

                                    <InfoItem
                                        icon={<Phone size={15} />}
                                        label="Phone Number"
                                        value={request.customer.phoneNumber}
                                    />

                                    <InfoItem
                                        icon={<Hash size={15} />}
                                        label="Customer ID"
                                        value={
                                            <span className="font-mono text-xs">
                                                {request.customer.id}
                                            </span>
                                        }
                                    />
                                </div>
                            </section>

                            <section className="rounded-xl border border-border/70 p-4">
                                <SectionHeader
                                    icon={<MapPin size={16} />}
                                    title="Collection Location"
                                />

                                <div className="mt-4 space-y-4">
                                    <InfoItem
                                        icon={<MapPin size={15} />}
                                        label="Pickup Address"
                                        value={request.pickupAddress}
                                    />

                                    <InfoItem
                                        icon={<MapPin size={15} />}
                                        label="City / District"
                                        value={request.serviceArea.city}
                                    />

                                    <InfoItem
                                        icon={<MapPin size={15} />}
                                        label="Collection Area"
                                        value={request.serviceArea.name}
                                    />

                                    <div className="grid grid-cols-2 gap-3">
                                        <InfoItem
                                            icon={<CalendarDays size={15} />}
                                            label="Preferred Date (Customer)"
                                            value={formatRequestDate(
                                                request.preferredPickupDate
                                            )}
                                        />

                                        <InfoItem
                                            icon={<Clock3 size={15} />}
                                            label="Preferred Time (Customer)"
                                            value={request.preferredPickupTime}
                                        />
                                    </div>

                                    <InfoItem
                                        icon={<StickyNote size={15} />}
                                        label="Pickup Instructions"
                                        value={
                                            request.pickupInstructions ??
                                            "No instructions provided"
                                        }
                                    />
                                </div>
                            </section>
                        </div>

                        {(isActiveSchedule || isHistoricalSchedule) && (
                            <section
                                className={`rounded-xl border p-4 ${
                                    isHistoricalSchedule
                                        ? "border-amber-200 bg-amber-50/40"
                                        : "border-emerald-200 bg-emerald-50/50"
                                }`}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <SectionHeader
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
                                    />

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                            isHistoricalSchedule
                                                ? "bg-amber-100 text-amber-800"
                                                : "bg-emerald-100 text-emerald-800"
                                        }`}
                                    >
                                        {isHistoricalSchedule
                                            ? "Historical · No longer active"
                                            : "Confirmed schedule"}
                                    </span>
                                </div>

                                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    <InfoItem
                                        icon={<CalendarDays size={15} />}
                                        label="Scheduled Date"
                                        value={
                                            request.scheduledPickupDate
                                                ? formatRequestDate(
                                                      request.scheduledPickupDate
                                                  )
                                                : "Not set"
                                        }
                                    />

                                    <InfoItem
                                        icon={<Clock3 size={15} />}
                                        label="Scheduled Time"
                                        value={
                                            request.scheduledPickupTime ??
                                            "Not set"
                                        }
                                    />

                                    <InfoItem
                                        icon={<CalendarClock size={15} />}
                                        label="Scheduled At"
                                        value={
                                            request.scheduledAt
                                                ? formatRequestDateTime(
                                                      request.scheduledAt
                                                  )
                                                : "Not recorded"
                                        }
                                    />
                                </div>

                                <p
                                    className={`mt-3 text-xs leading-5 ${
                                        isHistoricalSchedule
                                            ? "text-amber-800"
                                            : "text-muted-foreground"
                                    }`}
                                >
                                    {isHistoricalSchedule
                                        ? `This request is ${formatStatusLabel(
                                              request.status
                                          )}. The schedule is shown for historical reference only.`
                                        : "The confirmed pickup window for this assignment. It is separate from the Customer's preferred date and time."}
                                </p>
                            </section>
                        )}

                        {/* Waste items with snapshots */}
                        <section>
                            <SectionHeader
                                icon={<Recycle size={16} />}
                                title="Requested Waste Categories"
                            />

                            <div className="mt-3 overflow-x-auto rounded-xl border border-border/70">
                                <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-border bg-cream/50 text-[11px] uppercase tracking-wider text-muted-foreground">
                                            <th className="px-4 py-3 font-semibold">
                                                Category
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Saved Price / KG
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Est. Weight
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Est. Total
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Actual Weight
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Actual Total
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-border/70">
                                        {request.items.map((item, index) => (
                                            <tr key={`${item.categoryId}-${index}`}>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-emerald-50">
                                                            {item.image ? (
                                                                // eslint-disable-next-line @next/next/no-img-element
                                                                <img
                                                                    src={item.image}
                                                                    alt={item.name}
                                                                    className="size-full object-cover"
                                                                />
                                                            ) : (
                                                                <ImageOff
                                                                    size={14}
                                                                    className="text-emerald-700"
                                                                />
                                                            )}
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-forest">
                                                                {item.name}
                                                            </p>

                                                            <p className="line-clamp-1 max-w-48 text-[11px] text-muted-foreground">
                                                                {item.acceptedWaste.join(
                                                                    ", "
                                                                )}
                                                            </p>

                                                            {item.description && (
                                                                <p className="mt-0.5 line-clamp-2 max-w-56 text-[11px] italic text-foreground/70">
                                                                    {
                                                                        item.description
                                                                    }
                                                                </p>
                                                            )}

                                                            {item.wasteImage && (
                                                                <a
                                                                    href={
                                                                        item.wasteImage
                                                                    }
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                    className="mt-0.5 inline-block text-[11px] font-semibold text-emerald-700 underline underline-offset-2"
                                                                >
                                                                    View waste
                                                                    image
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 tabular-nums text-foreground">
                                                    {formatCurrency(
                                                        item.pricePerKg
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 tabular-nums text-foreground">
                                                    {formatWeight(
                                                        item.estimatedWeight
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 font-semibold tabular-nums text-forest">
                                                    {formatCurrency(
                                                        item.estimatedLineTotal
                                                    )}
                                                </td>

                                                <td className="px-4 py-3 tabular-nums text-foreground">
                                                    {item.actualWeight === null
                                                        ? "Not recorded"
                                                        : formatWeight(
                                                              item.actualWeight
                                                          )}
                                                </td>

                                                <td className="px-4 py-3 tabular-nums text-foreground">
                                                    {item.actualLineTotal ===
                                                    null
                                                        ? "—"
                                                        : formatCurrency(
                                                              item.actualLineTotal
                                                          )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <p className="mt-2 text-[11px] text-muted-foreground">
                                Category names, images and prices are saved
                                snapshots from the moment the request was
                                created. Later category edits do not change
                                them.
                            </p>
                        </section>

                        {/* Collection results recorded by the Operator */}
                        {hasCollectionMetadata && (
                            <section className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <SectionHeader
                                        icon={<PackageCheck size={16} />}
                                        title="Collection Results"
                                    />

                                    {request?.collectedAt && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                                            <CheckCircle2 size={11} />
                                            Collection recorded
                                        </span>
                                    )}
                                </div>

                                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {request?.collectedAt && (
                                        <InfoItem
                                            icon={<CalendarClock size={15} />}
                                            label="Collected At"
                                            value={formatRequestDateTime(
                                                request.collectedAt
                                            )}
                                        />
                                    )}

                                    {safeCollectionProofUrl && (
                                        <InfoItem
                                            icon={<Link2 size={15} />}
                                            label="Collection Proof"
                                            value={
                                                <a
                                                    href={
                                                        safeCollectionProofUrl
                                                    }
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex max-w-full items-center gap-1.5 break-all font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
                                                >
                                                    View collection proof
                                                </a>
                                            }
                                        />
                                    )}

                                    {request?.collectionNotes && (
                                        <div className="min-w-0 sm:col-span-2">
                                            <InfoItem
                                                icon={
                                                    <StickyNote size={15} />
                                                }
                                                label="Collection Notes"
                                                value={
                                                    <p className="whitespace-pre-wrap break-words">
                                                        {
                                                            request.collectionNotes
                                                        }
                                                    </p>
                                                }
                                            />
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}

                        {/* Completed recycling information */}
                        <section className="rounded-xl border border-border/70 p-4">
                            <SectionHeader
                                icon={<Recycle size={16} />}
                                title="Recycling"
                            />

                            <div className="mt-3">
                                <RecyclingVisibilitySummary
                                    recycling={request.recycling}
                                />
                            </div>
                        </section>

                        {/* Description and images */}
                        <section className="rounded-xl border border-border/70 p-4">
                            <SectionHeader
                                icon={<MessageSquareText size={16} />}
                                title="Description & Uploaded Images"
                            />

                            <p className="mt-3 text-sm leading-6 text-foreground">
                                {request.description ??
                                    "No description provided."}
                            </p>

                            {request.wasteImages.length > 0 ? (
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {request.wasteImages.map(
                                        (image, index) => (
                                            <a
                                                key={`${image}-${index}`}
                                                href={image}
                                                target="_blank"
                                                rel="noreferrer"
                                                title="Open image"
                                                className="flex size-20 items-center justify-center overflow-hidden rounded-lg border border-border bg-emerald-50 transition-opacity hover:opacity-80"
                                            >
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={image}
                                                    alt={`Waste upload ${index + 1}`}
                                                    className="size-full object-cover"
                                                />
                                            </a>
                                        )
                                    )}
                                </div>
                            ) : (
                                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <ImageOff size={13} />
                                    No waste images uploaded.
                                </p>
                            )}
                        </section>

                        {/* Approval, current assignment and history */}
                        <AssignmentDetails
                            request={request}
                            canReassign={canReassign}
                            onReassign={() => setIsReassignDialogOpen(true)}
                        />

                        {/* Rejection reason and audit history */}
                        <RejectionDetails request={request} />

                        {/* Timeline */}
                        <section className="rounded-xl border border-border/70 p-4">
                            <SectionHeader
                                icon={<History size={16} />}
                                title="Request Timeline"
                            />

                            {request.timeline.length === 0 ? (
                                <p className="mt-3 text-sm text-muted-foreground">
                                    No timeline entries recorded for this
                                    request.
                                </p>
                            ) : (
                                <ol className="mt-4 space-y-5 border-l border-border pl-5">
                                    {request.timeline.map(
                                        (entry, index) => (
                                            <li
                                                key={`${entry.status}-${index}`}
                                                className="relative"
                                            >
                                                <span
                                                    className={`absolute -left-[26px] top-1.5 size-2.5 rounded-full ring-4 ring-white ${getRequestStatusDotClass(
                                                        entry.status
                                                    )}`}
                                                />

                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getRequestStatusBadgeClass(
                                                            entry.status
                                                        )}`}
                                                    >
                                                        {formatStatusLabel(
                                                            entry.status
                                                        )}
                                                    </span>

                                                    <span className="text-[11px] font-medium capitalize text-muted-foreground">
                                                        {entry.actorRole}
                                                    </span>

                                                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                                        <CalendarClock size={11} />
                                                        {formatRequestDateTime(
                                                            entry.createdAt
                                                        )}
                                                    </span>
                                                </div>

                                                <p className="mt-1.5 text-sm leading-6 text-foreground">
                                                    {entry.message}
                                                </p>
                                            </li>
                                        )
                                    )}
                                </ol>
                            )}
                        </section>
                    </div>
                ) : null}

                <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <button
                        type="button"
                        onClick={() => setIsDeleteDialogOpen(true)}
                        disabled={!request}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-200 px-5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Trash2 size={16} />
                        Delete Request
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        className="h-11 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                        Close
                    </button>
                </div>
            </div>

            {isReassignDialogOpen && request && (
                <ReassignOperatorDialog
                    request={request}
                    operators={operators}
                    isLoadingOperators={isLoadingOperators}
                    operatorsError={operatorsError}
                    isSubmitting={isReassigning}
                    onReassign={handleReassign}
                    onReloadOperators={() =>
                        setOperatorsReloadKey((key) => key + 1)
                    }
                    onClose={() => setIsReassignDialogOpen(false)}
                />
            )}

            {isRejectDialogOpen && request && (
                <RejectRequestDialog
                    request={request}
                    isSubmitting={isRejecting}
                    onReject={handleReject}
                    onClose={() => setIsRejectDialogOpen(false)}
                />
            )}

            {isCancelDialogOpen && request && (
                <CancelRequestDialog
                    request={request}
                    isSubmitting={isCancelling}
                    onCancel={handleAdminCancel}
                    onClose={() => setIsCancelDialogOpen(false)}
                />
            )}

            {isDeleteDialogOpen && request && (
                <DeleteRequestDialog
                    request={request}
                    isSubmitting={isDeleting}
                    onDelete={handleDelete}
                    onClose={() => setIsDeleteDialogOpen(false)}
                />
            )}
        </div>
    );
}
