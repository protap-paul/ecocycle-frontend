import type { CollectionRequestStatus } from "./collection-request";

// Admin summary cards
export interface AdminDashboardSummary {
    totalCustomers: number;
    totalOperators: number;
    totalCollectionRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollected: number;
    totalRecycledWaste: number;
    totalNonRecycledWaste: number;
    totalRevenue: number;
}

export interface MonthlyCollectionRequestsPoint {
    month: string;
    requests: number;
}

export interface MonthlyRevenuePoint {
    month: string;
    revenue: number;
}

export interface WasteCategoryDistributionPoint {
    category: string;
    weight: number;
}

// Collected comes from collection requests; recycled and non-recycled come
// from PROCESSED recycling records.
export interface RecyclingComparisonPoint {
    month: string;
    collected: number;
    recycled: number;
    nonRecycled: number;
}

export interface AreaWiseCollectionPoint {
    areaId: string | null;
    areaName: string;
    city: string;
    requests: number;
    weight: number;
}

export interface RecyclingCenterPerformancePoint {
    centerId: string | null;
    centerName: string;
    isActive: boolean | null;
    totalRequests: number;
    totalWeight: number;
    recyclableWeight: number;
    nonRecyclableWeight: number;
}

export interface RequestStatusDistributionPoint {
    status: CollectionRequestStatus;
    count: number;
}

export interface AdminDashboardRange {
    months: number;
    from: string;
    to: string;
    timezone: string;
}

// Admin charts and analytics datasets
export interface AdminDashboardCharts {
    range: AdminDashboardRange;
    monthlyCollectionRequests: MonthlyCollectionRequestsPoint[];
    monthlyRevenue: MonthlyRevenuePoint[];
    wasteCategoryDistribution: WasteCategoryDistributionPoint[];
    recyclingComparison: RecyclingComparisonPoint[];
    areaWiseCollection: AreaWiseCollectionPoint[];
    recyclingCenterPerformance: RecyclingCenterPerformancePoint[];
    requestStatusDistribution: RequestStatusDistributionPoint[];
}

export interface AdminDashboardSummaryResponse {
    success: boolean;
    message: string;
    data: AdminDashboardSummary;
}

export interface AdminDashboardChartsResponse {
    success: boolean;
    message: string;
    data: AdminDashboardCharts;
}
