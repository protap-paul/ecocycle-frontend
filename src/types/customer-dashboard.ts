import type {
    CollectionRequestStatus,
    PaymentStatus,
} from "./collection-request";

export interface CustomerDashboardStats {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollected: number;
    totalAmountPaid: number;
}

export interface CustomerRecentRequestItem {
    name: string;
    estimatedWeight: number;
    actualWeight: number | null;
}

export interface CustomerRecentRequest {
    id: string;
    requestNumber: string;
    createdAt: string;
    status: CollectionRequestStatus;
    paymentStatus: PaymentStatus;
    estimatedFee: number;
    finalFee: number | null;
    items: CustomerRecentRequestItem[];
    pickupAddress: string;
    serviceAreaName: string;
    serviceAreaCity: string;
    preferredPickupDate: string;
    preferredPickupTime: string;
    pickupInstructions: string | null;
    assignedOperatorName: string | null;
    rejectionReason: string | null;
}

export interface CustomerRequestStatusPoint {
    status: CollectionRequestStatus;
    count: number;
}

export interface CustomerDashboardData {
    stats: CustomerDashboardStats;
    recentRequests: CustomerRecentRequest[];
    statusOverview: CustomerRequestStatusPoint[];
}

export interface CustomerDashboardResponse {
    success: boolean;
    message: string;
    data: CustomerDashboardData;
}
