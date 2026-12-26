import { getAuthToken } from "@/lib/api/auth-token";

import type {
    CreateRecyclingCenterInput,
    RecyclingCenterListParams,
    RecyclingCenterListResponse,
    RecyclingCenterResponse,
    UpdateRecyclingCenterInput,
} from "@/types/recycling-center";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ADMIN_RECYCLING_CENTERS_URL = `${API_URL}/api/admin/recycling-centers`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class RecyclingCenterApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "RecyclingCenterApiError";
    }
}

const centerRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(
        `${ADMIN_RECYCLING_CENTERS_URL}${endpoint}`,
        {
            ...options,
            credentials: "include",
            cache: "no-store",
            headers: {
                Authorization: `Bearer ${token}`,
                ...options.headers,
            },
        }
    );

    const result = await response.json();

    if (!response.ok) {
        const errorResult = result as Partial<ApiErrorResponse>;

        throw new RecyclingCenterApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// Get centers with search, filters, sorting and pagination
export const getAdminRecyclingCenters = async (
    params: RecyclingCenterListParams = {}
): Promise<RecyclingCenterListResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) searchParams.set("search", params.search);
    if (params.status) searchParams.set("status", params.status);
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();

    return centerRequest<RecyclingCenterListResponse>(
        query ? `?${query}` : ""
    );
};

export const getAdminRecyclingCenterById = async (
    id: string
): Promise<RecyclingCenterResponse> => {
    return centerRequest<RecyclingCenterResponse>(`/${id}`);
};

export const createAdminRecyclingCenter = async (
    payload: CreateRecyclingCenterInput
): Promise<RecyclingCenterResponse> => {
    return centerRequest("/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

export const updateAdminRecyclingCenter = async (
    id: string,
    payload: UpdateRecyclingCenterInput
): Promise<RecyclingCenterResponse> => {
    return centerRequest(`/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

export const updateAdminRecyclingCenterStatus = async (
    id: string,
    isActive: boolean
): Promise<RecyclingCenterResponse> => {
    return centerRequest(`/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive }),
    });
};
