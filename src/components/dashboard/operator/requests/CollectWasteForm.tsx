"use client";

import { useState, type FormEvent } from "react";
import {
    AlertCircle,
    ImageOff,
    LoaderCircle,
    PackageCheck,
    Recycle,
    Scale,
    StickyNote,
} from "lucide-react";

import {
    OperatorRequestApiError,
    collectOperatorAssignedRequest,
} from "@/lib/api/operator-request";

import { uploadCollectionProof } from "@/lib/api/uploads";

import ImageUploadField from "@/components/shared/ImageUploadField";

import {
    formatCurrency,
    formatWeight,
} from "@/components/dashboard/customer/customer-request-utils";

import type {
    OperatorAssignedRequestDetails,
    OperatorAssignedRequestItemDetails,
} from "@/types/operator-request";

type CollectWasteFormProps = {
    requestId: string;
    wasteCategories: OperatorAssignedRequestItemDetails[];
    onCollected: (
        request: OperatorAssignedRequestDetails,
        message: string
    ) => void;
    // Called for 409/404 so the details page can reload the request.
    onRequestChanged: (message: string) => void;
};

export type CollectWasteDraft = {
    weights: Record<string, string>;
    collectionProofUrl: string;
    collectionNotes: string;
};

const MAX_NOTES_LENGTH = 1000;
const MAX_PROOF_URL_LENGTH = 1000;

const isValidHttpUrl = (value: string): boolean => {
    try {
        const url = new URL(value);

        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
};

// Pure validation, shared by the form and its tests. The backend repeats
// every rule, so this is only for fast feedback.
export const validateCollectWasteDraft = (
    draft: CollectWasteDraft,
    wasteCategories: OperatorAssignedRequestItemDetails[]
): Record<string, string> => {
    const errors: Record<string, string> = {};

    let totalWeight = 0;
    let hasWeightError = false;

    for (const category of wasteCategories) {
        const rawValue =
            draft.weights[category.categoryId]?.trim() ?? "";

        if (!rawValue) {
            errors[`weight.${category.categoryId}`] =
                "Enter the collected weight for this category.";
            hasWeightError = true;
            continue;
        }

        const weight = Number(rawValue);

        if (!Number.isFinite(weight)) {
            errors[`weight.${category.categoryId}`] =
                "Enter a valid number.";
            hasWeightError = true;
        } else if (weight < 0) {
            errors[`weight.${category.categoryId}`] =
                "Actual weight cannot be negative.";
            hasWeightError = true;
        } else {
            totalWeight += weight;
        }
    }

    if (!hasWeightError && totalWeight <= 0) {
        errors.total =
            "Total collected weight must be greater than zero.";
    }

    const proofUrl = draft.collectionProofUrl.trim();

    if (proofUrl) {
        if (proofUrl.length > MAX_PROOF_URL_LENGTH) {
            errors.collectionProofUrl =
                "Collection proof URL is too long.";
        } else if (!isValidHttpUrl(proofUrl)) {
            errors.collectionProofUrl =
                "Enter a valid HTTP(S) proof URL.";
        }
    }

    if (draft.collectionNotes.length > MAX_NOTES_LENGTH) {
        errors.collectionNotes = `Notes cannot exceed ${MAX_NOTES_LENGTH} characters.`;
    }

    return errors;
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

export default function CollectWasteForm({
    requestId,
    wasteCategories,
    onCollected,
    onRequestChanged,
}: CollectWasteFormProps) {
    const [weights, setWeights] = useState<Record<string, string>>(
        () =>
            Object.fromEntries(
                wasteCategories.map((category) => [
                    category.categoryId,
                    "",
                ])
            )
    );

    const [collectionProofUrl, setCollectionProofUrl] = useState("");
    const [collectionNotes, setCollectionNotes] = useState("");

    const [fieldErrors, setFieldErrors] = useState<
        Record<string, string>
    >({});
    const [submitError, setSubmitError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const totalWeight = wasteCategories.reduce((total, category) => {
        const value = Number(weights[category.categoryId]);

        return Number.isFinite(value) && value > 0
            ? total + value
            : total;
    }, 0);

    const updateWeight = (categoryId: string, value: string) => {
        setWeights((current) => ({
            ...current,
            [categoryId]: value,
        }));

        setFieldErrors((current) => {
            const next = { ...current };
            delete next[`weight.${categoryId}`];
            delete next.total;
            return next;
        });
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const errors = validateCollectWasteDraft(
            { weights, collectionProofUrl, collectionNotes },
            wasteCategories
        );

        setFieldErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        setIsSubmitting(true);
        setSubmitError("");

        try {
            const response = await collectOperatorAssignedRequest(
                requestId,
                {
                    items: wasteCategories.map((category) => ({
                        categoryId: category.categoryId,
                        actualWeight: Number(
                            weights[category.categoryId]
                        ),
                    })),
                    ...(collectionProofUrl.trim()
                        ? {
                              collectionProofUrl:
                                  collectionProofUrl.trim(),
                          }
                        : {}),
                    ...(collectionNotes.trim()
                        ? { collectionNotes: collectionNotes.trim() }
                        : {}),
                }
            );

            onCollected(response.data, response.message);
        } catch (error) {
            if (
                error instanceof OperatorRequestApiError &&
                (error.status === 409 || error.status === 404)
            ) {
                onRequestChanged(error.message);
                return;
            }

            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "Unable to record this collection."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <p className="flex items-start gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3.5 py-2.5 text-[11px] leading-5 text-emerald-800">
                <Scale size={13} className="mt-0.5 shrink-0" />
                Enter the actual collected weight for every category. The
                final fee is calculated by the server from the saved price
                per kg snapshots.
            </p>

            <div className="space-y-3">
                {wasteCategories.map((category) => {
                    const inputId = `actual-weight-${category.categoryId}`;
                    const error =
                        fieldErrors[`weight.${category.categoryId}`];

                    return (
                        <div
                            key={category.categoryId}
                            className="rounded-xl border border-border/70 p-3.5"
                        >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex min-w-0 items-center gap-2.5">
                                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-emerald-50">
                                        {category.image ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={category.image}
                                                alt={category.name}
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
                                            {category.name}
                                        </p>

                                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                                            <span className="inline-flex items-center gap-1">
                                                <Scale size={10} />
                                                Est.{" "}
                                                {formatWeight(
                                                    category.estimatedWeight
                                                )}
                                            </span>

                                            <span className="inline-flex items-center gap-1">
                                                <Recycle size={10} />
                                                Saved price{" "}
                                                {formatCurrency(
                                                    category.pricePerKg
                                                )}
                                                /kg
                                            </span>
                                        </p>
                                    </div>
                                </div>

                                <div className="w-full shrink-0 sm:w-44">
                                    <label
                                        htmlFor={inputId}
                                        className="text-[11px] font-semibold text-forest"
                                    >
                                        Actual Weight (kg) *
                                    </label>

                                    <input
                                        id={inputId}
                                        type="number"
                                        inputMode="decimal"
                                        min="0"
                                        step="any"
                                        value={
                                            weights[category.categoryId] ??
                                            ""
                                        }
                                        onChange={(event) =>
                                            updateWeight(
                                                category.categoryId,
                                                event.target.value
                                            )
                                        }
                                        disabled={isSubmitting}
                                        aria-invalid={Boolean(error)}
                                        placeholder="e.g. 2.5"
                                        className="mt-1 h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                                    />

                                    <FieldError message={error} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <ImageUploadField
                    id="collection-proof"
                    label="Collection Proof Image (optional)"
                    value={collectionProofUrl}
                    onChange={setCollectionProofUrl}
                    onUpload={(file) =>
                        uploadCollectionProof(requestId, file)
                    }
                    disabled={isSubmitting}
                    errorMessage={fieldErrors.collectionProofUrl}
                    helpText="Upload a photo of the collected waste, or paste a public image URL."
                />

                <div className="space-y-1.5">
                    <label
                        htmlFor="collection-notes"
                        className="flex items-center gap-1.5 text-xs font-semibold text-forest"
                    >
                        <StickyNote size={13} className="text-emerald-600" />
                        Collection Notes (optional)
                    </label>

                    <textarea
                        id="collection-notes"
                        value={collectionNotes}
                        onChange={(event) =>
                            setCollectionNotes(event.target.value)
                        }
                        maxLength={MAX_NOTES_LENGTH}
                        rows={2}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(fieldErrors.collectionNotes)}
                        placeholder="Anything recorded during collection..."
                        className="w-full resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                    />

                    <div className="flex items-center justify-between gap-3">
                        <FieldError message={fieldErrors.collectionNotes} />

                        <p className="ml-auto text-[11px] text-muted-foreground">
                            {collectionNotes.length}/{MAX_NOTES_LENGTH}
                        </p>
                    </div>
                </div>
            </div>

            {fieldErrors.total && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                    {fieldErrors.total}
                </p>
            )}

            {submitError && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                    {submitError}
                </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] leading-5 text-muted-foreground">
                    Total collected weight:{" "}
                    <span className="font-semibold text-forest">
                        {formatWeight(totalWeight)}
                    </span>
                </p>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? (
                        <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                        <PackageCheck size={15} />
                    )}

                    {isSubmitting ? "Recording..." : "Record Collection"}
                </button>
            </div>
        </form>
    );
}
