// Operator account as returned by the Admin Operator API
export interface Operator {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
    isActive: boolean;
    mustChangePassword: boolean;
    createdAt: string;
    updatedAt: string;
}

// Detailed operator representation
export interface OperatorDetails extends Operator {
    role: "operator";
    emailVerified: boolean;
    image: string | null;
}

// Lightweight active operator used by assignment selectors
export interface ActiveOperator {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
}

export interface ActiveOperatorListResponse {
    success: boolean;
    message: string;
    data: ActiveOperator[];
}

export interface OperatorStats {
    total: number;
    active: number;
    inactive: number;
}

export interface OperatorPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface OperatorListResponse {
    success: boolean;
    message: string;
    data: Operator[];
    pagination: OperatorPagination;
    stats: OperatorStats;
}

export interface OperatorResponse {
    success: boolean;
    message: string;
    data: OperatorDetails;
}

// Create operator payload (temporary password is never returned by the API)
export interface CreateOperatorInput {
    name: string;
    email: string;
    phoneNumber: string;
    temporaryPassword: string;
}

// Update operator payload
export interface UpdateOperatorInput {
    name?: string;
    phoneNumber?: string;
}

export type OperatorStatusFilter = "all" | "active" | "inactive";
export type OperatorSortBy = "createdAt" | "name" | "email";
export type SortOrder = "asc" | "desc";

export interface OperatorListParams {
    search?: string;
    status?: OperatorStatusFilter;
    sortBy?: OperatorSortBy;
    sortOrder?: SortOrder;
    page?: number;
    limit?: number;
}
