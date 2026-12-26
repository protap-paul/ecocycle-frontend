"use client";

import { useState } from "react";
import {
    AlertTriangle,
    Ban,
    ChevronLeft,
    LoaderCircle,
    X,
} from "lucide-react";

import type { CollectionRequestDetails } from "@/types/collection-request";

import {
    formatRequestDateTime,
    formatStatusLabel,
} from "./request-utils";

type RejectRequestDialogProps = {
    request: CollectionRequestDetails;
    isSubmitting: boolean;
    onReject: (reason: string) => Promise<void>;
    onClose: () => void;
};

const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 500;

export default function RejectRequestDialog({
    request,
    isSubmitting,
    onReject,
    onClose,
}: RejectRequestDialogProps) {
    const [reason, setReason] = useState("");
    const [isConfirming, setIsConfirming] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleReview = () => {
        setErrorMessage("");

        if (reason.trim().length < MIN_REASON_LENGTH) {
            setErrorMessage(
                `Provide a rejection reason of at least ${MIN_REASON_LENGTH} characters.`
            );
            return;
        }

        setIsConfirming(true);
    };

    const handleConfirm = async () => {
        setErrorMessage("");

        try {
            await onReject(reason.trim());
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to reject this request."
            );
            setIsConfirming(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isSubmitting) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="reject-request-title"
                className="my-auto w-full max-w-lg rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <Ban size={22} />
                        </div>

                        <div>
                            <h2
                                id="reject-request-title"
                                className="text-xl font-bold text-forest"
                            >
                                Reject Request
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Request{" "}
                                <span className="font-mono font-semibold">
                                    {request.requestNumber}
                                </span>{" "}
                                · {formatStatusLabel(request.status)}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close rejection dialog"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                {!isConfirming ? (
                    <div className="mt-5 space-y-4">
                        <div className="rounded-xl border border-red-100 bg-red-50/60 p-3">
                            <p className="flex items-start gap-2 text-xs leading-5 text-red-800">
                                <AlertTriangle
                                    size={15}
                                    className="mt-0.5 shrink-0"
                                />
                                Rejection is final for this request. The
                                customer will be notified and the reason is
                                stored in the request history.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="rejection-reason"
                                className="text-sm font-semibold text-forest"
                            >
                                Rejection Reason *
                            </label>

                            <textarea
                                id="rejection-reason"
                                required
                                value={reason}
                                onChange={(event) =>
                                    setReason(event.target.value)
                                }
                                maxLength={MAX_REASON_LENGTH}
                                rows={4}
                                autoFocus
                                placeholder="Explain why this request is being rejected..."
                                disabled={isSubmitting}
                                className="w-full resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-500/10 disabled:opacity-60"
                            />

                            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                                <span>
                                    Minimum {MIN_REASON_LENGTH} characters
                                </span>
                                <span>
                                    {reason.length}/{MAX_REASON_LENGTH}
                                </span>
                            </div>
                        </div>

                        {errorMessage && (
                            <p
                                role="alert"
                                className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                            >
                                {errorMessage}
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={isSubmitting}
                                className="h-11 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleReview}
                                disabled={isSubmitting}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Ban size={16} />
                                Review Rejection
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="mt-5 space-y-4">
                        <div className="rounded-xl border border-red-200 bg-white p-4">
                            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700">
                                <AlertTriangle size={14} />
                                Confirm Rejection
                            </p>

                            <p className="mt-2 text-sm leading-6 text-foreground">
                                Reject request{" "}
                                <strong>{request.requestNumber}</strong>?
                                Its status will change from{" "}
                                <strong>
                                    {formatStatusLabel(request.status)}
                                </strong>{" "}
                                to <strong>REJECTED</strong>.
                            </p>

                            <div className="mt-3 rounded-lg bg-red-50 px-3 py-2">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
                                    Reason
                                </p>

                                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-red-900">
                                    {reason.trim()}
                                </p>
                            </div>

                            {request.assignedOperator && (
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Currently assigned to{" "}
                                    {request.assignedOperator.name} since{" "}
                                    {request.currentAssignment?.assignedAt
                                        ? formatRequestDateTime(
                                              request.currentAssignment
                                                  .assignedAt
                                          )
                                        : "an earlier assignment"}
                                    .
                                </p>
                            )}
                        </div>

                        {errorMessage && (
                            <p
                                role="alert"
                                className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                            >
                                {errorMessage}
                            </p>
                        )}

                        <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setIsConfirming(false)}
                                disabled={isSubmitting}
                                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                            >
                                <ChevronLeft size={15} />
                                Back
                            </button>

                            <button
                                type="button"
                                onClick={() => void handleConfirm()}
                                disabled={isSubmitting}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting ? (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Ban size={16} />
                                )}

                                {isSubmitting
                                    ? "Rejecting..."
                                    : "Confirm Rejection"}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
