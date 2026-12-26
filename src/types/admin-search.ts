import type { CollectionRequestStatus } from "./collection-request";

export interface AdminSearchCategoryResult {
    id: string;
    name: string;
    description: string;
    isActive: boolean;
    pricePerKg: number;
}

export interface AdminSearchOperatorResult {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
    isActive: boolean;
}

export interface AdminSearchAreaResult {
    id: string;
    name: string;
    city: string;
    isActive: boolean;
}

export interface AdminSearchRequestResult {
    id: string;
    requestNumber: string;
    customerName: string;
    status: CollectionRequestStatus;
    paymentStatus: string;
    serviceAreaName: string;
    serviceAreaCity: string;
    createdAt: string;
}

export interface AdminSearchResults {
    query: string;
    limitPerType: number;
    categories: AdminSearchCategoryResult[];
    operators: AdminSearchOperatorResult[];
    areas: AdminSearchAreaResult[];
    requests: AdminSearchRequestResult[];
}

export interface AdminSearchResponse {
    success: boolean;
    message: string;
    data: AdminSearchResults;
}
