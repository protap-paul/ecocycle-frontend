"use client";

import { useState } from "react";
import {
    AlertTriangle,
    Ban,
    LoaderCircle,
    X,
} from "lucide-react";

import type { CollectionRequestDetails } from "@/types/collection-request";

import { formatStatusLabel } from "./request-utils";

type CancelRequestDialogProps = {
    request: CollectionRequestDetails;
    isSubmitting: boolean;
    onCancel: (reason?: string) => Promise<void>;
    onClose: () => void;
};

const MAX_REASON_LENGTH = 500;

export default function CancelRequestDialog({
    request,
    isSubmitting,
    onCancel,
    onClose,
}: CancelRequestDialogProps) {
    const [reason, setReason] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const handleConfirm = async () => {
        setErrorMessage("");

        const trimmed = reason.trim();

        if (trimmed && trimmed.length < 5) {
            setErrorMessage(
                "Provide a cancellation reason of at least 5 characters, or leave it empty."
            );
            return;
        }

        try {
            await onCancel(trimmed || undefined);
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to cancel this request."
            );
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
                aria-labelledby="admin-cancel-request-title"
                className="my-auto w-full max-w-lg rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                            <Ban size={22} />
                        </div>

                        <div>
                            <h2
                                id="admin-cancel-request-title"
                                className="text-xl font-bold text-forest"
                            >
                                Cancel Request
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
                        aria-label="Close cancellation dialog"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="mt-5 space-y-4">
                    <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-3">
                        <p className="flex items-start gap-2 text-xs leading-5 text-amber-900">
                            <AlertTriangle
                                size={15}
                                className="mt-0.5 shrink-0"
                            />
                            Cancellation is final for this request. The customer
                            and assigned operator will be notified.
                        </p>
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="admin-cancellation-reason"
                            className="text-sm font-semibold text-forest"
                        >
                            Reason (optional)
                        </label>

                        <textarea
                            id="admin-cancellation-reason"
                            value={reason}
                            onChange={(event) =>
                                setReason(event.target.value)
                            }
                            maxLength={MAX_REASON_LENGTH}
                            rows={3}
                            placeholder="Optionally explain why this request is being cancelled..."
                            disabled={isSubmitting}
                            className="w-full resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-500/10 disabled:opacity-60"
                        />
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
                            Keep Request
                        </button>

                        <button
                            type="button"
                            onClick={() => void handleConfirm()}
                            disabled={isSubmitting}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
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
                                ? "Cancelling..."
                                : "Confirm Cancellation"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
