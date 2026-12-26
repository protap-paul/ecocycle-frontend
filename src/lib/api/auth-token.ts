const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export class AuthTokenError extends Error {
    constructor(
        message: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "AuthTokenError";
    }
}

// Get the current user's JWT from Better Auth
export const getAuthToken = async (): Promise<string> => {
    const response = await fetch(`${API_URL}/api/auth/token`, {
        credentials: "include",
        cache: "no-store",
    });

    const result: { token?: string } = await response.json();

    if (!response.ok || !result.token) {
        throw new AuthTokenError(
            "Authentication required. Please sign in again.",
            response.status
        );
    }

    return result.token;
};
