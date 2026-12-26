import {
    Layers3,
    CheckCircle2,
    CirclePause,
} from "lucide-react";

import type { AdminWasteCategory } from "@/types/waste-category";

type CategoryStatsProps = {
    categories: AdminWasteCategory[];
};

export default function CategoryStats({
    categories,
}: CategoryStatsProps) {
    const totalCategories = categories.length;

    const activeCategories = categories.filter(
        (category) => category.isActive
    ).length;

    const inactiveCategories =
        totalCategories - activeCategories;

    const stats = [
        {
            title: "Total Categories",
            value: totalCategories,
            description: "All registered waste categories",
            icon: Layers3,
            iconStyle: "bg-emerald-50 text-emerald-700",
        },
        {
            title: "Active Categories",
            value: activeCategories,
            description: "Currently available for customers",
            icon: CheckCircle2,
            iconStyle: "bg-green-50 text-green-700",
        },
        {
            title: "Inactive Categories",
            value: inactiveCategories,
            description: "Currently unavailable for requests",
            icon: CirclePause,
            iconStyle: "bg-amber-50 text-amber-700",
        },
    ];

    return (
        <section
            aria-label="Category statistics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
            {stats.map((stat, index) => {
                const Icon = stat.icon;

                return (
                    <article
                        key={stat.title}
                        style={{
                            animationDelay: `${index * 80}ms`,
                        }}
                        className="group relative overflow-hidden rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    {stat.title}
                                </p>

                                <p className="mt-3 text-3xl font-bold tracking-tight text-forest">
                                    {stat.value.toLocaleString("en-BD")}
                                </p>
                            </div>

                            <div
                                className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${stat.iconStyle}`}
                            >
                                <Icon size={21} strokeWidth={2} />
                            </div>
                        </div>

                        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                            {stat.description}
                        </p>
                    </article>
                );
            })}
        </section>
    );
}