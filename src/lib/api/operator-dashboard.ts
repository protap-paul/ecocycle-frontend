import { getAuthToken } from "@/lib/api/auth-token";

import type { OperatorDashboardResponse } from "@/types/operator-dashboard";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ApiErrorResponse = {
    success: false;
    message: string;
};

export class OperatorDashboardApiError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "OperatorDashboardApiError";
    }
}

// The backend derives the Operator from the JWT; no operatorId is sent.
export const getOperatorDashboard = async (
    signal?: AbortSignal
): Promise<OperatorDashboardResponse> => {
    const token = await getAuthToken();

    const response = await fetch(`${API_URL}/api/operator/dashboard`, {
        credentials: "include",
        cache: "no-store",
        signal: signal ?? null,
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });

    const result = await response.json();

    if (!response.ok) {
        const errorResult = result as Partial<ApiErrorResponse>;

        throw new OperatorDashboardApiError(
            errorResult.message || "Something went wrong.",
            response.status
        );
    }

    return result as OperatorDashboardResponse;
};
