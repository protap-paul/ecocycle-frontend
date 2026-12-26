import {
    UserCheck,
    UsersRound,
    UserX,
} from "lucide-react";

import type { OperatorStats as OperatorStatsData } from "@/types/operator";

type OperatorStatsProps = {
    stats: OperatorStatsData | null;
};

export default function OperatorStats({ stats }: OperatorStatsProps) {
    const cards = [
        {
            title: "Total Operators",
            value: stats?.total,
            description: "All registered operator accounts",
            icon: UsersRound,
            iconStyle: "bg-emerald-50 text-emerald-700",
        },
        {
            title: "Active Operators",
            value: stats?.active,
            description: "Available for collection assignments",
            icon: UserCheck,
            iconStyle: "bg-green-50 text-green-700",
        },
        {
            title: "Inactive Operators",
            value: stats?.inactive,
            description: "Deactivated accounts without access",
            icon: UserX,
            iconStyle: "bg-amber-50 text-amber-700",
        },
    ];

    return (
        <section
            aria-label="Operator statistics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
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
