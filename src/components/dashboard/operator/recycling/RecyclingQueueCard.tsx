import Link from "next/link";
import {
    ArrowRight,
    CheckCircle2,
    Clock3,
    Recycle,
    Scale,
    UserRound,
    Wallet,
} from "lucide-react";

import {
    formatCurrency,
    formatDateTime,
    formatStatusLabel,
    formatWeight,
    getPaymentStatusBadgeClass,
    getRequestStatusBadgeClass,
} from "@/components/dashboard/customer/customer-request-utils";

import type { RecyclingQueueItem } from "@/types/recycling";

import { getRecyclingProgressLabel } from "./recycling-utils";

type RecyclingQueueCardProps = {
    request: RecyclingQueueItem;
    index: number;
};

export default function RecyclingQueueCard({
    request,
    index,
}: RecyclingQueueCardProps) {
    const status = request.recycling.processingStatus;

    const stageBadge =
        status === "PROCESSED"
            ? {
                  label: "Processed",
                  className: "bg-emerald-50 text-emerald-700",
                  icon: CheckCircle2,
              }
            : status === "PENDING"
              ? {
                    label: "In Progress",
                    className: "bg-sky-50 text-sky-700",
                    icon: Clock3,
                }
              : {
                    label: "Ready for Recycling",
                    className: "bg-amber-50 text-amber-700",
                    icon: Recycle,
                };

    const StageIcon = stageBadge.icon;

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
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${stageBadge.className}`}
                        >
                            <StageIcon size={11} />
                            {stageBadge.label}
                        </span>
                    </div>

                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <UserRound size={11} />
                        {request.customerName}
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 self-start rounded-xl border border-emerald-100 bg-mint/40 px-3 py-2 text-forest">
                    <Scale size={15} className="text-emerald-700" />

                    <span className="text-sm font-bold">
                        {formatWeight(request.totalActualWeight)}
                    </span>

                    <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        collected
                    </span>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border/70 bg-cream/30 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Payment
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getPaymentStatusBadgeClass(
                                request.paymentStatus
                            )}`}
                        >
                            {formatStatusLabel(request.paymentStatus)}
                        </span>
                    </div>

                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-forest">
                        <Wallet size={11} />
                        {request.finalFee === null
                            ? "Final fee pending"
                            : formatCurrency(request.finalFee)}
                    </p>
                </div>

                <div className="rounded-xl border border-border/70 bg-cream/30 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Processing
                    </p>

                    <p className="mt-1 text-xs font-semibold text-forest">
                        {getRecyclingProgressLabel(
                            request.recycling.processedItems,
                            request.recycling.totalItems
                        )}
                    </p>

                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {request.recycling.processedAt
                            ? formatDateTime(
                                  request.recycling.processedAt
                              )
                            : "Not processed yet"}
                    </p>
                </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-border/60 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                    <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getRequestStatusBadgeClass(
                            request.status
                        )}`}
                    >
                        {formatStatusLabel(request.status)}
                    </span>

                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
                        SSLCommerz
                    </span>
                </div>

                <Link
                    href={`/operator/recycling/${request.id}`}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint sm:self-auto"
                >
                    {status === "PROCESSED"
                        ? "View Record"
                        : status === "PENDING"
                          ? "Continue"
                          : "Start Recycling"}
                    <ArrowRight size={13} />
                </Link>
            </div>
        </article>
    );
}
