import type { LucideIcon } from "lucide-react";

export type DashboardStatAccent =
    | "emerald"
    | "blue"
    | "amber"
    | "violet"
    | "rose";

type DashboardStatCardProps = {
    title: string;
    value: string;
    description: string;
    icon: LucideIcon;
    accent: DashboardStatAccent;
    isLoading?: boolean;
};

const accentStyles = {
    emerald: {
        icon: "bg-emerald-50 text-emerald-600",
        glow: "group-hover:shadow-emerald-500/10",
        border: "group-hover:border-emerald-200",
    },
    blue: {
        icon: "bg-blue-50 text-blue-600",
        glow: "group-hover:shadow-blue-500/10",
        border: "group-hover:border-blue-200",
    },
    amber: {
        icon: "bg-amber-50 text-amber-600",
        glow: "group-hover:shadow-amber-500/10",
        border: "group-hover:border-amber-200",
    },
    violet: {
        icon: "bg-violet-50 text-violet-600",
        glow: "group-hover:shadow-violet-500/10",
        border: "group-hover:border-violet-200",
    },
    rose: {
        icon: "bg-rose-50 text-rose-600",
        glow: "group-hover:shadow-rose-500/10",
        border: "group-hover:border-rose-200",
    },
};

/** Shared dashboard metric card used by Customer, Operator and Admin views. */
export default function DashboardStatCard({
    title,
    value,
    description,
    icon: Icon,
    accent,
    isLoading = false,
}: DashboardStatCardProps) {
    const styles = accentStyles[accent];

    return (
        <article
            aria-busy={isLoading}
            className={`group relative overflow-hidden rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${styles.glow} ${styles.border}`}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-muted-foreground">
                        {title}
                    </p>

                    {isLoading ? (
                        <span className="mt-3 block h-8 w-28 animate-pulse rounded-lg bg-muted sm:h-9" />
                    ) : (
                        <p className="mt-3 text-2xl font-bold tracking-tight text-forest sm:text-3xl">
                            {value}
                        </p>
                    )}
                </div>

                <div
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${styles.icon}`}
                >
                    <Icon size={21} strokeWidth={2} />
                </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                {description}
            </p>

            <div className="pointer-events-none absolute -bottom-8 -right-8 size-24 rounded-full bg-emerald-500/[0.03] transition-transform duration-500 group-hover:scale-150" />
        </article>
    );
}
