import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";

import {
    CHANGE_PASSWORD_ROUTE,
    getLoginCallbackParam,
    getRoleDashboard,
    resolveAuthenticatedSession,
    resolveLoginRole,
    resolvePostLoginTarget,
    resolveSafeCallbackUrl,
    submitEmailLogin,
    type GetSessionResponse,
    type LoginFlowDeps,
    type LoginFlowResult,
    type SignInResponse,
} from "../src/components/auth/login-redirect.ts";

const readSource = (relativePath: string) =>
    readFileSync(resolve(process.cwd(), relativePath), "utf8");

type CallLog = string[];

function createDeps(options: {
    role?: unknown;
    signInResponse?: SignInResponse;
    sessionResponses?: GetSessionResponse[];
    callbackUrl?: unknown;
    log?: CallLog;
    maxAttempts?: number;
}): LoginFlowDeps & { log: CallLog; calls: { signIn: number; getSession: number; refetch: number; navigate: string[] } } {
    const log = options.log ?? [];
    const calls = {
        signIn: 0,
        getSession: 0,
        refetch: 0,
        navigate: [] as string[],
    };

    const sessionResponses = options.sessionResponses ?? [
        { data: { user: { role: options.role } } },
    ];

    return {
        log,
        calls,
        maxAttempts: options.maxAttempts,
        sleep: async () => {},
        signIn: async () => {
            calls.signIn += 1;
            log.push("signIn");

            return (
                options.signInResponse ?? {
                    data: { user: { role: options.role } },
                }
            );
        },
        getSession: async () => {
            calls.getSession += 1;
            log.push("getSession");

            return (
                sessionResponses[Math.min(calls.getSession - 1, sessionResponses.length - 1)] ??
                { data: null }
            );
        },
        refetchSession: async () => {
            calls.refetch += 1;
            log.push("refetchSession");
        },
        navigate: (href: string) => {
            calls.navigate.push(href);
            log.push(`navigate:${href}`);
        },
        callbackUrl: options.callbackUrl,
    };
}

describe("first-time email/password login redirect", () => {
    it("routes a first successful Customer login to /dashboard", async () => {
        const deps = createDeps({ role: "customer" });

        const result = await submitEmailLogin(
            { email: "customer@example.com", password: "secret123" },
            deps
        );

        assert.deepEqual(result, {
            status: "navigated",
            href: "/dashboard",
        });
        assert.equal(deps.calls.signIn, 1);
        assert.ok(deps.calls.getSession >= 1);
        assert.ok(deps.calls.refetch >= 1);
        assert.deepEqual(deps.calls.navigate, ["/dashboard"]);
        assert.ok(
            deps.log.indexOf("getSession") < deps.log.indexOf("navigate:/dashboard")
        );
        assert.ok(
            deps.log.indexOf("refetchSession") <
                deps.log.indexOf("navigate:/dashboard")
        );
    });

    it("routes a first successful Operator login to /operator/dashboard", async () => {
        const deps = createDeps({ role: "operator" });

        const result = await submitEmailLogin(
            { email: "operator@example.com", password: "secret123" },
            deps
        );

        assert.deepEqual(result, {
            status: "navigated",
            href: "/operator/dashboard",
        });
        assert.deepEqual(deps.calls.navigate, ["/operator/dashboard"]);
    });

    it("routes a first successful Admin login to /admin/dashboard", async () => {
        const deps = createDeps({ role: "admin" });

        const result = await submitEmailLogin(
            { email: "admin@example.com", password: "secret123" },
            deps
        );

        assert.deepEqual(result, {
            status: "navigated",
            href: "/admin/dashboard",
        });
        assert.deepEqual(deps.calls.navigate, ["/admin/dashboard"]);
    });

    it("waits for session/role resolution before navigating when the session is initially loading", async () => {
        const log: CallLog = [];
        const deps = createDeps({
            role: "operator",
            log,
            sessionResponses: [
                { data: null },
                { data: { user: null } },
                { data: { user: { role: "operator" } } },
            ],
        });

        const result = await submitEmailLogin(
            { email: "operator@example.com", password: "secret123" },
            deps
        );

        assert.deepEqual(result, {
            status: "navigated",
            href: "/operator/dashboard",
        });
        assert.equal(deps.calls.getSession, 3);
        assert.ok(deps.calls.refetch >= 3);
        assert.deepEqual(deps.calls.navigate, ["/operator/dashboard"]);
        assert.equal(
            log.filter((entry) => entry.startsWith("navigate:")).length,
            1
        );
        assert.ok(
            log.lastIndexOf("refetchSession") <
                log.indexOf("navigate:/operator/dashboard")
        );
    });

    it("attempts session refresh/retrieval repeatedly when the session is initially unavailable", async () => {
        const deps = createDeps({
            role: "customer",
            maxAttempts: 4,
            sessionResponses: [{ data: null }],
        });

        const result = await submitEmailLogin(
            { email: "customer@example.com", password: "secret123" },
            deps
        );

        assert.equal(result.status, "error");
        assert.match(
            result.status === "error" ? result.message : "",
            /session could not be confirmed/i
        );
        assert.equal(deps.calls.getSession, 4);
        assert.equal(deps.calls.refetch, 4);
        assert.deepEqual(deps.calls.navigate, []);
    });

    it("keeps the user on Login with an error when sign-in fails", async () => {
        const deps = createDeps({
            signInResponse: {
                error: { message: "Invalid email or password." },
            },
        });

        const result = await submitEmailLogin(
            { email: "customer@example.com", password: "wrong" },
            deps
        );

        assert.deepEqual(result, {
            status: "error",
            message: "Invalid email or password.",
        });
        assert.equal(deps.calls.signIn, 1);
        assert.equal(deps.calls.getSession, 0);
        assert.equal(deps.calls.refetch, 0);
        assert.deepEqual(deps.calls.navigate, []);
    });

    it("shows a safe error without guessing a role when the confirmed session has no valid role", async () => {
        for (const role of [undefined, null, "", "superadmin"]) {
            const deps = createDeps({
                role: "customer",
                sessionResponses: [{ data: { user: { role } } }],
            });

            const result = await submitEmailLogin(
                { email: "customer@example.com", password: "secret123" },
                deps
            );

            assert.equal(result.status, "error");
            assert.match(
                result.status === "error" ? result.message : "",
                /permissions/i
            );
            assert.deepEqual(deps.calls.navigate, []);
        }
    });

    it("performs only one login operation and navigation for duplicate clicks", async () => {
        const deps = createDeps({ role: "customer" });
        const navigateToDashboard = (href: string) => deps.navigate(href);
        const submissionRef = { current: false };
        const navigationRef = { current: false };

        // Mirrors LoginForm's single-flight guard.
        const handleSubmit = async (): Promise<LoginFlowResult | null> => {
            if (submissionRef.current || navigationRef.current) {
                return null;
            }

            submissionRef.current = true;

            const result = await submitEmailLogin(
                { email: "customer@example.com", password: "secret123" },
                { ...deps, navigate: navigateToDashboard }
            );

            if (result.status === "error") {
                submissionRef.current = false;
            }

            return result;
        };

        const [first, second, third] = await Promise.all([
            handleSubmit(),
            handleSubmit(),
            handleSubmit(),
        ]);

        assert.deepEqual(first, {
            status: "navigated",
            href: "/dashboard",
        });
        assert.equal(second, null);
        assert.equal(third, null);
        assert.equal(deps.calls.signIn, 1);
        assert.deepEqual(deps.calls.navigate, ["/dashboard"]);

        const loginForm = readSource("src/components/auth/LoginForm.tsx");
        const submitStart = loginForm.indexOf("const handleSubmit");
        const errorEnd = loginForm.indexOf(
            "setError(result.message);",
            submitStart
        );
        const loadingComment = loginForm.indexOf(
            "// On success, navigateToDashboard",
            errorEnd
        );

        assert.match(
            loginForm.slice(submitStart, errorEnd),
            /if \(submissionRef\.current \|\| navigationRef\.current\)/
        );
        assert.match(loginForm, /disabled=\{isSubmitting\}/);
        assert.doesNotMatch(
            loginForm.slice(errorEnd, loadingComment),
            /setIsSubmitting\(false\)/
        );
    });

    it("preserves the change-password flow for temporary credentials", async () => {
        const deps = createDeps({
            role: "operator",
            sessionResponses: [
                {
                    data: {
                        user: { role: "operator", mustChangePassword: true },
                    },
                },
            ],
        });

        const result = await submitEmailLogin(
            { email: "operator@example.com", password: "temporary" },
            deps
        );

        assert.deepEqual(result, {
            status: "navigated",
            href: CHANGE_PASSWORD_ROUTE,
        });
        assert.ok(deps.calls.refetch >= 1);
        assert.deepEqual(deps.calls.navigate, ["/change-password"]);
    });

    it("recovers when a session poll throws transiently", async () => {
        let attempts = 0;

        const result = await resolveAuthenticatedSession({
            maxAttempts: 4,
            sleep: async () => {},
            getSession: async () => {
                attempts += 1;

                if (attempts === 1) {
                    throw new Error("temporary network failure");
                }

                return { data: { user: { role: "customer" } } };
            },
            refetchSession: async () => {},
        });

        assert.equal(attempts, 2);
        assert.deepEqual(result, { user: { role: "customer" } });
        assert.equal(resolveLoginRole("admin"), "admin");
        assert.equal(resolveLoginRole("guest"), null);
    });

    it("preserves valid internal callback URLs within the authenticated role's dashboard only", () => {
        assert.equal(getRoleDashboard("customer"), "/dashboard");
        assert.equal(getRoleDashboard("operator"), "/operator/dashboard");
        assert.equal(getRoleDashboard("admin"), "/admin/dashboard");

        assert.equal(
            resolvePostLoginTarget("customer", "/dashboard/requests?status=pending"),
            "/dashboard/requests?status=pending"
        );
        assert.equal(
            resolvePostLoginTarget("operator", "/operator/dashboard/requests"),
            "/operator/dashboard/requests"
        );
        assert.equal(
            resolvePostLoginTarget("customer", "/admin/dashboard"),
            "/dashboard"
        );
        assert.equal(
            resolvePostLoginTarget("customer", "https://evil.example/dashboard"),
            "/dashboard"
        );
        assert.equal(
            resolvePostLoginTarget("customer", "//evil.example/dashboard"),
            "/dashboard"
        );
        assert.equal(
            resolvePostLoginTarget("customer", "/\\evil.example"),
            "/dashboard"
        );
        assert.equal(
            resolveSafeCallbackUrl("/login", "customer"),
            null
        );
        assert.equal(
            getLoginCallbackParam("?callbackURL=%2Fdashboard%2Frequests"),
            "/dashboard/requests"
        );
        assert.equal(getLoginCallbackParam("?redirect=%2Fdashboard"), "/dashboard");
        assert.equal(
            resolvePostLoginTarget(
                "customer",
                getLoginCallbackParam("?callbackURL=%2Fdashboard%2Frequests")
            ),
            "/dashboard/requests"
        );
    });
});

describe("login wiring and protected-route guards", () => {
    it("uses the live Better Auth session on the Login page", () => {
        const loginForm = readSource("src/components/auth/LoginForm.tsx");

        assert.match(loginForm, /authClient\.useSession\(\)/);
        assert.match(loginForm, /authClient\.signIn\.email/);
        assert.match(loginForm, /authClient\.getSession\(\)/);
        assert.match(loginForm, /refetchSession/);
        assert.match(loginForm, /submitEmailLogin/);
        assert.match(loginForm, /useEffect\(/);
        assert.match(loginForm, /resolveLoginRole\(user\.role\)/);
    });

    it("clears loading and one-flight guards at navigation and after sign-out", () => {
        const loginForm = readSource("src/components/auth/LoginForm.tsx");
        const navStart = loginForm.indexOf("const navigateToDashboard");
        const navEnd = loginForm.indexOf("}, [router]);", navStart);
        const navBody = loginForm.slice(navStart, navEnd);

        assert.match(navBody, /submissionRef\.current = false/);
        assert.match(navBody, /setIsSubmitting\(false\)/);
        assert.ok(
            navBody.indexOf("setIsSubmitting(false)") <
                navBody.indexOf("router.replace(href)")
        );

        const resetStart = loginForm.indexOf("Cache Components");
        const resetBody = loginForm.slice(resetStart, resetStart + 700);

        assert.match(loginForm, /usePathname\(\)/);
        assert.match(resetBody, /pathname !== LOGIN_ROUTE/);
        assert.match(resetBody, /submissionRef\.current/);
        assert.match(resetBody, /navigationRef\.current = false/);
        assert.match(resetBody, /setIsSubmitting\(false\)/);
    });

    it("keeps SessionGuard and RoleGuard protections intact", () => {
        const sessionGuard = readSource("src/components/auth/SessionGuard.tsx");
        const roleGuard = readSource("src/components/auth/RoleGuard.tsx");
        const dashboardLayout = readSource("src/app/(dashboard)/layout.tsx");
        const customerLayout = readSource("src/app/(dashboard)/dashboard/layout.tsx");
        const operatorLayout = readSource(
            "src/app/(dashboard)/operator/layout.tsx"
        );
        const adminLayout = readSource("src/app/(dashboard)/admin/layout.tsx");

        assert.match(sessionGuard, /authClient\.useSession\(\)/);
        assert.match(sessionGuard, /router\.replace\("\/login"\)/);
        assert.match(roleGuard, /allowedRoles\.includes/);
        assert.match(roleGuard, /Access Denied/);
        assert.match(dashboardLayout, /<SessionGuard>\{children\}<\/SessionGuard>/);
        assert.match(customerLayout, /RoleGuard allowedRoles=\{\["customer"\]\}/);
        assert.match(operatorLayout, /RoleGuard allowedRoles=\{\["operator"\]\}/);
        assert.match(adminLayout, /RoleGuard allowedRoles=\{\["admin"\]\}/);
    });
});
