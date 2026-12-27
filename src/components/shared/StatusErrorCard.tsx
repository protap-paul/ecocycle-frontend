import Link from "next/link";
import { ArrowLeft, Home, Leaf, LockKeyhole, ShieldAlert } from "lucide-react";

export type StatusErrorVariant =
    | "not-found"
    | "server-error"
    | "unauthorized"
    | "access-denied";

interface StatusErrorCardProps {
    variant: StatusErrorVariant;
    code: string;
    title: string;
    description: string;
    primaryHref: string;
    primaryLabel: string;
    secondaryHref?: string;
    secondaryLabel?: string;
    onRetry?: () => void;
}

const ICONS = {
    "not-found": Leaf,
    "server-error": ShieldAlert,
    unauthorized: LockKeyhole,
    "access-denied": ShieldAlert,
} as const;

const TONES = {
    "not-found": "bg-mint text-forest",
    "server-error": "bg-red-50 text-red-700",
    unauthorized: "bg-amber-50 text-amber-700",
    "access-denied": "bg-red-50 text-red-700",
} as const;

export default function StatusErrorCard({
    variant,
    code,
    title,
    description,
    primaryHref,
    primaryLabel,
    secondaryHref,
    secondaryLabel,
    onRetry,
}: StatusErrorCardProps) {
    const Icon = ICONS[variant];

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-4 py-16">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 -right-28 size-96 rounded-full bg-mint/60 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-28 size-96 rounded-full bg-emerald/10 blur-3xl"
            />

            <section className="relative w-full max-w-xl rounded-3xl border border-border/70 bg-white p-8 text-center shadow-sm sm:p-12">
                <div
                    className={`mx-auto flex size-16 items-center justify-center rounded-2xl ${TONES[variant]}`}
                >
                    <Icon size={30} strokeWidth={1.8} />
                </div>

                <p className="mt-6 text-sm font-semibold tracking-[0.2em] text-emerald uppercase">
                    {code}
                </p>

                <h1 className="mt-3 text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
                    {title}
                </h1>

                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
                    {description}
                </p>

                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                        href={primaryHref}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald sm:w-auto"
                    >
                        <Home size={16} />
                        {primaryLabel}
                    </Link>

                    {secondaryHref && secondaryLabel && (
                        <Link
                            href={secondaryHref}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border/80 bg-white px-6 text-sm font-semibold text-charcoal transition-colors hover:border-emerald/40 hover:bg-mint/40 sm:w-auto"
                        >
                            <ArrowLeft size={16} />
                            {secondaryLabel}
                        </Link>
                    )}

                    {onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border/80 bg-white px-6 text-sm font-semibold text-charcoal transition-colors hover:border-emerald/40 hover:bg-mint/40 sm:w-auto"
                        >
                            Try Again
                        </button>
                    )}
                </div>
            </section>
        </main>
    );
}
