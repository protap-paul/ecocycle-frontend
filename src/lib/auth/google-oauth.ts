export const GOOGLE_AUTH_CALLBACK_PATH = "/auth/callback";

export type GoogleOAuthCallbackURLs = {
    callbackURL: string;
    errorCallbackURL: string;
    newUserCallbackURL: string;
};

/**
 * Build absolute, same-origin callback URLs for the Better Auth OAuth state.
 * Better Auth validates these against `trustedOrigins` on the backend, so
 * an absolute frontend origin is required (a relative path would resolve
 * against the backend origin and never reach Next.js).
 */
export function getGoogleOAuthCallbackURLs(
    origin: string,
    callbackPath: string = GOOGLE_AUTH_CALLBACK_PATH
): GoogleOAuthCallbackURLs {
    const safeOrigin = new URL(origin).origin;
    const callbackURL = new URL(callbackPath, safeOrigin).toString();

    return {
        callbackURL,
        errorCallbackURL: callbackURL,
        newUserCallbackURL: callbackURL,
    };
}

/**
 * Maps provider / Better Auth error codes into user-facing, non-sensitive
 * messages. Raw `error_description` values from external providers are never
 * shown directly to the user.
 */
export function getGoogleOAuthErrorMessage(
    error: string | null | undefined,
    context: "initiation" | "callback" = "callback"
): string {
    const code = (error ?? "").trim().toLowerCase();

    if (!code) {
        return "Google sign-in could not be completed. Please try again.";
    }

    if (code === "provider_not_found") {
        return context === "initiation"
            ? "Google sign-in is not configured yet. Please contact an administrator or use email and password."
            : "Google sign-in is not available right now. Please try again later.";
    }

    if (
        code === "access_denied" ||
        code === "cancelled" ||
        code === "canceled" ||
        code === "user_cancelled" ||
        code === "user_canceled"
    ) {
        return "Google sign-in was cancelled. You can try again whenever you're ready.";
    }

    if (
        code === "invalid_client" ||
        code === "invalid_credentials" ||
        code === "invalid_provider" ||
        code === "invalid_request"
    ) {
        return "Google authentication is temporarily unavailable. Please contact an administrator or use email and password.";
    }

    if (code === "email_not_verified" || code === "email_verification_required") {
        return "Your Google email address must be verified before signing in.";
    }

    if (code === "account_not_linked" || code === "email_does_not_match") {
        return "An account with this email already exists. Please sign in with your email and password first, then link Google from your account.";
    }

    if (code === "unable_to_create_session" || code === "session_creation_failed") {
        return "We could not start your session. If your account was deactivated, please contact an administrator.";
    }

    if (
        code === "unable_to_create_user" ||
        code === "internal_server_error" ||
        code === "state_not_found" ||
        code === "state_mismatch" ||
        code === "invalid_callback_request" ||
        code === "no_code" ||
        code === "invalid_origin" ||
        code === "invalid_callback_url"
    ) {
        return "Google sign-in could not be completed. Please try again.";
    }

    return "Google sign-in could not be completed. Please try again or use email and password.";
}

const NON_RETRYABLE_ERRORS = new Set([
    "provider_not_found",
    "invalid_client",
    "invalid_credentials",
    "invalid_provider",
    "invalid_request",
    "invalid_origin",
    "invalid_callback_url",
    "state_not_found",
    "state_mismatch",
    "invalid_callback_request",
    "internal_server_error",
]);

/** Whether the error page should offer another "Continue with Google" action. */
export function shouldOfferGoogleRetry(
    error: string | null | undefined
): boolean {
    const code = (error ?? "").trim().toLowerCase();

    return Boolean(code) && !NON_RETRYABLE_ERRORS.has(code);
}
