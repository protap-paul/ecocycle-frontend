
"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PasswordInput from "@/components/auth/PasswordInput";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { authClient } from "@/lib/auth-client";
import {
    getLoginCallbackParam,
    LOGIN_ROUTE,
    resolveLoginRole,
    resolvePostLoginTarget,
    submitEmailLogin,
} from "./login-redirect";

export default function LoginForm() {
    const router = useRouter();
    const pathname = usePathname();
    const { data: session, isPending, refetch: refetchSession } =
        authClient.useSession();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const submissionRef = useRef(false);
    const navigationRef = useRef(false);

    const navigateToDashboard = useCallback(
        (href: string) => {
            if (navigationRef.current) {
                return;
            }

            navigationRef.current = true;
            submissionRef.current = false;
            // The loading state stays active until navigation begins.
            setIsSubmitting(false);
            router.replace(href);
            router.refresh();
        },
        [router]
    );

    // Visitors who are already authenticated land on their role dashboard
    // instead of seeing the sign-in form again.
    useEffect(() => {
        if (isPending || submissionRef.current || navigationRef.current) {
            return;
        }

        const user = session?.user;

        if (!user || user.mustChangePassword === true) {
            return;
        }

        const role = resolveLoginRole(user.role);

        if (!role) {
            return;
        }

        navigateToDashboard(
            resolvePostLoginTarget(
                role,
                getLoginCallbackParam(window.location.search)
            )
        );
    }, [isPending, session, navigateToDashboard]);

    // With Cache Components, Next can preserve this component's state across
    // soft navigations. After sign-out, clear the completed-login guards so a
    // subsequent sign-in is not blocked by a stale "Signing in..." state.
    useEffect(() => {
        if (
            pathname !== LOGIN_ROUTE ||
            isPending ||
            session?.user ||
            submissionRef.current
        ) {
            return;
        }

        navigationRef.current = false;
        setIsSubmitting(false);
    }, [pathname, isPending, session]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (submissionRef.current || navigationRef.current) {
            return;
        }

        submissionRef.current = true;
        setError("");
        setIsSubmitting(true);

        const formData = new FormData(event.currentTarget);

        const email = String(formData.get("email") ?? "").trim();
        const password = String(formData.get("password") ?? "");

        try {
            const result = await submitEmailLogin(
                { email, password },
                {
                    signIn: (credentials) =>
                        authClient.signIn.email(credentials),
                    getSession: () => authClient.getSession(),
                    refetchSession: async () => {
                        await refetchSession();
                    },
                    navigate: navigateToDashboard,
                    callbackUrl: getLoginCallbackParam(
                        window.location.search
                    ),
                }
            );

            if (result.status === "error") {
                submissionRef.current = false;
                setIsSubmitting(false);
                setError(result.message);
                return;
            }

            // On success, navigateToDashboard clears the loading state once
            // navigation begins; on error the refs and state are reset above.
        } catch {
            submissionRef.current = false;
            setIsSubmitting(false);
            setError("Unable to sign in. Please try again.");
        }
    };

    return (
        <div className="w-full">
            {/* Heading */}
            <div className="mb-9">
                <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-mint text-forest lg:hidden">
                    <Mail size={23} />
                </div>

                <p className="mb-3 text-sm font-semibold tracking-wide text-emerald">
                    WELCOME BACK
                </p>

                <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
                    Sign in to EcoCycle
                </h1>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    Welcome back! Enter your details to access your account.
                </p>
            </div>

            {/* Login form */}
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        className="h-12 rounded-xl px-4"
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="password">Password</Label>

                        <Link
                            href="/forgot-password"
                            className="text-xs font-semibold text-emerald transition-colors hover:text-forest"
                        >
                            Forgot password?
                        </Link>
                    </div>

                    <PasswordInput
                        id="password"
                        name="password"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        required
                        className="h-12 rounded-xl px-4"
                    />
                </div>

                {error && (
                    <p
                        role="alert"
                        aria-live="polite"
                        className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
                    >
                        {error}
                    </p>
                )}

                <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-12 w-full rounded-xl bg-forest text-sm font-semibold text-white hover:bg-emerald"
                >
                    {isSubmitting ? "Signing in..." : "Sign in"}
                    {!isSubmitting && <ArrowRight size={17} />}
                </Button>
            </form>

            {/* Google sign-in divider */}
            <div className="my-4 flex items-center gap-4">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs font-medium text-muted-foreground">
                    OR CONTINUE WITH
                </span>
                <div className="h-px flex-1 bg-border" />
            </div>

            {/* Google sign-in */}
            <GoogleSignInButton />

            {/* Registration link */}
            <p className="mt-8 text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link
                    href="/register"
                    className="font-semibold text-emerald transition-colors hover:text-forest"
                >
                    Create an account
                </Link>
            </p>

            <p className="mt-10 text-center text-xs text-muted-foreground">
                By continuing, you agree to EcoCycle&apos;s Terms of Service and
                Privacy Policy.
            </p>
        </div>
    );
}
