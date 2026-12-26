// Recycling center as returned by the Admin Recycling Center API
export interface RecyclingCenter {
    id: string;
    name: string;
    address: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// Active-only center used by the Operator recycling form.
export interface ActiveRecyclingCenter {
    id: string;
    name: string;
    address: string;
}

export interface RecyclingCenterStats {
    total: number;
    active: number;
    inactive: number;
}

export interface RecyclingCenterPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface RecyclingCenterListResponse {
    success: boolean;
    message: string;
    data: RecyclingCenter[];
    pagination: RecyclingCenterPagination;
    stats: RecyclingCenterStats;
}

export interface RecyclingCenterResponse {
    success: boolean;
    message: string;
    data: RecyclingCenter;
}

export interface ActiveRecyclingCentersResponse {
    success: boolean;
    message: string;
    data: ActiveRecyclingCenter[];
}

export interface CreateRecyclingCenterInput {
    name: string;
    address: string;
}

export interface UpdateRecyclingCenterInput {
    name?: string;
    address?: string;
}

export type RecyclingCenterStatusFilter = "all" | "active" | "inactive";
export type RecyclingCenterSortBy = "createdAt" | "name";
export type RecyclingCenterSortOrder = "asc" | "desc";

export interface RecyclingCenterListParams {
    search?: string;
    status?: RecyclingCenterStatusFilter;
    sortBy?: RecyclingCenterSortBy;
    sortOrder?: RecyclingCenterSortOrder;
    page?: number;
    limit?: number;
}
