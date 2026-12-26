"use client";

import { useState } from "react";
import Link from "next/link";
import {
    AlertCircle,
    CheckCircle2,
    ChevronLeft,
    LoaderCircle,
    ShieldCheck,
    UserRoundSearch,
} from "lucide-react";

import type { ActiveOperator } from "@/types/operator";

type ApproveRequestFormProps = {
    operators: ActiveOperator[];
    isLoadingOperators: boolean;
    operatorsError: string;
    isSubmitting: boolean;
    onApprove: (operatorId: string, note: string) => Promise<void>;
    onReloadOperators: () => void;
};

export default function ApproveRequestForm({
    operators,
    isLoadingOperators,
    operatorsError,
    isSubmitting,
    onApprove,
    onReloadOperators,
}: ApproveRequestFormProps) {
    const [selectedOperatorId, setSelectedOperatorId] = useState("");
    const [note, setNote] = useState("");
    const [isConfirming, setIsConfirming] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const selectedOperator =
        operators.find(
            (operator) => operator.id === selectedOperatorId
        ) ?? null;

    const handleStartConfirmation = () => {
        setErrorMessage("");

        if (!selectedOperatorId) {
            setErrorMessage(
                "Select an active operator before approving this request."
            );
            return;
        }

        setIsConfirming(true);
    };

    const handleConfirm = async () => {
        if (!selectedOperatorId) return;

        setErrorMessage("");

        try {
            await onApprove(selectedOperatorId, note.trim());
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to approve this request."
            );
            setIsConfirming(false);
        }
    };

    return (
        <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-start gap-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                    <ShieldCheck size={18} />
                </div>

                <div>
                    <h3 className="text-sm font-bold text-forest">
                        Review & Approve Request
                    </h3>

                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                        Approval assigns an active operator, changes the
                        status to APPROVED, and notifies the customer and
                        the operator.
                    </p>
                </div>
            </div>

            {!isConfirming ? (
                <div className="mt-4 space-y-3">
                    <div className="space-y-1.5">
                        <label
                            htmlFor="approve-operator"
                            className="text-xs font-semibold text-forest"
                        >
                            Assign Active Operator *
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
                        ) : operators.length === 0 ? (
                            <div className="rounded-xl border border-amber-200 bg-white px-3.5 py-3 text-sm text-amber-800">
                                <p className="flex items-center gap-2 font-semibold">
                                    <UserRoundSearch size={15} />
                                    No active operators available
                                </p>

                                <p className="mt-1 text-xs leading-5">
                                    Create a new operator or activate an
                                    existing one before approving requests.{" "}
                                    <Link
                                        href="/admin/operators"
                                        className="font-semibold underline underline-offset-2"
                                    >
                                        Manage operators
                                    </Link>
                                </p>
                            </div>
                        ) : (
                            <select
                                id="approve-operator"
                                value={selectedOperatorId}
                                onChange={(event) =>
                                    setSelectedOperatorId(
                                        event.target.value
                                    )
                                }
                                disabled={isSubmitting}
                                className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm font-medium text-forest outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                            >
                                <option value="">
                                    Select an active operator...
                                </option>

                                {operators.map((operator) => (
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

                    <div className="space-y-1.5">
                        <label
                            htmlFor="approve-note"
                            className="text-xs font-semibold text-forest"
                        >
                            Approval Note (optional)
                        </label>

                        <textarea
                            id="approve-note"
                            value={note}
                            onChange={(event) =>
                                setNote(event.target.value)
                            }
                            maxLength={500}
                            rows={2}
                            placeholder="Internal note saved with this assignment..."
                            disabled={isSubmitting}
                            className="w-full resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                        />

                        <p className="text-right text-[11px] text-muted-foreground">
                            {note.length}/500
                        </p>
                    </div>

                    {errorMessage && (
                        <p
                            role="alert"
                            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                        >
                            {errorMessage}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={handleStartConfirmation}
                        disabled={
                            isSubmitting ||
                            isLoadingOperators ||
                            Boolean(operatorsError) ||
                            operators.length === 0
                        }
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <ShieldCheck size={15} />
                        Review Approval
                    </button>
                </div>
            ) : (
                <div className="mt-4 rounded-xl border border-amber-200 bg-white p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                        <AlertCircle size={14} />
                        Confirm Approval
                    </p>

                    <p className="mt-2 text-sm leading-6 text-foreground">
                        You are about to approve this request and assign it
                        to{" "}
                        <strong>{selectedOperator?.name}</strong>{" "}
                        {selectedOperator
                            ? `(${selectedOperator.email})`
                            : ""}
                        . The request status will change from{" "}
                        <strong>REQUESTED</strong> to{" "}
                        <strong>APPROVED</strong>.
                    </p>

                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs leading-5 text-emerald-800">
                        <CheckCircle2
                            size={14}
                            className="mt-0.5 shrink-0"
                        />
                        The customer and the assigned operator will both
                        receive a persistent in-app notification.
                    </p>

                    {errorMessage && (
                        <p
                            role="alert"
                            className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                        >
                            {errorMessage}
                        </p>
                    )}

                    <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => setIsConfirming(false)}
                            disabled={isSubmitting}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-60"
                        >
                            <ChevronLeft size={15} />
                            Back
                        </button>

                        <button
                            type="button"
                            onClick={() => void handleConfirm()}
                            disabled={isSubmitting}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                />
                            ) : (
                                <CheckCircle2 size={15} />
                            )}

                            {isSubmitting
                                ? "Approving..."
                                : "Confirm Approval"}
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}
