"use client";

import { LoaderCircle } from "lucide-react";

type ChartLoadingStateProps = {
    label?: string;
};

export default function ChartLoadingState({
    label = "Loading chart data...",
}: ChartLoadingStateProps) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream/50 px-4 text-center"
        >
            <LoaderCircle
                size={28}
                className="animate-spin text-emerald-600"
            />

            <p className="mt-3 text-sm font-medium text-muted-foreground">
                {label}
            </p>
        </div>
    );
}
