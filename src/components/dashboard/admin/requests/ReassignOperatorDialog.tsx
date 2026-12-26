"use client";

import { useState } from "react";
import {
    AlertCircle,
    ArrowRightLeft,
    LoaderCircle,
    UserRoundCog,
    X,
} from "lucide-react";

import type { ActiveOperator } from "@/types/operator";
import type { CollectionRequestDetails } from "@/types/collection-request";

import { formatRequestDateTime } from "./request-utils";

type ReassignOperatorDialogProps = {
    request: CollectionRequestDetails;
    operators: ActiveOperator[];
    isLoadingOperators: boolean;
    operatorsError: string;
    isSubmitting: boolean;
    onReassign: (operatorId: string, reason: string) => Promise<void>;
    onReloadOperators: () => void;
    onClose: () => void;
};

export default function ReassignOperatorDialog({
    request,
    operators,
    isLoadingOperators,
    operatorsError,
    isSubmitting,
    onReassign,
    onReloadOperators,
    onClose,
}: ReassignOperatorDialogProps) {
    const currentOperatorId = request.assignedOperator?.id ?? "";

    const availableOperators = operators.filter(
        (operator) => operator.id !== currentOperatorId
    );

    const [selectedOperatorId, setSelectedOperatorId] = useState("");
    const [reason, setReason] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const selectedOperator =
        availableOperators.find(
            (operator) => operator.id === selectedOperatorId
        ) ?? null;

    const handleSubmit = async () => {
        setErrorMessage("");

        if (!selectedOperatorId) {
            setErrorMessage("Select a new active operator.");
            return;
        }

        try {
            await onReassign(selectedOperatorId, reason.trim());
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to reassign this request."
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
                aria-labelledby="reassign-operator-title"
                className="my-auto w-full max-w-lg rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                            <UserRoundCog size={22} />
                        </div>

                        <div>
                            <h2
                                id="reassign-operator-title"
                                className="text-xl font-bold text-forest"
                            >
                                Reassign Operator
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Request{" "}
                                <span className="font-mono font-semibold">
                                    {request.requestNumber}
                                </span>
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close reassignment dialog"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-cream/40 p-3">
                    <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Current Operator
                        </p>

                        <p className="truncate text-sm font-semibold text-forest">
                            {request.assignedOperator?.name ??
                                "Not assigned"}
                        </p>

                        <p className="truncate text-xs text-muted-foreground">
                            {request.assignedOperator?.email ?? ""}
                        </p>
                    </div>

                    <ArrowRightLeft
                        size={18}
                        className="shrink-0 text-muted-foreground"
                    />

                    <div className="min-w-0 flex-1 text-right">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            New Operator
                        </p>

                        <p className="truncate text-sm font-semibold text-emerald-700">
                            {selectedOperator?.name ?? "Not selected"}
                        </p>

                        <p className="truncate text-xs text-muted-foreground">
                            {selectedOperator?.email ?? ""}
                        </p>
                    </div>
                </div>

                <div className="mt-4 space-y-1.5">
                    <label
                        htmlFor="reassign-operator"
                        className="text-sm font-semibold text-forest"
                    >
                        Select New Active Operator *
                    </label>

                    {isLoadingOperators ? (
                        <div className="flex h-11 items-center gap-2 rounded-xl border border-border bg-white px-3.5 text-sm text-muted-foreground">
                            <LoaderCircle
                                size={15}
                                className="animate-spin"
                            />
                            Loading active operators...
                        </div>
                    ) : operatorsError ? (
                        <div className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
                            <span className="flex items-start gap-2">
                                <AlertCircle
                                    size={15}
                                    className="mt-0.5 shrink-0"
                                />
                                {operatorsError}
                            </span>

                            <button
                                type="button"
                                onClick={onReloadOperators}
                                className="shrink-0 text-xs font-semibold underline underline-offset-2"
                            >
                                Try again
                            </button>
                        </div>
                    ) : availableOperators.length === 0 ? (
                        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-800">
                            No other active operator is available for
                            reassignment.
                        </p>
                    ) : (
                        <select
                            id="reassign-operator"
                            value={selectedOperatorId}
                            onChange={(event) =>
                                setSelectedOperatorId(event.target.value)
                            }
                            disabled={isSubmitting}
                            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                        >
                            <option value="">
                                Select a new active operator...
                            </option>

                            {availableOperators.map((operator) => (
                                <option
                                    key={operator.id}
                                    value={operator.id}
                                >
                                    {operator.name} ({operator.email})
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="mt-4 space-y-1.5">
                    <label
                        htmlFor="reassign-reason"
                        className="text-sm font-semibold text-forest"
                    >
                        Reason (optional)
                    </label>

                    <textarea
                        id="reassign-reason"
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        maxLength={500}
                        rows={3}
                        placeholder="Why is this request being reassigned?"
                        disabled={isSubmitting}
                        className="w-full resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                    />

                    <p className="text-right text-[11px] text-muted-foreground">
                        {reason.length}/500
                    </p>
                </div>

                <div className="mt-4 rounded-xl border border-sky-100 bg-sky-50/70 p-3">
                    <p className="text-xs leading-5 text-sky-800">
                        Previous assignments are kept in history. The
                        customer, the new operator, and the previously
                        assigned operator will be notified. Reassignment is
                        only possible before collection starts.
                    </p>

                    {request.approvedAt && (
                        <p className="mt-1.5 text-[11px] text-sky-700">
                            Approved{" "}
                            {formatRequestDateTime(request.approvedAt)}
                        </p>
                    )}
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
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={() => void handleSubmit()}
                        disabled={
                            isSubmitting ||
                            isLoadingOperators ||
                            Boolean(operatorsError)
                        }
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? (
                            <LoaderCircle
                                size={16}
                                className="animate-spin"
                            />
                        ) : (
                            <ArrowRightLeft size={16} />
                        )}

                        {isSubmitting
                            ? "Reassigning..."
                            : "Confirm Reassignment"}
                    </button>
                </div>
            </div>
        </div>
    );
}
