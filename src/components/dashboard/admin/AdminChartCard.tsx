
import type { ReactNode } from "react";

type AdminChartCardProps = {
    title: string;
    description: string;
    children: ReactNode;
    className?: string;
};

export default function AdminChartCard({
    title,
    description,
    children,
    className = "",
}: AdminChartCardProps) {
    return (
        <article
            className={`group min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:p-6 ${className}`}
        >
            <div className="mb-6">
                <h3 className="text-base font-bold tracking-tight text-forest">
                    {title}
                </h3>

                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {description}
                </p>
            </div>

            <div className="min-w-0">
                {children}
            </div>
        </article>
    );
}
