import {
    CheckCircle2,
    ClipboardList,
    Clock3,
    Truck,
} from "lucide-react";

import type { CollectionRequestStats } from "@/types/collection-request";

type RequestStatsProps = {
    stats: CollectionRequestStats | null;
};

export default function RequestStats({ stats }: RequestStatsProps) {
    const cards = [
        {
            title: "Total Requests",
            value: stats?.total,
            description: "All collection requests recorded",
            icon: ClipboardList,
            iconStyle: "bg-emerald-50 text-emerald-700",
        },
        {
            title: "Awaiting Review",
            value: stats?.requested,
            description: "New requests pending admin review",
            icon: Clock3,
            iconStyle: "bg-amber-50 text-amber-700",
        },
        {
            title: "In Progress",
            value: stats?.inProgress,
            description: "Approved, scheduled or awaiting payment",
            icon: Truck,
            iconStyle: "bg-sky-50 text-sky-700",
        },
        {
            title: "Completed",
            value: stats?.completed,
            description: "Fully collected and processed requests",
            icon: CheckCircle2,
            iconStyle: "bg-green-50 text-green-700",
        },
    ];

    return (
        <section
            aria-label="Collection request statistics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
            {cards.map((card, index) => {
                const Icon = card.icon;

                return (
                    <article
                        key={card.title}
                        style={{
                            animationDelay: `${index * 80}ms`,
                        }}
                        className="group relative overflow-hidden rounded-2xl border border-border/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-muted-foreground">
                                    {card.title}
                                </p>

                                <p className="mt-3 text-3xl font-bold tracking-tight text-forest">
                                    {typeof card.value === "number"
                                        ? card.value.toLocaleString("en-BD")
                                        : "—"}
                                </p>
                            </div>

                            <div
                                className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${card.iconStyle}`}
                            >
                                <Icon size={21} strokeWidth={2} />
                            </div>
                        </div>

                        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                            {card.description}
                        </p>
                    </article>
                );
            })}
        </section>
    );
}
