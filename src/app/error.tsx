"use client";

import { useEffect } from "react";

import StatusErrorCard from "@/components/shared/StatusErrorCard";

export default function Error({
    error,
    retry,
}: {
    error: Error & { digest?: string };
    retry: () => void;
}) {
    useEffect(() => {
        console.error("EcoCycle route error:", error);
    }, [error]);

    return (
        <StatusErrorCard
            variant="server-error"
            code="500 · SOMETHING WENT WRONG"
            title="We hit an unexpected snag"
            description="Something went wrong while loading this page. Please try again, or return home and continue exploring EcoCycle."
            primaryHref="/"
            primaryLabel="Back to Home"
            onRetry={retry}
        />
    );
}
