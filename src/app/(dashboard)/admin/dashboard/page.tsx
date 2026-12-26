
import AdminStatsGrid from "@/components/dashboard/admin/AdminStatsGrid";
import AdminCharts from "@/components/dashboard/admin/AdminCharts";


export const instant = false;

export default function AdminDashboardPage() {
    return (
        <div className="min-h-screen bg-cream">
            <div className="mx-auto max-w-[1600px] space-y-8 p-5 sm:p-8 lg:p-10">

                {/* Dashboard Heading */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest via-[#174D37] to-[#16734C] p-6 text-white shadow-xl shadow-forest/10 sm:p-9">
                    <div className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border-[40px] border-white/[0.04]" />

                    <div className="pointer-events-none absolute -bottom-32 right-1/4 size-72 rounded-full bg-emerald-400/10 blur-3xl" />

                    <div className="relative z-10 max-w-2xl">
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
                            Admin Control Center
                        </p>

                        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                            Dashboard Overview
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base">
                            Monitor collection operations, manage resources,
                            and track EcoCycle&apos;s environmental impact
                            from one central dashboard.
                        </p>

                        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-medium text-emerald-50 backdrop-blur-md">
                            <span className="size-2 animate-pulse rounded-full bg-emerald-300" />
                            Administration Panel
                        </div>
                    </div>
                </section>

                {/* Statistics */}
                <section className="space-y-5">
                    <div>
                        <h2 className="text-lg font-bold tracking-tight text-forest sm:text-xl">
                            Platform Statistics
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            A complete overview of your collection platform.
                        </p>
                    </div>

                    <AdminStatsGrid />
                    <AdminCharts />

                </section>

            </div>
        </div>
    );
}
