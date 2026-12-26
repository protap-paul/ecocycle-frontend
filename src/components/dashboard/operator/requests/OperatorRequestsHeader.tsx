import { ClipboardList, Leaf } from "lucide-react";

type OperatorRequestsHeaderProps = {
    totalItems: number | null;
    isLoading: boolean;
    hasActiveFilters: boolean;
};

export default function OperatorRequestsHeader({
    totalItems,
    isLoading,
    hasActiveFilters,
}: OperatorRequestsHeaderProps) {
    return (
        <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-[#F3FBF6] to-[#E5F5EB] p-6 shadow-sm sm:p-8">
            {/* Decorative elements */}
            <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border-[30px] border-emerald-900/[0.035]" />

            <div className="pointer-events-none absolute -bottom-20 right-1/4 size-48 rounded-full bg-emerald-400/[0.08] blur-3xl" />

            <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm">
                        <Leaf size={14} />
                        Operator Workspace
                    </div>

                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-forest sm:text-3xl lg:text-4xl">
                        My Assigned Requests
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
                        Every collection request assigned to you, with the
                        customer, pickup and waste details you need to plan
                        the next pickup.
                    </p>
                </div>

                <div className="flex items-center gap-4 self-start rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm sm:self-auto">
                    <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            {hasActiveFilters
                                ? "Matching Requests"
                                : "Total Assigned"}
                        </p>

                        <p className="mt-1 text-3xl font-bold tracking-tight text-forest">
                            {isLoading && totalItems === null
                                ? "…"
                                : (totalItems ?? 0).toLocaleString("en-BD")}
                        </p>

                        <p className="text-[11px] text-muted-foreground">
                            collection requests
                        </p>
                    </div>

                    <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-emerald text-white shadow-md shadow-emerald/15">
                        <ClipboardList size={28} strokeWidth={1.8} />
                    </div>
                </div>
            </div>
        </section>
    );
}
