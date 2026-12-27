import { getAuthToken } from "@/lib/api/auth-token";

import type {
    ApproveCollectionRequestInput,
    CollectionRequestDeleteResponse,
    CollectionRequestDetailsResponse,
    CollectionRequestListParams,
    CollectionRequestListResponse,
    CollectionRequestWorkflowResponse,
    ReassignCollectionRequestInput,
    RejectCollectionRequestInput,
} from "@/types/collection-request";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ADMIN_REQUESTS_URL = `${API_URL}/api/admin/requests`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class CollectionRequestApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "CollectionRequestApiError";
    }
}

// Shared authenticated API request handler
const request = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(`${ADMIN_REQUESTS_URL}${endpoint}`, {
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

        throw new CollectionRequestApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// Get collection requests with search, filters, sorting and pagination
export const getAdminCollectionRequests = async (
    params: CollectionRequestListParams = {}
): Promise<CollectionRequestListResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) searchParams.set("search", params.search);
    if (params.status) searchParams.set("status", params.status);
    if (params.paymentStatus)
        searchParams.set("paymentStatus", params.paymentStatus);
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();

    return request<CollectionRequestListResponse>(
        query ? `?${query}` : ""
    );
};

// Get a single collection request by ID
export const getAdminCollectionRequestById = async (
    id: string
): Promise<CollectionRequestDetailsResponse> => {
    return request<CollectionRequestDetailsResponse>(`/${id}`);
};

// Approve a REQUESTED request and assign an active operator
export const approveAdminCollectionRequest = async (
    id: string,
    payload: ApproveCollectionRequestInput
): Promise<CollectionRequestWorkflowResponse> => {
    return request<CollectionRequestWorkflowResponse>(`/${id}/approve`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Reassign the operator before collection starts
export const reassignAdminCollectionRequest = async (
    id: string,
    payload: ReassignCollectionRequestInput
): Promise<CollectionRequestWorkflowResponse> => {
    return request<CollectionRequestWorkflowResponse>(`/${id}/reassign`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Reject a request before collection starts (reason is required)
export const rejectAdminCollectionRequest = async (
    id: string,
    payload: RejectCollectionRequestInput
): Promise<CollectionRequestWorkflowResponse> => {
    return request<CollectionRequestWorkflowResponse>(`/${id}/reject`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Cancel a request before collection starts (optional reason)
export const cancelAdminCollectionRequest = async (
    id: string,
    payload: { reason?: string } = {}
): Promise<CollectionRequestWorkflowResponse> => {
    return request<CollectionRequestWorkflowResponse>(`/${id}/cancel`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Delete a request; the backend refuses when related records exist
export const deleteAdminCollectionRequest = async (
    id: string
): Promise<CollectionRequestDeleteResponse> => {
    return request<CollectionRequestDeleteResponse>(`/${id}`, {
        method: "DELETE",
    });
};
