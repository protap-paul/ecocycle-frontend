"use client";

import { useState } from "react";
import {
    AlertTriangle,
    LoaderCircle,
    ShieldAlert,
    Trash2,
    X,
} from "lucide-react";

import type { CollectionRequestDetails } from "@/types/collection-request";

type DeleteRequestDialogProps = {
    request: CollectionRequestDetails;
    isSubmitting: boolean;
    onDelete: () => Promise<void>;
    onClose: () => void;
};

export default function DeleteRequestDialog({
    request,
    isSubmitting,
    onDelete,
    onClose,
}: DeleteRequestDialogProps) {
    const [errorMessage, setErrorMessage] = useState("");

    const handleConfirm = async () => {
        setErrorMessage("");

        try {
            await onDelete();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to delete this request."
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
                aria-labelledby="delete-request-title"
                className="my-auto w-full max-w-lg rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <AlertTriangle size={22} />
                        </div>

                        <div>
                            <h2
                                id="delete-request-title"
                                className="text-xl font-bold text-forest"
                            >
                                Delete Request
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                This action cannot be undone.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close delete dialog"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="mt-5 rounded-xl border border-red-100 bg-red-50/60 p-4">
                    <p className="text-sm leading-6 text-red-800">
                        You are about to permanently delete request{" "}
                        <strong className="font-mono">
                            {request.requestNumber}
                        </strong>{" "}
                        from the database.
                    </p>

                    <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-red-700">
                        <ShieldAlert
                            size={14}
                            className="mt-0.5 shrink-0"
                        />
                        Requests that have collection records, payment
                        records, transaction references or workflow history
                        are protected. Cancel or archive them instead. No
                        related record is ever deleted automatically.
                    </p>
                </div>

                {errorMessage && (
                    <div
                        role="alert"
                        className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-6 text-red-700"
                    >
                        {errorMessage}
                    </div>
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
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? (
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />
                        ) : (
                            <Trash2 size={16} />
                        )}

                        {isSubmitting ? "Deleting..." : "Delete Request"}
                    </button>
                </div>
            </div>
        </div>
    );
}
