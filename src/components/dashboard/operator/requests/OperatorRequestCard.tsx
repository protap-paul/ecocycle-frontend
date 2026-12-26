import Link from "next/link";
import {
    CalendarDays,
    Clock3,
    Eye,
    MapPin,
    Phone,
    Recycle,
    Scale,
    UserRound,
} from "lucide-react";

import {
    formatDate,
    formatStatusLabel,
    formatWeight,
    getRequestStatusBadgeClass,
} from "@/components/dashboard/customer/customer-request-utils";

import type { OperatorAssignedRequestListItem } from "@/types/operator-request";

type OperatorRequestCardProps = {
    request: OperatorAssignedRequestListItem;
    index: number;
};

export default function OperatorRequestCard({
    request,
    index,
}: OperatorRequestCardProps) {
    return (
        <article
            style={{ animationDelay: `${index * 60}ms` }}
            className="animate-in fade-in slide-in-from-bottom-3 duration-500 fill-mode-both rounded-2xl border border-border/70 bg-white p-4 shadow-sm transition-all duration-200 hover:border-emerald-200 hover:shadow-md sm:p-5"
        >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono text-sm font-bold text-forest">
                            {request.requestNumber}
                        </p>

                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${getRequestStatusBadgeClass(
                                request.status
                            )}`}
                        >
                            <span className="size-1.5 rounded-full bg-current opacity-70" />
                            {formatStatusLabel(request.status)}
                        </span>
                    </div>

                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <CalendarDays size={11} />
                        Assigned {formatDate(request.createdAt)}
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-emerald-100 bg-mint/40 px-3 py-2 text-forest">
                    <Scale size={15} className="text-emerald-700" />

                    <span className="text-sm font-bold">
                        {formatWeight(request.estimatedWeight)}
                    </span>

                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        est.
                    </span>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-cream/30 p-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <UserRound size={15} />
                    </div>

                    <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Customer
                        </p>

                        <p className="truncate text-sm font-semibold text-forest">
                            {request.customer.name}
                        </p>

                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                            <Phone size={11} className="shrink-0" />
                            {request.customer.phoneNumber || "Not provided"}
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-cream/30 p-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <MapPin size={15} />
                    </div>

                    <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Pickup
                        </p>

                        <p className="truncate text-sm font-semibold text-forest">
                            {request.pickupAddress}
                        </p>

                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                            <Clock3 size={11} className="shrink-0" />
                            {formatDate(request.preferredPickupDate)} ·{" "}
                            {request.preferredPickupTime}
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-border/60 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                    {request.wasteCategories.map(
                        (category, categoryIndex) => (
                            <span
                                key={`${category.categoryId}-${categoryIndex}`}
                                className="inline-flex items-center gap-1.5 rounded-md border border-emerald-100 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800"
                            >
                                <Recycle size={11} />
                                {category.name}
                                <span className="rounded bg-white/70 px-1 text-[10px] font-semibold text-emerald-700">
                                    {formatWeight(category.estimatedWeight)}
                                </span>
                            </span>
                        )
                    )}
                </div>

                <Link
                    href={`/operator/requests/${request.id}`}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint sm:self-auto"
                >
                    <Eye size={13} />
                    View Details
                </Link>
            </div>
        </article>
    );
}
