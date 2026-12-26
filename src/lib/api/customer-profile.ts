import { getAuthToken } from "@/lib/api/auth-token";

import type {
    CustomerProfileResponse,
    UpdateCustomerProfileInput,
} from "@/types/customer-profile";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const PROFILE_URL = `${API_URL}/api/me/profile`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class CustomerProfileApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "CustomerProfileApiError";
    }
}

const profileRequest = async <T>(
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(PROFILE_URL, {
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

        throw new CustomerProfileApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

export const getCustomerProfile = async (
    signal?: AbortSignal
): Promise<CustomerProfileResponse> =>
    profileRequest<CustomerProfileResponse>({
        signal: signal ?? null,
    });

export const updateCustomerProfile = async (
    payload: UpdateCustomerProfileInput
): Promise<CustomerProfileResponse> =>
    profileRequest<CustomerProfileResponse>({
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
