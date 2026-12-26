import { getAuthToken } from "@/lib/api/auth-token";

import type { AdminSearchResponse } from "@/types/admin-search";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ADMIN_SEARCH_URL = `${API_URL}/api/admin/search`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class AdminSearchApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "AdminSearchApiError";
    }
}

// Search every Admin resource type through one bounded backend query
export const searchAdminResources = async (
    query: string,
    signal?: AbortSignal
): Promise<AdminSearchResponse> => {
    const token = await getAuthToken();

    const searchParams = new URLSearchParams({
        q: query,
        limit: "5",
    });

    const response = await fetch(
        `${ADMIN_SEARCH_URL}?${searchParams.toString()}`,
        {
            method: "GET",
            credentials: "include",
            cache: "no-store",
            signal: signal ?? null,
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const result = await response.json();

    if (!response.ok) {
        const errorResult = result as Partial<ApiErrorResponse>;

        throw new AdminSearchApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as AdminSearchResponse;
};
