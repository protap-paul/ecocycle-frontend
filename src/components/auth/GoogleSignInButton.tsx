
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import GoogleIcon from "@/components/auth/GoogleIcon";
import { authClient } from "@/lib/auth-client";

export default function GoogleSignInButton() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleGoogleSignIn = async () => {
        setIsLoading(true);
        setError("");

        try {
            const { error: authError } = await authClient.signIn.social({
                provider: "google",
                callbackURL: "/dashboard",
            });

            if (authError) {
                setError(authError.message || "Google sign-in failed.");
            }
        } catch {
            setError("Unable to connect to Google sign-in.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-2">
            <Button
                type="button"
                variant="outline"
                disabled={isLoading}
                onClick={handleGoogleSignIn}
                className="h-11 w-full rounded-xl border-border/80 bg-white text-sm font-semibold text-charcoal shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald/40 hover:bg-white hover:shadow-md"
            >
                <GoogleIcon />
                {isLoading ? "Connecting..." : "Continue with Google"}
            </Button>

            {error && (
                <p role="alert" className="text-center text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
