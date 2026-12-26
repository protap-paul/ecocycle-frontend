import type { CollectionRequestStatus } from "./collection-request";

export interface OperatorDashboardMetrics {
    totalAssignedRequests: number;
    newAssignedRequests: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWasteWeight: number;
}

export interface OperatorDashboardStatusPoint {
    status: CollectionRequestStatus;
    count: number;
}

export interface OperatorDashboardCategoryPoint {
    category: string;
    weight: number;
}

export interface OperatorDashboardData {
    metrics: OperatorDashboardMetrics;
    requestStatusDistribution: OperatorDashboardStatusPoint[];
    wasteCategoryDistribution: OperatorDashboardCategoryPoint[];
}

export interface OperatorDashboardResponse {
    success: boolean;
    message: string;
    data: OperatorDashboardData;
}
