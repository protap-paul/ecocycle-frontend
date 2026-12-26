import type {
    CollectionRequestStatus,
    PaymentStatus,
} from "./collection-request";

export const RECYCLING_PROCESSING_STATUSES = [
    "PENDING",
    "PROCESSED",
] as const;

export type RecyclingProcessingStatus =
    (typeof RECYCLING_PROCESSING_STATUSES)[number];

export const RECYCLING_QUEUE_STAGES = [
    "all",
    "ready",
    "pending",
    "processed",
] as const;

export type RecyclingQueueStage =
    (typeof RECYCLING_QUEUE_STAGES)[number];

export interface RecyclingItemDetails {
    categoryId: string;
    name: string;
    actualWeight: number;
    recyclableWeight: number;
    nonRecyclableWeight: number;
    processingStatus: RecyclingProcessingStatus;
    processedAt: string | null;
}

export interface RecyclingDetails {
    id: string;
    requestId: string;
    processingStatus: RecyclingProcessingStatus;
    items: RecyclingItemDetails[];
    recycledWeight: number;
    nonRecycledWeight: number;
    totalActualWeight: number;
    recyclingCenterId: string | null;
    recyclingCenterName: string | null;
    notes: string | null;
    processedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

// Customer/Admin-safe completed recycling view. Internal ids and operator
// references are intentionally excluded.
export interface RecyclingVisibilityItemDetails {
    name: string;
    actualWeight: number;
    recyclableWeight: number;
    nonRecyclableWeight: number;
}

export interface RecyclingVisibilityDetails {
    processingStatus: RecyclingProcessingStatus;
    items: RecyclingVisibilityItemDetails[];
    recycledWeight: number;
    nonRecycledWeight: number;
    totalActualWeight: number;
    notes: string | null;
    recyclingCenterName: string | null;
    processedAt: string | null;
}

export interface RecyclingQueueItem {
    id: string;
    requestNumber: string;
    customerName: string;
    status: CollectionRequestStatus;
    paymentStatus: PaymentStatus;
    finalFee: number | null;
    totalActualWeight: number;
    recycling: {
        recordId: string | null;
        processingStatus: RecyclingProcessingStatus | null;
        processedItems: number;
        totalItems: number;
        processedAt: string | null;
    };
}

export interface RecyclingPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface RecyclingQueueResponse {
    success: boolean;
    message: string;
    data: RecyclingQueueItem[];
    pagination: RecyclingPagination;
}

export interface OperatorRecyclingDetails {
    request: {
        id: string;
        requestNumber: string;
        customerName: string;
        status: CollectionRequestStatus;
        paymentStatus: PaymentStatus;
        finalFee: number | null;
        collectedAt: string | null;
    };
    items: Array<{
        categoryId: string;
        name: string;
        actualWeight: number | null;
    }>;
    canRecycle: boolean;
    recycling: RecyclingDetails | null;
}

export interface OperatorRecyclingDetailsResponse {
    success: boolean;
    message: string;
    data: OperatorRecyclingDetails;
}

export interface RecyclingSaveItemInput {
    categoryId: string;
    recyclableWeight: number;
    nonRecyclableWeight: number;
}

// Exact backend PUT contract: no actual weights, names, statuses or totals.
export interface RecyclingSaveInput {
    items: RecyclingSaveItemInput[];
    notes?: string;
    // Optional active center. null clears a saved selection; omitted keeps it.
    recyclingCenterId?: string | null;
}

export interface RecyclingRecordResponse {
    success: boolean;
    message: string;
    data: RecyclingDetails;
}
