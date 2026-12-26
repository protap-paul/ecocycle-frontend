import type {
    CollectionRequestStatus,
    CollectionRequestStatusFilter,
    PaymentStatus,
    PickupTimeSlot,
    RequestSortOrder,
} from "./collection-request";

// Mirrors the backend GET /api/operator/requests response. The backend
// derives the Operator from the JWT, so no operator id is ever sent.
export interface OperatorAssignedRequestWasteCategory {
    categoryId: string;
    name: string;
    estimatedWeight: number;
}

export interface OperatorAssignedRequestListItem {
    id: string;
    requestNumber: string;
    customer: {
        name: string;
        email: string;
        phoneNumber: string;
    };
    pickupAddress: string;
    preferredPickupDate: string;
    preferredPickupTime: string;
    wasteCategories: OperatorAssignedRequestWasteCategory[];
    estimatedWeight: number;
    status: CollectionRequestStatus;
    createdAt: string;
}

export interface OperatorAssignedRequestPagination {
    currentPage: number;
    limit: number;
    totalItems: number;
    totalPages: number;
}

export interface OperatorAssignedRequestListResponse {
    success: boolean;
    message: string;
    data: OperatorAssignedRequestListItem[];
    pagination: OperatorAssignedRequestPagination;
}

export interface OperatorAssignedRequestListParams {
    search?: string;
    status?: CollectionRequestStatusFilter;
    sortOrder?: RequestSortOrder;
    page?: number;
    limit?: number;
}

// Mirrors the backend GET /api/operator/requests/:id response DTO.
export interface OperatorAssignedRequestItemDetails {
    categoryId: string;
    name: string;
    image: string;
    estimatedWeight: number;
    pricePerKg: number;
    estimatedFee: number | null;
    actualWeight: number | null;
    actualLineTotal: number | null;
}

export interface OperatorAssignedRequestTimelineEntry {
    status: CollectionRequestStatus;
    message: string;
    actorRole: "customer" | "admin" | "operator" | "system";
    createdAt: string;
}

export interface OperatorAssignedRequestDetails {
    id: string;
    requestNumber: string;
    customer: {
        name: string;
        email: string;
        phoneNumber: string;
    };
    pickupAddress: string;
    serviceArea: {
        name: string;
        city: string;
    };
    preferredPickupDate: string;
    preferredPickupTime: string;
    scheduledPickupDate: string | null;
    scheduledPickupTime: string | null;
    scheduledAt: string | null;
    pickupInstructions: string | null;
    wasteCategories: OperatorAssignedRequestItemDetails[];
    totalEstimatedWeight: number;
    estimatedFee: number;
    finalFee: number | null;
    collectionProofUrl: string | null;
    collectionNotes: string | null;
    collectedAt: string | null;
    status: CollectionRequestStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
    timeline: OperatorAssignedRequestTimelineEntry[];
}

export interface OperatorAssignedRequestDetailsResponse {
    success: boolean;
    message: string;
    data: OperatorAssignedRequestDetails;
}

// Exact body accepted by PATCH /api/operator/requests/:id/schedule.
export interface OperatorAssignedRequestScheduleInput {
    scheduledPickupDate: string;
    scheduledPickupTime: PickupTimeSlot;
    note?: string;
}

// Exact body accepted by PATCH /api/operator/requests/:id/collect.
// finalFee, pricePerKg and workflow fields are never sent: the backend
// calculates them from the saved item snapshots.
export interface OperatorAssignedRequestCollectItemInput {
    categoryId: string;
    actualWeight: number;
}

export interface OperatorAssignedRequestCollectInput {
    items: OperatorAssignedRequestCollectItemInput[];
    collectionProofUrl?: string;
    collectionNotes?: string;
}
