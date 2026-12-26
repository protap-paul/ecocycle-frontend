import type { PublicServiceAreasResponse } from "@/types/service-area";
import type { CategoriesResponse } from "@/types/waste-category";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ApiErrorResponse = {
    success: false;
    message: string;
};

export class CatalogApiError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "CatalogApiError";
    }
}

const catalogRequest = async <T>(
    path: string,
    signal?: AbortSignal
): Promise<T> => {
    const response = await fetch(`${API_URL}${path}`, {
        cache: "no-store",
        signal: signal ?? null,
    });

    const result = await response.json();

    if (!response.ok) {
        const errorResult = result as Partial<ApiErrorResponse>;

        throw new CatalogApiError(
            errorResult.message || "Something went wrong.",
            response.status
        );
    }

    return result as T;
};

// Public active-only catalog used by the pickup form
export const getActiveWasteCategories = (
    signal?: AbortSignal
): Promise<CategoriesResponse> =>
    catalogRequest<CategoriesResponse>("/api/categories", signal);

export const getActiveServiceAreas = (
    signal?: AbortSignal
): Promise<PublicServiceAreasResponse> =>
    catalogRequest<PublicServiceAreasResponse>("/api/areas", signal);
