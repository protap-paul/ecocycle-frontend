import { getAuthToken } from "@/lib/api/auth-token";

import type {
    CreateServiceAreaInput,
    ServiceAreaListParams,
    ServiceAreaListResponse,
    ServiceAreaResponse,
    UpdateServiceAreaInput,
} from "@/types/service-area";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ADMIN_AREAS_URL = `${API_URL}/api/admin/areas`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class ServiceAreaApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "ServiceAreaApiError";
    }
}

// Shared authenticated API request handler
const areaRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(`${ADMIN_AREAS_URL}${endpoint}`, {
        ...options,
        credentials: "include",
        cache: "no-store",
        headers: {
            Authorization: `Bearer ${token}`,
            ...options.headers,
        },
    });

    const result = await response.json();

    if (!response.ok) {
        const errorResult = result as Partial<ApiErrorResponse>;

        throw new ServiceAreaApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// Get service areas with search, filters, sorting and pagination
export const getAdminServiceAreas = async (
    params: ServiceAreaListParams = {}
): Promise<ServiceAreaListResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) searchParams.set("search", params.search);
    if (params.status) searchParams.set("status", params.status);
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();

    return areaRequest<ServiceAreaListResponse>(
        query ? `?${query}` : ""
    );
};

// Get a single service area by ID
export const getAdminServiceAreaById = async (
    id: string
): Promise<ServiceAreaResponse> => {
    return areaRequest<ServiceAreaResponse>(`/${id}`);
};

// Create a new service area
export const createAdminServiceArea = async (
    payload: CreateServiceAreaInput
): Promise<ServiceAreaResponse> => {
    return areaRequest("/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Update service area information
export const updateAdminServiceArea = async (
    id: string,
    payload: UpdateServiceAreaInput
): Promise<ServiceAreaResponse> => {
    return areaRequest(`/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Activate or deactivate a service area
export const updateAdminServiceAreaStatus = async (
    id: string,
    isActive: boolean
): Promise<ServiceAreaResponse> => {
    return areaRequest(`/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive }),
    });
};

// Permanently delete an unused service area
export const deleteAdminServiceArea = async (
    id: string
): Promise<ServiceAreaResponse> => {
    return areaRequest(`/${id}`, {
        method: "DELETE",
    });
};
