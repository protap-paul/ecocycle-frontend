"use client";

import { useEffect } from "react";

import "./globals.css";

import StatusErrorCard from "@/components/shared/StatusErrorCard";

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("EcoCycle global error:", error);
    }, [error]);

    return (
        <html lang="en">
            <body>
                <StatusErrorCard
                    variant="server-error"
                    code="500 · APPLICATION ERROR"
                    title="We hit an unexpected snag"
                    description="EcoCycle could not finish loading right now. Please try again or return to the home page."
                    primaryHref="/"
                    primaryLabel="Back to Home"
                    onRetry={reset}
                />
            </body>
        </html>
    );
}
