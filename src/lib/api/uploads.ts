import { getAuthToken } from "@/lib/api/auth-token";

import type {
    ImageUploadResponse,
    UploadedImage,
} from "@/types/upload";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ApiErrorResponse = {
    success: false;
    message: string;
    errors?: unknown[];
};

export class ImageUploadApiError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "ImageUploadApiError";
    }
}

// Sends the raw image bytes with the authenticated user's JWT. Cloudinary
// credentials never reach the browser.
const uploadImage = async (
    endpoint: string,
    file: File
): Promise<UploadedImage> => {
    const token = await getAuthToken();

    const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": file.type,
        },
        body: file,
        cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
        const errorResult = result as Partial<ApiErrorResponse>;

        throw new ImageUploadApiError(
            errorResult.message || "Image upload failed.",
            response.status
        );
    }

    return (result as ImageUploadResponse).data;
};

export const uploadCategoryImage = (
    file: File
): Promise<UploadedImage> =>
    uploadImage("/api/uploads/category-image", file);

export const uploadWasteImage = (file: File): Promise<UploadedImage> =>
    uploadImage("/api/uploads/waste-image", file);

export const uploadCollectionProof = (
    requestId: string,
    file: File
): Promise<UploadedImage> =>
    uploadImage(
        `/api/uploads/collection-proof/${encodeURIComponent(requestId)}`,
        file
    );

export const uploadProfileImage = (
    file: File
): Promise<UploadedImage> =>
    uploadImage("/api/uploads/profile-image", file);
