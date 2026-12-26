export { cn } from "cn";

// Only absolute HTTP(S) URLs are safe to render as external links. Anything
// else (javascript:, data:, malformed values) is treated as unavailable.
export const getSafeExternalUrl = (
    value: string | null | undefined
): string | null => {
    if (!value) {
        return null;
    }

    try {
        const url = new URL(value.trim());

        return url.protocol === "http:" || url.protocol === "https:"
            ? url.toString()
            : null;
    } catch {
        return null;
    }
};
