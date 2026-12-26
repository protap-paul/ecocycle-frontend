import { getAuthToken } from "@/lib/api/auth-token";

import type {
    ActiveOperatorListResponse,
    CreateOperatorInput,
    OperatorListParams,
    OperatorListResponse,
    OperatorResponse,
    UpdateOperatorInput,
} from "@/types/operator";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ADMIN_OPERATORS_URL = `${API_URL}/api/admin/operators`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class OperatorApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "OperatorApiError";
    }
}

// Shared authenticated API request handler
const operatorRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(`${ADMIN_OPERATORS_URL}${endpoint}`, {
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

        throw new OperatorApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// Get operators with search, filters, sorting and pagination
export const getAdminOperators = async (
    params: OperatorListParams = {}
): Promise<OperatorListResponse> => {
    const searchParams = new URLSearchParams();

    if (params.search) searchParams.set("search", params.search);
    if (params.status) searchParams.set("status", params.status);
    if (params.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params.sortOrder) searchParams.set("sortOrder", params.sortOrder);
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();

    return operatorRequest<OperatorListResponse>(
        query ? `?${query}` : ""
    );
};

// Get every active operator for assignment selectors
export const getActiveOperators = async (): Promise<ActiveOperatorListResponse> => {
    return operatorRequest<ActiveOperatorListResponse>("/active");
};

// Get a single operator by ID
export const getAdminOperatorById = async (
    id: string
): Promise<OperatorResponse> => {
    return operatorRequest<OperatorResponse>(`/${id}`);
};

// Create a new Operator account
export const createAdminOperator = async (
    payload: CreateOperatorInput
): Promise<OperatorResponse> => {
    return operatorRequest("/", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Update operator name / phone number
export const updateAdminOperator = async (
    id: string,
    payload: UpdateOperatorInput
): Promise<OperatorResponse> => {
    return operatorRequest(`/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Activate or deactivate an Operator
export const updateAdminOperatorStatus = async (
    id: string,
    isActive: boolean
): Promise<OperatorResponse> => {
    return operatorRequest(`/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive }),
    });
};

// Permanently delete an unused Operator
export const deleteAdminOperator = async (
    id: string
): Promise<OperatorResponse> => {
    return operatorRequest(`/${id}`, {
        method: "DELETE",
    });
};
