"use client";

import { useState } from "react";
import { AlertTriangle, LoaderCircle, Trash2, X } from "lucide-react";

import type { Operator } from "@/types/operator";

type DeleteOperatorDialogProps = {
    operator: Operator;
    onConfirm: (operator: Operator) => Promise<void>;
    onCancel: () => void;
};

export default function DeleteOperatorDialog({
    operator,
    onConfirm,
    onCancel,
}: DeleteOperatorDialogProps) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handleConfirm = async () => {
        setIsDeleting(true);
        setErrorMessage("");

        try {
            await onConfirm(operator);
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to delete this operator."
            );
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isDeleting) {
                    onCancel();
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="delete-operator-title"
                className="my-auto w-full max-w-lg rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <AlertTriangle size={22} />
                        </div>

                        <div>
                            <h2
                                id="delete-operator-title"
                                className="text-xl font-bold text-forest"
                            >
                                Delete Operator
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                This action is permanent and cannot be
                                undone.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isDeleting}
                        aria-label="Close dialog"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="mt-5 rounded-xl border border-red-100 bg-red-50/60 p-4">
                    <p className="text-sm leading-6 text-red-800">
                        You are about to permanently delete{" "}
                        <strong>&quot;{operator.name}&quot;</strong> (
                        {operator.email}).
                    </p>

                    <p className="mt-2 text-xs leading-5 text-red-700">
                        Operators with collection records or historical
                        dependencies cannot be deleted. Deactivate them
                        instead to preserve historical records.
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
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="h-11 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={() => void handleConfirm()}
                        disabled={isDeleting}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isDeleting ? (
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />
                        ) : (
                            <Trash2 size={16} />
                        )}

                        {isDeleting ? "Deleting..." : "Delete Operator"}
                    </button>
                </div>
            </div>
        </div>
    );
}
