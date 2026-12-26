// Service area as returned by the Admin Service Area API
export interface ServiceArea {
    id: string;
    name: string;
    city: string;
    description: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface ServiceAreaStats {
    total: number;
    active: number;
    inactive: number;
    cities: number;
}

export interface ServiceAreaPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface ServiceAreaListResponse {
    success: boolean;
    message: string;
    data: ServiceArea[];
    pagination: ServiceAreaPagination;
    stats: ServiceAreaStats;
}

export interface ServiceAreaResponse {
    success: boolean;
    message: string;
    data: ServiceArea;
}

export interface CreateServiceAreaInput {
    name: string;
    city: string;
    description: string;
}

export interface UpdateServiceAreaInput {
    name?: string;
    city?: string;
    description?: string;
}

// Public active area (customer request forms)
export interface PublicServiceArea {
    id: string;
    name: string;
    city: string;
    description: string;
}

export interface PublicServiceAreasResponse {
    success: boolean;
    message: string;
    data: PublicServiceArea[];
}

export type ServiceAreaStatusFilter = "all" | "active" | "inactive";
export type ServiceAreaSortBy = "createdAt" | "name" | "city";
export type ServiceAreaSortOrder = "asc" | "desc";

export interface ServiceAreaListParams {
    search?: string;
    status?: ServiceAreaStatusFilter;
    sortBy?: ServiceAreaSortBy;
    sortOrder?: ServiceAreaSortOrder;
    page?: number;
    limit?: number;
}
