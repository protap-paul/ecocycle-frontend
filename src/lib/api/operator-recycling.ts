import { getAuthToken } from "@/lib/api/auth-token";

import {
    buildRecyclingQueuePath,
    getRecyclingDetailsPath,
    getRecyclingProcessPath,
} from "@/components/dashboard/operator/recycling/recycling-utils";

import type {
    OperatorRecyclingDetailsResponse,
    RecyclingQueueResponse,
    RecyclingQueueStage,
    RecyclingRecordResponse,
    RecyclingSaveInput,
} from "@/types/recycling";

import type {
    ActiveRecyclingCenter,
    ActiveRecyclingCentersResponse,
} from "@/types/recycling-center";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const OPERATOR_RECYCLING_URL = `${API_URL}/api/operator/recycling`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class OperatorRecyclingApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "OperatorRecyclingApiError";
    }
}

// Shared authenticated handler. The backend derives the Operator from the
// JWT, never from query or body values.
const operatorRecyclingRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(
        `${OPERATOR_RECYCLING_URL}${endpoint}`,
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

        throw new OperatorRecyclingApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

export const getOperatorRecyclingQueue = async (
    params: { stage: RecyclingQueueStage; page: number; limit: number },
    signal?: AbortSignal
): Promise<RecyclingQueueResponse> =>
    operatorRecyclingRequest<RecyclingQueueResponse>(
        buildRecyclingQueuePath(params),
        { signal: signal ?? null }
    );

export const getOperatorRecyclingDetails = async (
    requestId: string,
    signal?: AbortSignal
): Promise<OperatorRecyclingDetailsResponse> =>
    operatorRecyclingRequest<OperatorRecyclingDetailsResponse>(
        getRecyclingDetailsPath(requestId),
        { signal: signal ?? null }
    );

// Active centers only; the Operator may attach one to a recycling record.
export const getActiveRecyclingCenters = async (
    signal?: AbortSignal
): Promise<ActiveRecyclingCenter[]> => {
    const response =
        await operatorRecyclingRequest<ActiveRecyclingCentersResponse>(
            "/centers",
            { signal: signal ?? null }
        );

    return response.data;
};

export type { ActiveRecyclingCenter };

export const saveOperatorRecyclingRecord = async (
    requestId: string,
    payload: RecyclingSaveInput
): Promise<RecyclingRecordResponse> =>
    operatorRecyclingRequest<RecyclingRecordResponse>(
        getRecyclingDetailsPath(requestId),
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        }
    );

export const processOperatorRecycling = async (
    requestId: string
): Promise<RecyclingRecordResponse> =>
    operatorRecyclingRequest<RecyclingRecordResponse>(
        getRecyclingProcessPath(requestId),
        { method: "PATCH" }
    );
