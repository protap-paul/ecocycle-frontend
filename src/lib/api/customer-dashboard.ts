import { getAuthToken } from "@/lib/api/auth-token";

import type { CustomerDashboardResponse } from "@/types/customer-dashboard";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ApiErrorResponse = {
    success: false;
    message: string;
};

export class CustomerDashboardApiError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "CustomerDashboardApiError";
    }
}

// The backend derives the customer from the JWT, never from the client.
export const getCustomerDashboard =
    async (): Promise<CustomerDashboardResponse> => {
        const token = await getAuthToken();

        const response = await fetch(
            `${API_URL}/api/requests/dashboard`,
            {
                credentials: "include",
                cache: "no-store",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const result = await response.json();

        if (!response.ok) {
            const errorResult = result as Partial<ApiErrorResponse>;

            throw new CustomerDashboardApiError(
                errorResult.message || "Something went wrong.",
                response.status
            );
        }

        return result as CustomerDashboardResponse;
    };
