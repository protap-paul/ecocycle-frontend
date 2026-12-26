import type {
    CollectionRequestStatus,
    PaymentStatus,
} from "./collection-request";

export const PAYMENT_ATTEMPT_STATUSES = [
    "PENDING",
    "VERIFIED",
    "SUCCESS",
    "FAILED",
    "CANCELLED",
    "EXPIRED",
    "SUPERSEDED",
] as const;

export type PaymentAttemptStatus =
    (typeof PAYMENT_ATTEMPT_STATUSES)[number];

export interface CustomerPaymentSummary {
    id: string;
    transactionId: string;
    requestId: string;
    requestNumber: string | null;
    requestStatus: CollectionRequestStatus | null;
    requestPaymentStatus: PaymentStatus | null;
    amount: number;
    currency: "BDT";
    gateway: "SSLCOMMERZ";
    status: PaymentAttemptStatus;
    createdAt: string;
    verifiedAt: string | null;
    paidAt: string | null;
    expiresAt: string;
}

export interface PaymentPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface CustomerPaymentListResponse {
    success: boolean;
    message: string;
    data: CustomerPaymentSummary[];
    pagination: PaymentPagination;
}

export interface CustomerRequestPayments {
    request: {
        id: string;
        requestNumber: string;
        status: CollectionRequestStatus;
        paymentStatus: PaymentStatus;
        finalFee: number | null;
    };
    payments: CustomerPaymentSummary[];
}

export interface CustomerRequestPaymentsResponse {
    success: boolean;
    message: string;
    data: CustomerRequestPayments;
}

export interface InitiatedPayment {
    paymentId: string;
    transactionId: string;
    gatewayUrl: string;
    amount: number;
    currency: "BDT";
    expiresAt: string;
}

export interface PaymentInitiationResponse {
    success: boolean;
    message: string;
    data: InitiatedPayment;
}
