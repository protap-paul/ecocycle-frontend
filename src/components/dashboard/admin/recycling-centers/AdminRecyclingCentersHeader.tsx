import { Building2, Leaf } from "lucide-react";

export default function AdminRecyclingCentersHeader() {
    return (
        <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-[#F3FBF6] to-[#E5F5EB] p-6 shadow-sm sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border-[30px] border-emerald-900/[0.035]" />

            <div className="pointer-events-none absolute -bottom-20 right-1/4 size-48 rounded-full bg-emerald-400/[0.08] blur-3xl" />

            <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm">
                        <Leaf size={14} />
                        Recycling Network
                    </div>

                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-forest sm:text-3xl lg:text-4xl">
                        Recycling Centers
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
                        Manage the centers where sorted waste is processed.
                        Only active centers can be selected by Operators,
                        and historical recycling records keep their center
                        references. Centers are deactivated, never deleted.
                    </p>
                </div>

                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-emerald-100 bg-white/80 text-emerald-700 shadow-sm sm:size-20">
                    <Building2 size={34} strokeWidth={1.6} />
                </div>
            </div>
        </section>
    );
}
