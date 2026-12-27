"use client";

import { useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import GoogleIcon from "@/components/auth/GoogleIcon";
import { authClient } from "@/lib/auth-client";
import {
    getGoogleOAuthCallbackURLs,
    getGoogleOAuthErrorMessage,
} from "@/lib/auth/google-oauth";

export default function GoogleSignInButton() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const inFlightRef = useRef(false);

    const handleGoogleSignIn = async () => {
        // Redirects can keep this component mounted briefly; guard against
        // duplicate OAuth state generation from repeated clicks.
        if (inFlightRef.current) {
            return;
        }

        inFlightRef.current = true;
        setIsLoading(true);
        setError("");

        try {
            const callbacks = getGoogleOAuthCallbackURLs(
                window.location.origin
            );

            const { data, error: authError } = await authClient.signIn.social({
                provider: "google",
                ...callbacks,
                // Do not let fetch follow the 302 to accounts.google.com
                // (which would fail CORS). Redirect the browser explicitly.
                disableRedirect: true,
            });

            if (authError) {
                setError(
                    getGoogleOAuthErrorMessage(
                        authError.message ?? authError.code,
                        "initiation"
                    )
                );
                inFlightRef.current = false;
                setIsLoading(false);
                return;
            }

            if (!data?.url) {
                setError("Google sign-in is unavailable. Please try again.");
                inFlightRef.current = false;
                setIsLoading(false);
                return;
            }

            // Stay disabled while the browser navigates to Google's official
            // OAuth authorization and consent screen.
            window.location.assign(data.url);
        } catch {
            setError(
                "Unable to connect to Google sign-in. Check your connection and try again."
            );
            inFlightRef.current = false;
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-2">
            <Button
                type="button"
                variant="outline"
                disabled={isLoading}
                aria-busy={isLoading}
                onClick={handleGoogleSignIn}
                className="h-11 w-full rounded-xl border-border/80 bg-white text-sm font-semibold text-charcoal shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald/40 hover:bg-white hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70"
            >
                {isLoading ? (
                    <LoaderCircle
                        size={17}
                        className="animate-spin text-emerald"
                    />
                ) : (
                    <GoogleIcon />
                )}
                {isLoading ? "Connecting to Google..." : "Continue with Google"}
            </Button>

            {error && (
                <p
                    role="alert"
                    aria-live="polite"
                    className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-center text-xs text-destructive"
                >
                    {error}
                </p>
            )}
        </div>
    );
}
