import { getAuthToken } from "@/lib/api/auth-token";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Record that the authenticated user changed their temporary password
export const markPasswordChanged = async (): Promise<void> => {
    const token = await getAuthToken();

    const response = await fetch(
        `${API_URL}/api/me/password-changed`,
        {
            method: "POST",
            credentials: "include",
            cache: "no-store",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    if (!response.ok) {
        const result: { message?: string } = await response
            .json()
            .catch(() => ({}));

        throw new Error(
            result.message ||
                "Unable to record the password change. Please try again."
        );
    }
};
