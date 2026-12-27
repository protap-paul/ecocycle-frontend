"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Leaf, LoaderCircle } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import {
    getGoogleOAuthErrorMessage,
    shouldOfferGoogleRetry,
} from "@/lib/auth/google-oauth";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import {
    CHANGE_PASSWORD_ROUTE,
    getLoginCallbackParam,
    resolveAuthenticatedSession,
    resolveLoginRole,
    resolvePostLoginTarget,
} from "@/components/auth/login-redirect";

export default function OAuthCallbackHandler() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const oauthError = searchParams.get("error");

    const [sessionError, setSessionError] = useState<string | null>(null);
    const handledRef = useRef(false);
    const { refetch: refetchSession } = authClient.useSession();

    const errorMessage = oauthError
        ? getGoogleOAuthErrorMessage(oauthError, "callback")
        : sessionError;

    useEffect(() => {
        if (handledRef.current || oauthError) {
            return;
        }

        handledRef.current = true;

        let cancelled = false;

        const completeSignIn = async () => {
            try {
                // Confirm the Better Auth session cookie was set on the
                // callback before navigating to a protected dashboard.
                const session = await resolveAuthenticatedSession({
                    getSession: () => authClient.getSession(),
                    refetchSession: async () => {
                        await refetchSession();
                    },
                });

                if (cancelled) {
                    return;
                }

                const user = session?.user;

                if (!user) {
                    setSessionError(
                        "Your Google sign-in could not be confirmed. Please try again."
                    );
                    return;
                }

                if (user.mustChangePassword === true) {
                    router.replace(CHANGE_PASSWORD_ROUTE);
                    router.refresh();
                    return;
                }

                // The role always comes from the confirmed server session,
                // never from the OAuth provider or the browser.
                const role = resolveLoginRole(user.role);

                if (!role) {
                    setSessionError(
                        "Unable to determine your account permissions. Please contact an administrator."
                    );
                    return;
                }

                const target = resolvePostLoginTarget(
                    role,
                    getLoginCallbackParam(window.location.search)
                );

                router.replace(target);
                router.refresh();
            } catch {
                if (!cancelled) {
                    setSessionError(
                        "Unable to verify your Google sign-in. Please try again."
                    );
                }
            }
        };

        void completeSignIn();

        return () => {
            cancelled = true;
        };
    }, [oauthError, refetchSession, router]);

    if (!errorMessage) {
        return (
            <div className="w-full py-12 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-mint text-forest">
                    <LoaderCircle size={26} className="animate-spin" />
                </div>

                <h1 className="mt-6 text-2xl font-bold tracking-tight text-charcoal">
                    Completing your sign-in
                </h1>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Verifying your Google account and preparing your dashboard...
                </p>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="mb-5 flex items-center gap-3 lg:hidden">
                <div className="flex size-10 items-center justify-center rounded-xl bg-forest text-white shadow-lg shadow-forest/15">
                    <Leaf size={22} />
                </div>
                <span className="text-xl font-bold tracking-tight text-forest">
                    EcoCycle
                </span>
            </div>

            <div className="rounded-2xl border border-border/70 bg-white p-7 text-center shadow-sm">
                <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                    <AlertCircle size={24} />
                </div>

                <h1 className="mt-4 text-2xl font-bold text-charcoal">
                    Google sign-in couldn&apos;t be completed
                </h1>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {errorMessage}
                </p>

                <div className="mt-6 space-y-3">
                    {shouldOfferGoogleRetry(oauthError) && (
                        <GoogleSignInButton />
                    )}

                    <Link
                        href="/login"
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border/80 bg-white text-sm font-semibold text-charcoal transition-colors hover:border-emerald/40 hover:bg-mint/30"
                    >
                        <ArrowLeft size={16} />
                        Back to sign in
                    </Link>
                </div>
            </div>
        </div>
    );
}
