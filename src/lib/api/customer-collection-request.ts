import { getAuthToken } from "@/lib/api/auth-token";

import type {
    CancelCollectionRequestResponse,
    CreateCollectionRequestInput,
    CreateCollectionRequestResponse,
    CustomerCollectionRequestDetailsResponse,
    CustomerCollectionRequestListParams,
    CustomerCollectionRequestListResponse,
} from "@/types/collection-request";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const CUSTOMER_REQUESTS_URL = `${API_URL}/api/requests`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class CustomerRequestApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "CustomerRequestApiError";
    }
}

// Shared authenticated request handler. The backend always derives the
// customer from the JWT, never from query/body values.
const customerRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(
        `${CUSTOMER_REQUESTS_URL}${endpoint}`,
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

        throw new CustomerRequestApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// Submit a pickup request; the backend owns customer identity and prices
export const createCustomerCollectionRequest = async (
    payload: CreateCollectionRequestInput
): Promise<CreateCollectionRequestResponse> => {
    return customerRequest<CreateCollectionRequestResponse>("", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

export const getCustomerCollectionRequests = async (
    params: CustomerCollectionRequestListParams = {},
    signal?: AbortSignal
): Promise<CustomerCollectionRequestListResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) searchParams.set("search", params.search);
    if (params.status) searchParams.set("status", params.status);
    if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();

    return customerRequest<CustomerCollectionRequestListResponse>(
        query ? `?${query}` : "",
        { signal: signal ?? null }
    );
};

export const getCustomerCollectionRequestById = async (
    id: string
): Promise<CustomerCollectionRequestDetailsResponse> => {
    return customerRequest<CustomerCollectionRequestDetailsResponse>(
        `/${encodeURIComponent(id)}`
    );
};

export const cancelCustomerCollectionRequest = async (
    id: string
): Promise<CancelCollectionRequestResponse> => {
    return customerRequest<CancelCollectionRequestResponse>(
        `/${encodeURIComponent(id)}/cancel`,
        { method: "PATCH" }
    );
};
