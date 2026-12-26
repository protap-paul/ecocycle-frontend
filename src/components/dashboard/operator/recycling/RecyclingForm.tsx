"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    LoaderCircle,
    Recycle,
    Save,
    Scale,
    ShieldCheck,
    StickyNote,
} from "lucide-react";

import {
    OperatorRecyclingApiError,
    getActiveRecyclingCenters,
    processOperatorRecycling,
    saveOperatorRecyclingRecord,
    type ActiveRecyclingCenter,
} from "@/lib/api/operator-recycling";

import {
    formatWeight,
} from "@/components/dashboard/customer/customer-request-utils";

import type {
    OperatorRecyclingDetails,
    RecyclingDetails,
} from "@/types/recycling";

import {
    MAX_RECYCLING_NOTES_LENGTH,
    buildRecyclingPayload,
    buildRecyclingRows,
    canProcessRecycling,
    evaluateRecyclingWeights,
    isRecyclingDraftSaved,
} from "./recycling-utils";

type RecyclingFormProps = {
    requestId: string;
    items: OperatorRecyclingDetails["items"];
    record: RecyclingDetails | null;
    canRecycle: boolean;
    onSaved: (record: RecyclingDetails, message: string) => void;
    onProcessed: (record: RecyclingDetails, message: string) => void;
    onRequestChanged: (message: string) => void;
};

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p
            role="alert"
            className="mt-1.5 flex items-start gap-1 text-xs text-red-600"
        >
            <AlertCircle size={12} className="mt-0.5 shrink-0" />
            {message}
        </p>
    );
}

const toErrorMessage = (error: unknown): string => {
    if (error instanceof OperatorRecyclingApiError) {
        const issues = Array.isArray(error.errors) ? error.errors : [];

        const details = issues
            .map((issue) => {
                if (
                    typeof issue === "object" &&
                    issue !== null &&
                    "message" in issue &&
                    typeof issue.message === "string"
                ) {
                    return issue.message;
                }

                return null;
            })
            .filter((message): message is string => Boolean(message));

        return details.length > 0
            ? `${error.message} ${details.join(" ")}`
            : error.message;
    }

    return error instanceof Error
        ? error.message
        : "Something went wrong.";
};

export default function RecyclingForm({
    requestId,
    items,
    record,
    canRecycle,
    onSaved,
    onProcessed,
    onRequestChanged,
}: RecyclingFormProps) {
    const [rows, setRows] = useState(() =>
        buildRecyclingRows(items, record?.items ?? null)
    );
    const [notes, setNotes] = useState(record?.notes ?? "");
    const [centerId, setCenterId] = useState(
        record?.recyclingCenterId ?? ""
    );
    const [centers, setCenters] = useState<ActiveRecyclingCenter[]>([]);
    const [centersError, setCentersError] = useState("");
    const [isLoadingCenters, setIsLoadingCenters] = useState(false);

    const [fieldErrors, setFieldErrors] = useState<
        Record<string, string>
    >({});
    const [submitError, setSubmitError] = useState("");

    const [isSaving, setIsSaving] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isConfirmingProcess, setIsConfirmingProcess] = useState(false);

    const confirmProcessRef = useRef<HTMLButtonElement>(null);

    // Keyboard focus moves to the final confirmation action.
    useEffect(() => {
        if (isConfirmingProcess) {
            confirmProcessRef.current?.focus();
        }
    }, [isConfirmingProcess]);

    const isProcessed = record?.processingStatus === "PROCESSED";
    const isBusy = isSaving || isProcessing;

    // Load active centers only while the record can still be edited.
    useEffect(() => {
        if (!canRecycle || isProcessed) {
            return;
        }

        let isCancelled = false;
        const controller = new AbortController();

        const loadCenters = async () => {
            setIsLoadingCenters(true);
            setCentersError("");

            try {
                const activeCenters = await getActiveRecyclingCenters(
                    controller.signal
                );

                if (!isCancelled) {
                    setCenters(activeCenters);
                }
            } catch (error) {
                if (
                    !isCancelled &&
                    !(
                        error instanceof DOMException &&
                        error.name === "AbortError"
                    )
                ) {
                    setCentersError(
                        error instanceof Error
                            ? error.message
                            : "Unable to load recycling centers."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoadingCenters(false);
                }
            }
        };

        void loadCenters();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [canRecycle, isProcessed]);

    const savedCenterIsInactive =
        Boolean(centerId) &&
        !centers.some((center) => center.id === centerId);

    const payloadResult = buildRecyclingPayload(
        rows,
        notes,
        savedCenterIsInactive ? null : centerId || null
    );

    const hasUnsavedChanges = record
        ? !isRecyclingDraftSaved(payloadResult.payload, record)
        : rows.some(
              (row) =>
                  row.recyclable.trim() !== "" ||
                  row.nonRecyclable.trim() !== ""
          );

    const processEnabled = canProcessRecycling({
        canRecycle,
        recordStatus: record?.processingStatus ?? null,
        hasUnsavedChanges,
        hasValidDraft: payloadResult.isValid,
    });

    const updateRow = (
        categoryId: string,
        field: "recyclable" | "nonRecyclable",
        value: string
    ) => {
        setRows((current) =>
            current.map((row) =>
                row.categoryId === categoryId
                    ? { ...row, [field]: value }
                    : row
            )
        );

        setFieldErrors((current) => {
            const next = { ...current };
            delete next[categoryId];
            return next;
        });
    };

    const handleSave = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isBusy || isProcessed) {
            return;
        }

        setFieldErrors(payloadResult.errors);
        setSubmitError("");

        if (!payloadResult.isValid) {
            return;
        }

        setIsSaving(true);

        try {
            const response = await saveOperatorRecyclingRecord(
                requestId,
                payloadResult.payload
            );

            onSaved(response.data, response.message);
        } catch (error) {
            if (
                error instanceof OperatorRecyclingApiError &&
                (error.status === 404 || error.status === 409)
            ) {
                onRequestChanged(error.message);
                return;
            }

            setSubmitError(toErrorMessage(error));
        } finally {
            setIsSaving(false);
        }
    };

    const handleProcess = async () => {
        if (!processEnabled || isProcessing) {
            return;
        }

        setIsProcessing(true);
        setSubmitError("");

        try {
            const response = await processOperatorRecycling(requestId);

            setIsConfirmingProcess(false);
            onProcessed(response.data, response.message);
        } catch (error) {
            if (
                error instanceof OperatorRecyclingApiError &&
                (error.status === 404 || error.status === 409)
            ) {
                onRequestChanged(error.message);
                return;
            }

            setSubmitError(toErrorMessage(error));
            setIsConfirmingProcess(false);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSave} noValidate className="space-y-5">
            <p className="flex items-start gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-[11px] leading-5 text-emerald-800">
                <Recycle size={13} className="mt-0.5 shrink-0" />
                For every category, split the collected weight into
                recyclable and non-recyclable parts. The two values must add
                up exactly to the collected weight.
            </p>

            <div className="space-y-3">
                {rows.map((row) => {
                    const evaluation = evaluateRecyclingWeights(row);
                    const isBalanced = evaluation.errors.length === 0;
                    const error = fieldErrors[row.categoryId];

                    return (
                        <div
                            key={row.categoryId}
                            className="rounded-xl border border-border/70 p-3.5"
                        >
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                                <div className="flex min-w-0 items-start gap-2.5">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-emerald-50 text-emerald-700">
                                        <Recycle size={16} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-forest">
                                            {row.name}
                                        </p>

                                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                                            <Scale size={10} />
                                            Collected:{" "}
                                            {formatWeight(
                                                row.actualWeight
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:shrink-0">
                                    <div>
                                        <label
                                            htmlFor={`recyclable-${row.categoryId}`}
                                            className="text-[11px] font-semibold text-forest"
                                        >
                                            Recyclable (kg)
                                        </label>

                                        <input
                                            id={`recyclable-${row.categoryId}`}
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            step="0.01"
                                            value={row.recyclable}
                                            onChange={(event) =>
                                                updateRow(
                                                    row.categoryId,
                                                    "recyclable",
                                                    event.target.value
                                                )
                                            }
                                            disabled={isBusy || isProcessed}
                                            aria-invalid={Boolean(error)}
                                            placeholder="0.00"
                                            className="mt-1 h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60 lg:w-36"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor={`non-recyclable-${row.categoryId}`}
                                            className="text-[11px] font-semibold text-forest"
                                        >
                                            Non-recyclable (kg)
                                        </label>

                                        <input
                                            id={`non-recyclable-${row.categoryId}`}
                                            type="number"
                                            inputMode="decimal"
                                            min="0"
                                            step="0.01"
                                            value={row.nonRecyclable}
                                            onChange={(event) =>
                                                updateRow(
                                                    row.categoryId,
                                                    "nonRecyclable",
                                                    event.target.value
                                                )
                                            }
                                            disabled={isBusy || isProcessed}
                                            aria-invalid={Boolean(error)}
                                            placeholder="0.00"
                                            className="mt-1 h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60 lg:w-36"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="text-muted-foreground">
                                    Allocated:{" "}
                                    <span className="font-semibold text-forest">
                                        {formatWeight(
                                            (evaluation.recyclableWeight ??
                                                0) +
                                                (evaluation.nonRecyclableWeight ??
                                                    0)
                                        )}
                                    </span>{" "}
                                    of {formatWeight(row.actualWeight)}
                                </span>

                                <span
                                    aria-live="polite"
                                    className={`inline-flex items-center gap-1 font-semibold ${
                                        isBalanced
                                            ? "text-emerald-700"
                                            : "text-amber-700"
                                    }`}
                                >
                                    {isBalanced ? (
                                        <>
                                            <CheckCircle2 size={11} />
                                            Balanced
                                        </>
                                    ) : evaluation.remaining > 0 ? (
                                        `${evaluation.remaining} kg remaining`
                                    ) : (
                                        `${Math.abs(
                                            evaluation.remaining
                                        )} kg over`
                                    )}
                                </span>
                            </div>

                            <FieldError message={error} />
                        </div>
                    );
                })}
            </div>

            <div className="space-y-1.5">
                <label
                    htmlFor="recycling-center"
                    className="flex items-center gap-1.5 text-xs font-semibold text-forest"
                >
                    <Building2 size={13} className="text-emerald-600" />
                    Recycling Center (optional)
                </label>

                <select
                    id="recycling-center"
                    value={centerId}
                    onChange={(event) => setCenterId(event.target.value)}
                    disabled={isBusy || isProcessed || isLoadingCenters}
                    className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                >
                    <option value="">No center assigned</option>

                    {savedCenterIsInactive && centerId && (
                        <option value={centerId}>
                            {record?.recyclingCenterName ?? "Saved center"}{" "}
                            (inactive)
                        </option>
                    )}

                    {centers.map((center) => (
                        <option key={center.id} value={center.id}>
                            {center.name} — {center.address}
                        </option>
                    ))}
                </select>

                {isLoadingCenters && (
                    <p className="text-[11px] text-muted-foreground">
                        Loading active centers...
                    </p>
                )}

                {centersError && (
                    <p
                        role="alert"
                        className="text-[11px] text-red-600"
                    >
                        {centersError}
                    </p>
                )}

                {savedCenterIsInactive && centerId && (
                    <p className="text-[11px] leading-4 text-amber-700">
                        The saved center is inactive. Choose an active
                        center or leave it unassigned; saving clears the
                        inactive selection.
                    </p>
                )}
            </div>

            <div className="space-y-1.5">
                <label
                    htmlFor="recycling-notes"
                    className="flex items-center gap-1.5 text-xs font-semibold text-forest"
                >
                    <StickyNote size={13} className="text-emerald-600" />
                    Recycling Notes (optional)
                </label>

                <textarea
                    id="recycling-notes"
                    value={notes}
                    onChange={(event) => {
                        setNotes(event.target.value);
                        setFieldErrors((current) => {
                            const next = { ...current };
                            delete next.notes;
                            return next;
                        });
                    }}
                    maxLength={MAX_RECYCLING_NOTES_LENGTH}
                    rows={2}
                    disabled={isBusy || isProcessed}
                    aria-invalid={Boolean(fieldErrors.notes)}
                    placeholder="Anything recorded while sorting..."
                    className="w-full resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />

                <div className="flex items-center justify-between gap-3">
                    <FieldError message={fieldErrors.notes} />

                    <p className="ml-auto text-[11px] text-muted-foreground">
                        {notes.length}/{MAX_RECYCLING_NOTES_LENGTH}
                    </p>
                </div>
            </div>

            {submitError && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm leading-6 text-red-700"
                >
                    {submitError}
                </p>
            )}

            <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] leading-5 text-muted-foreground">
                    Saving keeps the record in PENDING. Processing is a
                    separate, final step.
                </p>

                <button
                    type="submit"
                    disabled={isBusy || isProcessed}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSaving ? (
                        <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                        <Save size={15} />
                    )}
                    {isSaving ? "Saving..." : "Save Record"}
                </button>
            </div>

            <div className="rounded-xl border border-border/70 bg-cream/30 p-3.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-forest">
                            <ShieldCheck size={14} className="text-emerald-600" />
                            Process Recycling
                        </p>

                        <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                            {record
                                ? hasUnsavedChanges
                                    ? "Save your changes before processing."
                                    : "This is final: the record becomes immutable and the request is completed."
                                : "Save the record before processing."}
                        </p>
                    </div>

                    {!isConfirmingProcess && (
                        <button
                            type="button"
                            onClick={() => setIsConfirmingProcess(true)}
                            disabled={!processEnabled || isBusy}
                            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <CheckCircle2 size={15} />
                            Process Recycling
                        </button>
                    )}
                </div>

                {isConfirmingProcess && (
                    <div
                        role="alertdialog"
                        aria-labelledby="process-recycling-title"
                        className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5"
                    >
                        <p
                            id="process-recycling-title"
                            className="text-sm font-bold text-amber-900"
                        >
                            Process recycling and complete this request?
                        </p>

                        <p className="mt-1 text-xs leading-5 text-amber-800">
                            The recycling record becomes immutable and the
                            collection request will be marked COMPLETED.
                            This cannot be undone from this screen.
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <button
                                ref={confirmProcessRef}
                                type="button"
                                onClick={() => void handleProcess()}
                                disabled={isProcessing}
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-amber-700 px-3 text-xs font-semibold text-white transition-colors hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isProcessing ? (
                                    <LoaderCircle
                                        size={14}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <CheckCircle2 size={14} />
                                )}
                                {isProcessing
                                    ? "Processing..."
                                    : "Confirm & Complete"}
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    setIsConfirmingProcess(false)
                                }
                                disabled={isProcessing}
                                className="inline-flex h-9 items-center justify-center rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-60"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </form>
    );
}
