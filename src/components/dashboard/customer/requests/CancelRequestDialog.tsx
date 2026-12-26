"use client";

import { useState } from "react";
import {
    AlertTriangle,
    Ban,
    LoaderCircle,
    X,
} from "lucide-react";

import type { CollectionRequestDetails } from "@/types/collection-request";

import { formatStatusLabel } from "../customer-request-utils";

type CancelRequestDialogProps = {
    request: CollectionRequestDetails;
    isSubmitting: boolean;
    onConfirm: () => Promise<void>;
    onClose: () => void;
};

export default function CancelRequestDialog({
    request,
    isSubmitting,
    onConfirm,
    onClose,
}: CancelRequestDialogProps) {
    const [errorMessage, setErrorMessage] = useState("");

    const handleConfirm = async () => {
        setErrorMessage("");

        try {
            await onConfirm();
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
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="cancel-request-title"
                className="my-auto w-full max-w-lg rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                            <AlertTriangle size={22} />
                        </div>

                        <div>
                            <h2
                                id="cancel-request-title"
                                className="text-xl font-bold text-forest"
                            >
                                Cancel Request
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                This keeps the request and its history in
                                your account.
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

                <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                    <p className="text-sm leading-6 text-amber-900">
                        You are about to cancel request{" "}
                        <strong className="font-mono">
                            {request.requestNumber}
                        </strong>{" "}
                        (currently{" "}
                        <strong>{formatStatusLabel(request.status)}</strong>).
                    </p>

                    <p className="mt-2 text-xs leading-5 text-amber-800">
                        The request will be marked CANCELLED and will remain
                        in the database. You cannot cancel once collection
                        has started.
                    </p>
                </div>

                {errorMessage && (
                    <p
                        role="alert"
                        className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                    >
                        {errorMessage}
                    </p>
                )}

                <div className="mt-5 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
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
    );
}
