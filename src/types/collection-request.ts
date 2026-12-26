import type { RecyclingVisibilityDetails } from "./recycling";

export const COLLECTION_REQUEST_STATUSES = [
    "REQUESTED",
    "APPROVED",
    "REJECTED",
    "SCHEDULED",
    "COLLECTED",
    "AWAITING_PAYMENT",
    "PAID",
    "COMPLETED",
    "CANCELLED",
] as const;

export type CollectionRequestStatus =
    (typeof COLLECTION_REQUEST_STATUSES)[number];

export const PAYMENT_STATUSES = [
    "UNPAID",
    "PENDING",
    "PAID",
    "FAILED",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PICKUP_TIME_SLOTS = [
    "08:00 AM - 10:00 AM",
    "10:00 AM - 12:00 PM",
    "12:00 PM - 02:00 PM",
    "02:00 PM - 04:00 PM",
    "04:00 PM - 06:00 PM",
] as const;

export type PickupTimeSlot = (typeof PICKUP_TIME_SLOTS)[number];

// Admin list representation
export interface CollectionRequest {
    id: string;
    requestNumber: string;
    customer: {
        id: string;
        name: string;
        email: string;
        phoneNumber: string;
    };
    serviceArea: {
        name: string;
        city: string;
    };
    preferredPickupDate: string;
    preferredPickupTime: string;
    status: CollectionRequestStatus;
    paymentStatus: PaymentStatus;
    estimatedFee: number;
    finalFee: number | null;
    itemsCount: number;
    totalEstimatedWeight: number;
    assignedOperator: {
        name: string;
    } | null;
    createdAt: string;
}

export interface CollectionRequestItemDetails {
    categoryId: string;
    name: string;
    image: string;
    pricePerKg: number;
    acceptedWaste: string[];
    estimatedWeight: number;
    actualWeight: number | null;
    estimatedLineTotal: number;
    actualLineTotal: number | null;
    description: string | null;
    wasteImage: string | null;
}

export interface CollectionRequestTimelineEntry {
    status: CollectionRequestStatus;
    message: string;
    actorRole: "customer" | "admin" | "operator" | "system";
    createdAt: string;
}

export type AssignmentAction = "ASSIGNED" | "REASSIGNED";

export interface CollectionRequestAssignmentDetails {
    operatorId: string;
    name: string;
    email: string;
    phoneNumber: string;
    assignedAt: string | null;
    assignedBy: string | null;
}

export interface CollectionRequestAssignmentHistoryEntry {
    operatorId: string;
    operatorName: string;
    operatorEmail: string;
    action: AssignmentAction;
    assignedAt: string;
    assignedBy: string;
    previousOperatorId: string | null;
    previousOperatorName: string | null;
    note: string | null;
}

export interface CollectionRequestRejectionDetails {
    reason: string;
    rejectedBy: string;
    rejectedAt: string;
}

export interface CollectionRequestRejectionHistoryEntry
    extends CollectionRequestRejectionDetails {
    previousStatus: CollectionRequestStatus;
}

// Statuses in which the operator may still be reassigned
export const REASSIGNABLE_STATUSES: CollectionRequestStatus[] = [
    "APPROVED",
    "SCHEDULED",
];

// Statuses in which a request may still be rejected
export const REJECTION_ELIGIBLE_STATUSES: CollectionRequestStatus[] = [
    "REQUESTED",
    "APPROVED",
    "SCHEDULED",
];

// After these statuses collection has started and reassignment is blocked
export const COLLECTION_STARTED_STATUSES: CollectionRequestStatus[] = [
    "COLLECTED",
    "AWAITING_PAYMENT",
    "PAID",
    "COMPLETED",
];

// Admin details representation
export interface CollectionRequestDetails {
    id: string;
    requestNumber: string;
    // Safe completed-recycling summary, populated by the Customer/Admin
    // details endpoints only.
    recycling: RecyclingVisibilityDetails | null;
    customer: {
        id: string;
        name: string;
        email: string;
        phoneNumber: string;
    };
    pickupAddress: string;
    serviceArea: {
        areaId: string;
        name: string;
        city: string;
    };
    preferredPickupDate: string;
    preferredPickupTime: string;
    scheduledPickupDate: string | null;
    scheduledPickupTime: string | null;
    scheduledAt: string | null;
    // Recorded by the Operator when the waste is collected. The internal
    // collectedBy audit id is intentionally not part of this DTO.
    collectionProofUrl: string | null;
    collectionNotes: string | null;
    collectedAt: string | null;
    description: string | null;
    wasteImages: string[];
    pickupInstructions: string | null;
    items: CollectionRequestItemDetails[];
    estimatedFee: number;
    finalFee: number | null;
    status: CollectionRequestStatus;
    paymentStatus: PaymentStatus;
    assignedOperator: {
        id: string;
        name: string;
        email: string;
        phoneNumber: string;
    } | null;
    approvedBy: string | null;
    approvedAt: string | null;
    currentAssignment: CollectionRequestAssignmentDetails | null;
    assignmentHistory: CollectionRequestAssignmentHistoryEntry[];
    rejection: CollectionRequestRejectionDetails | null;
    rejectionHistory: CollectionRequestRejectionHistoryEntry[];
    timeline: CollectionRequestTimelineEntry[];
    createdAt: string;
    updatedAt: string;
}

export interface CollectionRequestWorkflowResponse {
    success: boolean;
    message: string;
    data: CollectionRequestDetails;
    notificationsCreated?: number;
}

export interface ApproveCollectionRequestInput {
    operatorId: string;
    note?: string;
}

export interface ReassignCollectionRequestInput {
    operatorId: string;
    reason?: string;
}

export interface RejectCollectionRequestInput {
    reason: string;
}

export interface CollectionRequestDeleteResponse {
    success: boolean;
    message: string;
    data: {
        id: string;
        requestNumber: string;
    };
}

export interface CollectionRequestStats {
    total: number;
    requested: number;
    inProgress: number;
    completed: number;
}

export interface CollectionRequestPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface CollectionRequestListResponse {
    success: boolean;
    message: string;
    data: CollectionRequest[];
    pagination: CollectionRequestPagination;
    stats: CollectionRequestStats;
}

export interface CollectionRequestDetailsResponse {
    success: boolean;
    message: string;
    data: CollectionRequestDetails;
}

export type CollectionRequestStatusFilter =
    | "all"
    | CollectionRequestStatus;

export type PaymentStatusFilter = "all" | PaymentStatus;

export type RequestSortField =
    | "createdAt"
    | "requestNumber"
    | "preferredPickupDate"
    | "estimatedFee";

export type RequestSortOrder = "asc" | "desc";

export interface CollectionRequestListParams {
    search?: string;
    status?: CollectionRequestStatusFilter;
    paymentStatus?: PaymentStatusFilter;
    sortBy?: RequestSortField;
    sortOrder?: RequestSortOrder;
    page?: number;
    limit?: number;
}

// Customer request creation (prices/statuses are never sent by the client)
export interface CreateCollectionRequestItemInput {
    categoryId: string;
    estimatedWeight: number;
    description?: string;
    wasteImage?: string;
}

export interface CreateCollectionRequestInput {
    items: CreateCollectionRequestItemInput[];
    serviceAreaId: string;
    pickupAddress: string;
    preferredPickupDate: string;
    preferredPickupTime: PickupTimeSlot;
    pickupInstructions?: string;
    submissionKey?: string;
}

export interface CreateCollectionRequestResponse {
    success: boolean;
    message: string;
    data: CollectionRequestDetails;
    notificationsCreated?: number;
}

// Customer-owned request list row
export interface CustomerCollectionRequestListItem {
    id: string;
    requestNumber: string;
    createdAt: string;
    status: CollectionRequestStatus;
    paymentStatus: PaymentStatus;
    categories: string[];
    estimatedWeight: number;
    actualWeight: number | null;
    estimatedFee: number;
    finalFee: number | null;
    preferredPickupDate: string;
    preferredPickupTime: string;
}

export interface CustomerCollectionRequestListParams {
    search?: string;
    status?: CollectionRequestStatusFilter;
    sortOrder?: RequestSortOrder;
    page?: number;
    limit?: number;
}

export interface CustomerCollectionRequestListResponse {
    success: boolean;
    message: string;
    data: CustomerCollectionRequestListItem[];
    pagination: CollectionRequestPagination;
}

export interface CustomerCollectionRequestDetailsResponse {
    success: boolean;
    message: string;
    data: CollectionRequestDetails;
}

export interface CancelCollectionRequestResponse {
    success: boolean;
    message: string;
    data: CollectionRequestDetails;
    notificationsCreated?: number;
}
