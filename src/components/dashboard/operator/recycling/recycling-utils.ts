// Pure recycling helpers shared by the UI and the Node test suite. This file
// intentionally has no runtime imports so it can be executed directly.

export const MAX_RECYCLING_NOTES_LENGTH = 1000;

export type RecyclingStage =
    | "all"
    | "ready"
    | "pending"
    | "processed";

export interface RecyclingStageOption {
    value: RecyclingStage;
    label: string;
    description: string;
}

// Mirrors the backend stage semantics:
// ready = no recycling record, pending = record PENDING,
// processed = record PROCESSED.
export const RECYCLING_STAGE_OPTIONS: RecyclingStageOption[] = [
    {
        value: "all",
        label: "All",
        description: "Every assigned request in the recycling workflow.",
    },
    {
        value: "ready",
        label: "Ready",
        description: "Paid requests without a recycling record yet.",
    },
    {
        value: "pending",
        label: "In Progress",
        description: "Saved records that are still being sorted.",
    },
    {
        value: "processed",
        label: "Processed",
        description: "Records that finished processing.",
    },
];

export const getRecyclingStageLabel = (
    stage: RecyclingStage
): string =>
    RECYCLING_STAGE_OPTIONS.find((option) => option.value === stage)
        ?.label ?? "All";

const roundWeight = (value: number): number =>
    Math.round(value * 100) / 100;

const weightsEqual = (first: number, second: number): boolean =>
    Math.round(first * 100) === Math.round(second * 100);

// Accepts non-negative decimals with at most two places. Rejects negatives,
// scientific notation and over-precise values.
export const parseWeightInput = (value: string): number | null => {
    const trimmed = value.trim();

    if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
        return null;
    }

    const parsed = Number(trimmed);

    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

export interface RecyclingWeightEvaluation {
    recyclableWeight: number | null;
    nonRecyclableWeight: number | null;
    remaining: number;
    errors: string[];
}

export const evaluateRecyclingWeights = (input: {
    actualWeight: number;
    recyclable: string;
    nonRecyclable: string;
}): RecyclingWeightEvaluation => {
    const recyclableWeight = parseWeightInput(input.recyclable);
    const nonRecyclableWeight = parseWeightInput(input.nonRecyclable);

    const errors: string[] = [];

    if (recyclableWeight === null) {
        errors.push(
            "Enter a valid recyclable weight (0 or more, max 2 decimals)."
        );
    }

    if (nonRecyclableWeight === null) {
        errors.push(
            "Enter a valid non-recyclable weight (0 or more, max 2 decimals)."
        );
    }

    const total =
        (recyclableWeight ?? 0) + (nonRecyclableWeight ?? 0);

    const remaining = roundWeight(input.actualWeight - total);

    if (
        recyclableWeight !== null &&
        nonRecyclableWeight !== null &&
        !weightsEqual(roundWeight(total), input.actualWeight)
    ) {
        errors.push(
            remaining > 0
                ? `${remaining} kg still unassigned.`
                : `${Math.abs(remaining)} kg over the collected weight.`
        );
    }

    return {
        recyclableWeight,
        nonRecyclableWeight,
        remaining,
        errors,
    };
};

export interface RecyclingFormRow {
    categoryId: string;
    name: string;
    actualWeight: number;
    recyclable: string;
    nonRecyclable: string;
}

export const buildRecyclingRows = (
    items: Array<{
        categoryId: string;
        name: string;
        actualWeight: number | null;
    }>,
    recordItems: Array<{
        categoryId: string;
        recyclableWeight: number;
        nonRecyclableWeight: number;
    }> | null
): RecyclingFormRow[] =>
    items.map((item) => {
        const saved = recordItems?.find(
            (recordItem) => recordItem.categoryId === item.categoryId
        );

        return {
            categoryId: item.categoryId,
            name: item.name,
            actualWeight: item.actualWeight ?? 0,
            recyclable: saved ? String(saved.recyclableWeight) : "",
            nonRecyclable: saved
                ? String(saved.nonRecyclableWeight)
                : "",
        };
    });

export interface RecyclingPayload {
    items: Array<{
        categoryId: string;
        recyclableWeight: number;
        nonRecyclableWeight: number;
    }>;
    notes?: string;
    // null clears a saved center; a value selects an active center.
    recyclingCenterId: string | null;
}

export interface RecyclingPayloadResult {
    payload: RecyclingPayload;
    errors: Record<string, string>;
    isValid: boolean;
}

// Builds the exact backend PUT body. Only category ids, the two split
// weights, the optional center and notes are ever included.
export const buildRecyclingPayload = (
    rows: RecyclingFormRow[],
    notes: string,
    recyclingCenterId: string | null = null
): RecyclingPayloadResult => {
    const errors: Record<string, string> = {};
    const seen = new Set<string>();

    const items: RecyclingPayload["items"] = [];

    for (const row of rows) {
        if (seen.has(row.categoryId)) {
            errors[row.categoryId] =
                "This category was submitted twice.";
            continue;
        }

        seen.add(row.categoryId);

        const evaluation = evaluateRecyclingWeights(row);

        if (
            evaluation.errors.length > 0 ||
            evaluation.recyclableWeight === null ||
            evaluation.nonRecyclableWeight === null
        ) {
            errors[row.categoryId] = evaluation.errors.join(" ");
            continue;
        }

        items.push({
            categoryId: row.categoryId,
            recyclableWeight: evaluation.recyclableWeight,
            nonRecyclableWeight: evaluation.nonRecyclableWeight,
        });
    }

    const trimmedNotes = notes.trim();

    if (trimmedNotes.length > MAX_RECYCLING_NOTES_LENGTH) {
        errors.notes = `Notes cannot exceed ${MAX_RECYCLING_NOTES_LENGTH} characters.`;
    }

    const payload: RecyclingPayload = {
        items,
        recyclingCenterId: recyclingCenterId || null,
    };

    // Always send notes (possibly empty) so clearing a saved note actually
    // clears it on the server. The backend turns an empty string into null.
    if (trimmedNotes.length <= MAX_RECYCLING_NOTES_LENGTH) {
        payload.notes = trimmedNotes;
    }

    return {
        payload,
        errors,
        isValid:
            Object.keys(errors).length === 0 &&
            items.length === rows.length,
    };
};

export const buildRecyclingQueuePath = (params: {
    stage: RecyclingStage;
    page: number;
    limit: number;
}): string => {
    const search = new URLSearchParams();

    if (params.stage !== "all") {
        search.set("stage", params.stage);
    }

    search.set("page", String(params.page));
    search.set("limit", String(params.limit));

    return `?${search.toString()}`;
};

export const getRecyclingDetailsPath = (requestId: string): string =>
    `/${encodeURIComponent(requestId)}`;

export const getRecyclingProcessPath = (requestId: string): string =>
    `/${encodeURIComponent(requestId)}/process`;

// PROCESSED records are final and read-only.
export const isRecyclingRecordEditable = (
    processingStatus: string | null
): boolean => processingStatus !== "PROCESSED";

export const isRecyclingDraftSaved = (
    payload: {
        items: Array<{
            categoryId: string;
            recyclableWeight: number;
            nonRecyclableWeight: number;
        }>;
        notes?: string;
        recyclingCenterId?: string | null;
    },
    record: {
        items: Array<{
            categoryId: string;
            recyclableWeight: number;
            nonRecyclableWeight: number;
        }>;
        notes: string | null;
        recyclingCenterId?: string | null;
    } | null
): boolean => {
    if (!record || payload.items.length !== record.items.length) {
        return false;
    }

    const savedById = new Map(
        record.items.map((item) => [item.categoryId, item])
    );

    for (const item of payload.items) {
        const saved = savedById.get(item.categoryId);

        if (
            !saved ||
            !weightsEqual(item.recyclableWeight, saved.recyclableWeight) ||
            !weightsEqual(
                item.nonRecyclableWeight,
                saved.nonRecyclableWeight
            )
        ) {
            return false;
        }
    }

    return (
        (payload.notes ?? "") === (record.notes ?? "") &&
        (payload.recyclingCenterId ?? null) ===
            (record.recyclingCenterId ?? null)
    );
};

export const canProcessRecycling = (options: {
    canRecycle: boolean;
    recordStatus: string | null;
    hasUnsavedChanges: boolean;
    hasValidDraft: boolean;
}): boolean =>
    options.canRecycle &&
    options.recordStatus === "PENDING" &&
    !options.hasUnsavedChanges &&
    options.hasValidDraft;

export const getRecyclingProgressLabel = (
    processedItems: number,
    totalItems: number
): string => {
    if (totalItems <= 0) {
        return "No categories";
    }

    return `${processedItems}/${totalItems} categories processed`;
};
