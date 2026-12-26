import {
    Building2,
    CheckCircle2,
    CirclePause,
    MapPin,
} from "lucide-react";

import type { ServiceAreaStats } from "@/types/service-area";

type AreaStatsProps = {
    stats: ServiceAreaStats | null;
};

export default function AreaStats({ stats }: AreaStatsProps) {
    const cards = [
        {
            title: "Total Areas",
            value: stats?.total,
            description: "All registered service areas",
            icon: MapPin,
            iconStyle: "bg-emerald-50 text-emerald-700",
        },
        {
            title: "Active Areas",
            value: stats?.active,
            description: "Selectable for new requests",
            icon: CheckCircle2,
            iconStyle: "bg-green-50 text-green-700",
        },
        {
            title: "Inactive Areas",
            value: stats?.inactive,
            description: "Hidden from customer request forms",
            icon: CirclePause,
            iconStyle: "bg-amber-50 text-amber-700",
        },
        {
            title: "Cities Covered",
            value: stats?.cities,
            description: "Unique cities and districts",
            icon: Building2,
            iconStyle: "bg-sky-50 text-sky-700",
        },
    ];

    return (
        <section
            aria-label="Service area statistics"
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
