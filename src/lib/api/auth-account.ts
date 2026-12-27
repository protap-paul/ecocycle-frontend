import { getAuthToken } from "@/lib/api/auth-token";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface PasswordChangeInput {
    currentPassword: string;
    newPassword: string;
}

// Verifies the current password with Better Auth and clears the temporary
// password flag in one server-side operation.
export const changeAccountPassword = async (
    input: PasswordChangeInput
): Promise<void> => {
    const token = await getAuthToken();

    const response = await fetch(
        `${API_URL}/api/me/password-changed`,
        {
            method: "POST",
            credentials: "include",
            cache: "no-store",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(input),
        }
    );

    if (!response.ok) {
        const result: { message?: string } = await response
            .json()
            .catch(() => ({}));

        throw new Error(
            result.message ||
                "Unable to change your password. Please try again."
        );
    }
};
