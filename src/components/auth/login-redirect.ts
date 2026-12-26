import {
    DASHBOARD_ROUTES,
    isEcoCycleRole,
    type EcoCycleRole,
} from "../shared/navbar-utils.ts";

export type LoginRole = EcoCycleRole;

export const CHANGE_PASSWORD_ROUTE = "/change-password";
export const LOGIN_ROUTE = "/login";
export const CALLBACK_PARAMS = [
    "callbackURL",
    "callbackUrl",
    "redirect",
] as const;

export const SESSION_CONFIRMATION_ATTEMPTS = 6;
export const SESSION_CONFIRMATION_DELAY_MS = 150;

export type LoginUserLike = {
    role?: unknown;
    mustChangePassword?: unknown;
} | null | undefined;

export type LoginSessionLike = {
    user?: LoginUserLike;
} | null | undefined;

export type SignInResponse = {
    data?: { user?: LoginUserLike } | null;
    error?: { message?: string } | null | undefined;
};

export type GetSessionResponse = {
    data?: LoginSessionLike | null;
    error?: unknown;
};

export type SessionSyncOptions = {
    getSession: () => Promise<GetSessionResponse>;
    refetchSession: () => Promise<void>;
    sleep?: (ms: number) => Promise<void>;
    maxAttempts?: number;
    retryDelayMs?: number;
};

export type LoginFlowDeps = SessionSyncOptions & {
    signIn: (credentials: {
        email: string;
        password: string;
    }) => Promise<SignInResponse>;
    navigate: (href: string) => void;
    callbackUrl?: unknown;
};

export type LoginFlowResult =
    | { status: "navigated"; href: string }
    | { status: "error"; message: string };

export function resolveLoginRole(role: unknown): LoginRole | null {
    return isEcoCycleRole(role) ? role : null;
}

export function getRoleDashboard(role: LoginRole): string {
    return DASHBOARD_ROUTES[role];
}

export function getLoginCallbackParam(search: string): string | null {
    if (!search) {
        return null;
    }

    const params = new URLSearchParams(search);

    for (const key of CALLBACK_PARAMS) {
        const value = params.get(key);

        if (value) {
            return value;
        }
    }

    return null;
}

/**
 * Only allow same-origin deep links inside the authenticated user's own
 * dashboard. External URLs, protocol-relative URLs and another role's
 * dashboard are always rejected.
 */
export function resolveSafeCallbackUrl(
    callback: unknown,
    role: LoginRole
): string | null {
    if (typeof callback !== "string" || !callback.startsWith("/")) {
        return null;
    }

    if (callback.startsWith("//") || /[\\\r\n\0]/.test(callback)) {
        return null;
    }

    const base = "http://ecocycle.invalid";

    let parsed: URL;

    try {
        parsed = new URL(callback, base);
    } catch {
        return null;
    }

    if (parsed.origin !== base) {
        return null;
    }

    const roleBase = DASHBOARD_ROUTES[role];
    const path = parsed.pathname;

    if (path !== roleBase && !path.startsWith(`${roleBase}/`)) {
        return null;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function resolvePostLoginTarget(
    role: LoginRole,
    callback?: unknown
): string {
    return resolveSafeCallbackUrl(callback, role) ?? DASHBOARD_ROUTES[role];
}

/**
 * Confirm the authenticated session with Better Auth before any protected
 * navigation. `refetchSession()` syncs the client session atom that
 * SessionGuard reads, clearing any stale `null` or mount-dedupe window.
 */
export async function resolveAuthenticatedSession(
    options: SessionSyncOptions
): Promise<NonNullable<LoginSessionLike> | null> {
    const maxAttempts = options.maxAttempts ?? SESSION_CONFIRMATION_ATTEMPTS;
    const retryDelayMs = options.retryDelayMs ?? SESSION_CONFIRMATION_DELAY_MS;
    const sleep =
        options.sleep ??
        ((ms: number) =>
            new Promise<void>((resolve) => setTimeout(resolve, ms)));

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        let response: GetSessionResponse = { data: null };

        try {
            response = await options.getSession();
        } catch {
            response = { data: null };
        }

        const session = response.data;

        if (session?.user) {
            try {
                await options.refetchSession();
            } catch {
                if (attempt + 1 < maxAttempts) {
                    await sleep(retryDelayMs);
                    continue;
                }

                return null;
            }

            return session;
        }

        // Force Better Auth's session atom to re-request /get-session so cookie
        // propagation and short-lived mount dedupe cannot hide the new session.
        try {
            await options.refetchSession();
        } catch {
            // getSession remains the source of truth; keep polling.
        }

        if (attempt + 1 < maxAttempts) {
            await sleep(retryDelayMs);
        }
    }

    return null;
}

export async function submitEmailLogin(
    credentials: { email: string; password: string },
    deps: LoginFlowDeps
): Promise<LoginFlowResult> {
    let signInResult: SignInResponse;

    try {
        signInResult = await deps.signIn(credentials);
    } catch {
        return {
            status: "error",
            message: "Unable to sign in. Please try again.",
        };
    }

    if (signInResult.error || !signInResult.data?.user) {
        return {
            status: "error",
            message: signInResult.error?.message || "Invalid email or password.",
        };
    }

    const session = await resolveAuthenticatedSession(deps);

    if (!session?.user) {
        return {
            status: "error",
            message:
                "Sign-in succeeded, but your session could not be confirmed. Please try again.",
        };
    }

    if (session.user.mustChangePassword === true) {
        deps.navigate(CHANGE_PASSWORD_ROUTE);
        return { status: "navigated", href: CHANGE_PASSWORD_ROUTE };
    }

    // Always use the role from the confirmed server session, never a
    // client-supplied role or the sign-in response alone.
    const role = resolveLoginRole(session.user.role);

    if (!role) {
        return {
            status: "error",
            message:
                "Unable to determine your account permissions. Please contact an administrator.",
        };
    }

    const target = resolvePostLoginTarget(role, deps.callbackUrl);

    deps.navigate(target);

    return { status: "navigated", href: target };
}
