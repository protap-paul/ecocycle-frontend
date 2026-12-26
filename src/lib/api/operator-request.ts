import { getAuthToken } from "@/lib/api/auth-token";

import type {
    OperatorAssignedRequestCollectInput,
    OperatorAssignedRequestDetailsResponse,
    OperatorAssignedRequestListParams,
    OperatorAssignedRequestListResponse,
    OperatorAssignedRequestScheduleInput,
} from "@/types/operator-request";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const OPERATOR_REQUESTS_URL = `${API_URL}/api/operator/requests`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class OperatorRequestApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "OperatorRequestApiError";
    }
}

// Shared authenticated request handler. The backend always derives the
// Operator from the JWT, never from query/body values.
const operatorRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(`${OPERATOR_REQUESTS_URL}${endpoint}`, {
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

        throw new OperatorRequestApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// Get requests assigned to the authenticated Operator
export const getOperatorAssignedRequests = async (
    params: OperatorAssignedRequestListParams = {},
    signal?: AbortSignal
): Promise<OperatorAssignedRequestListResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) searchParams.set("search", params.search);
    if (params.status) searchParams.set("status", params.status);
    if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();

    return operatorRequest<OperatorAssignedRequestListResponse>(
        query ? `?${query}` : "",
        { signal: signal ?? null }
    );
};

// Get one assigned request; another Operator's request returns 404
export const getOperatorAssignedRequestById = async (
    id: string,
    signal?: AbortSignal
): Promise<OperatorAssignedRequestDetailsResponse> => {
    return operatorRequest<OperatorAssignedRequestDetailsResponse>(
        `/${encodeURIComponent(id)}`,
        { signal: signal ?? null }
    );
};

// Schedule an APPROVED assigned request (APPROVED -> SCHEDULED)
export const scheduleOperatorAssignedRequest = async (
    id: string,
    payload: OperatorAssignedRequestScheduleInput
): Promise<OperatorAssignedRequestDetailsResponse> => {
    return operatorRequest<OperatorAssignedRequestDetailsResponse>(
        `/${encodeURIComponent(id)}/schedule`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        }
    );
};

// Collect a SCHEDULED assigned request (SCHEDULED -> AWAITING_PAYMENT).
// The backend records the actual weights, calculates the final fee and
// returns the updated Operator details DTO.
export const collectOperatorAssignedRequest = async (
    id: string,
    payload: OperatorAssignedRequestCollectInput
): Promise<OperatorAssignedRequestDetailsResponse> => {
    return operatorRequest<OperatorAssignedRequestDetailsResponse>(
        `/${encodeURIComponent(id)}/collect`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        }
    );
};
