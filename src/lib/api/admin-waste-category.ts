import type {
    AdminCategoriesResponse,
    AdminCategoryResponse,
    AdminWasteCategory,
    CreateWasteCategoryInput,
    UpdateWasteCategoryInput,
} from "@/types/waste-category";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ADMIN_CATEGORIES_URL = `${API_URL}/api/admin/categories`;

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

class CategoryApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly errors?: unknown[]
    ) {
        super(message);
        this.name = "CategoryApiError";
    }
}

// Get the current user's JWT from Better Auth
const getAuthToken = async (): Promise<string> => {
    const response = await fetch(
        `${API_URL}/api/auth/token`,
        {
            credentials: "include",
            cache: "no-store",
        }
    );

    const result: { token?: string } = await response.json();

    if (!response.ok || !result.token) {
        throw new CategoryApiError(
            "Authentication required. Please sign in again.",
            response.status
        );
    }

    return result.token;
};

// Shared authenticated API request handler
const adminCategoryRequest = async <T>(
    endpoint = "",
    options: RequestInit = {}
): Promise<T> => {
    const token = await getAuthToken();

    const response = await fetch(
        `${ADMIN_CATEGORIES_URL}${endpoint}`,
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

        throw new CategoryApiError(
            errorResult.message || "Something went wrong.",
            response.status,
            errorResult.errors
        );
    }

    return result as T;
};

// Get all categories (Active + Inactive)
export const getAdminCategories = async (): Promise<
    AdminCategoriesResponse
> => {
    return adminCategoryRequest<AdminCategoriesResponse>();
};

// Get a single category by ID (details view)
export const getAdminCategoryById = async (
    id: string
): Promise<AdminCategoryResponse> => {
    return adminCategoryRequest<AdminCategoryResponse>(`/${id}`);
};

// Permanently delete an unused category
export const deleteAdminCategory = async (
    id: string
): Promise<AdminCategoryResponse> => {
    return adminCategoryRequest(`/${id}`, {
        method: "DELETE",
    });
};

// Create a new category
export const createAdminCategory = async (
    payload: CreateWasteCategoryInput
): Promise<{
    success: boolean;
    message: string;
    data: AdminWasteCategory;
}> => {
    return adminCategoryRequest("", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Update an existing category
export const updateAdminCategory = async (
    id: string,
    payload: UpdateWasteCategoryInput
): Promise<{
    success: boolean;
    message: string;
    data: AdminWasteCategory;
}> => {
    return adminCategoryRequest(`/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
};

// Activate or deactivate a category
export const updateAdminCategoryStatus = async (
    id: string,
    isActive: boolean
): Promise<{
    success: boolean;
    message: string;
    data: AdminWasteCategory;
}> => {
    return adminCategoryRequest(`/${id}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive }),
    });
};