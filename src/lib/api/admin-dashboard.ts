import { getAuthToken } from "@/lib/api/auth-token";

import type {
    AdminDashboardChartsResponse,
    AdminDashboardSummaryResponse,
} from "@/types/admin-dashboard";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ADMIN_DASHBOARD_URL = `${API_URL}/api/admin/dashboard`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class DashboardApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "DashboardApiError";
    }
}

// Shared authenticated API request handler
const dashboardRequest = async <T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(`${ADMIN_DASHBOARD_URL}${endpoint}`, {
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

        throw new DashboardApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// Nine summary card values
export const getAdminDashboardSummary =
    async (): Promise<AdminDashboardSummaryResponse> => {
        return dashboardRequest<AdminDashboardSummaryResponse>(
            "/summary"
        );
    };

// Five chart datasets for the last N months (default 12)
export const getAdminDashboardCharts = async (
    months = 12
): Promise<AdminDashboardChartsResponse> => {
    return dashboardRequest<AdminDashboardChartsResponse>(
        `/charts?months=${months}`
    );
};
