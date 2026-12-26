import { getAuthToken } from "@/lib/api/auth-token";

import type {
    CustomerPaymentListResponse,
    CustomerRequestPaymentsResponse,
    PaymentInitiationResponse,
} from "@/types/payment";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const PAYMENTS_URL = `${API_URL}/api/payments`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class CustomerPaymentApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "CustomerPaymentApiError";
    }
}

// Shared authenticated payment request handler. The backend always derives
// the customer from the JWT, never from query or body values.
const customerPaymentRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(`${PAYMENTS_URL}${endpoint}`, {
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

        throw new CustomerPaymentApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// The amount is never sent: the backend uses the request's final fee.
export const initiateCustomerPayment = async (
    requestId: string
): Promise<PaymentInitiationResponse> =>
    customerPaymentRequest<PaymentInitiationResponse>(
        `/requests/${encodeURIComponent(requestId)}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: "{}",
        }
    );

export const getCustomerPayments = async (
    params: { page?: number; limit?: number } = {},
    signal?: AbortSignal
): Promise<CustomerPaymentListResponse> => {
    const searchParams = new URLSearchParams();

    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();

    return customerPaymentRequest<CustomerPaymentListResponse>(
        query ? `?${query}` : "",
        { signal: signal ?? null }
    );
};

export const getCustomerRequestPayments = async (
    requestId: string,
    signal?: AbortSignal
): Promise<CustomerRequestPaymentsResponse> =>
    customerPaymentRequest<CustomerRequestPaymentsResponse>(
        `/requests/${encodeURIComponent(requestId)}`,
        { signal: signal ?? null }
    );
