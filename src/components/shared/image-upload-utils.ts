export const ALLOWED_IMAGE_MIME_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
] as const;

export const MAX_IMAGE_UPLOAD_BYTES = 4 * 1024 * 1024;

// Fast client-side feedback; the backend repeats every check on the actual
// bytes.
export const validateImageFile = (file: {
    type: string;
    size: number;
}): string | null => {
    if (file.size <= 0) {
        return "Choose a non-empty image file.";
    }

    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
        return "Image must be 4 MB or smaller.";
    }

    if (
        !ALLOWED_IMAGE_MIME_TYPES.includes(
            file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
        )
    ) {
        return "Only JPEG, PNG or WebP images are supported.";
    }

    return null;
};
