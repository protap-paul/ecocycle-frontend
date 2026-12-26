import type { RecyclingVisibilityDetails } from "@/types/recycling";

// Pure view-model builder for the Customer recycling summary. It never
// invents weights: invalid or missing numbers become null and are rendered as
// "Not recorded" by the component.

export type RecyclingVisibilityState = "pending" | "completed";

export interface RecyclingVisibilityRow {
    key: string;
    name: string;
    actualWeight: number | null;
    recyclableWeight: number | null;
    nonRecyclableWeight: number | null;
}

export interface RecyclingVisibilityTotals {
    actualWeight: number | null;
    recyclableWeight: number | null;
    nonRecyclableWeight: number | null;
}

export interface RecyclingVisibilityViewModel {
    state: RecyclingVisibilityState;
    statusLabel: string;
    processedAt: string | null;
    totals: RecyclingVisibilityTotals | null;
    rows: RecyclingVisibilityRow[];
    notes: string | null;
    centerName: string | null;
}

const toSafeWeight = (value: number): number | null =>
    Number.isFinite(value) && value >= 0 ? value : null;

const normalizeText = (
    value: string | null | undefined
): string | null =>
    typeof value === "string" && value.trim() ? value.trim() : null;

const normalizeProcessedAt = (
    value: string | null
): string | null => {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? null : value;
};

const buildPendingViewModel = (): RecyclingVisibilityViewModel => ({
    state: "pending",
    statusLabel: "Pending",
    processedAt: null,
    totals: null,
    rows: [],
    notes: null,
    centerName: null,
});

export const buildRecyclingVisibilityViewModel = (
    recycling: RecyclingVisibilityDetails | null
): RecyclingVisibilityViewModel => {
    // Only PROCESSED records are completed recycling information.
    if (!recycling || recycling.processingStatus !== "PROCESSED") {
        return buildPendingViewModel();
    }

    return {
        state: "completed",
        statusLabel: "Processed",
        processedAt: normalizeProcessedAt(recycling.processedAt),
        totals: {
            actualWeight: toSafeWeight(recycling.totalActualWeight),
            recyclableWeight: toSafeWeight(recycling.recycledWeight),
            nonRecyclableWeight: toSafeWeight(
                recycling.nonRecycledWeight
            ),
        },
        rows: recycling.items.map((item, index) => ({
            key: `${item.name}-${index}`,
            name: normalizeText(item.name) ?? "Unnamed category",
            actualWeight: toSafeWeight(item.actualWeight),
            recyclableWeight: toSafeWeight(item.recyclableWeight),
            nonRecyclableWeight: toSafeWeight(
                item.nonRecyclableWeight
            ),
        })),
        notes: normalizeText(recycling.notes),
        centerName: normalizeText(recycling.recyclingCenterName),
    };
};
