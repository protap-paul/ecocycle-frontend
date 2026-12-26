"use client";

import { Building2 } from "lucide-react";

import AdminChartCard from "../AdminChartCard";

export type RecyclingCenterPerformanceData = {
    centerId: string | null;
    centerName: string;
    isActive: boolean | null;
    totalRequests: number;
    totalWeight: number;
    recyclableWeight: number;
    nonRecyclableWeight: number;
};

type RecyclingCenterPerformanceTableProps = {
    data: RecyclingCenterPerformanceData[];
};

const formatWeight = (value: number): string =>
    `${value.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })} kg`;

export default function RecyclingCenterPerformanceTable({
    data,
}: RecyclingCenterPerformanceTableProps) {
    return (
        <AdminChartCard
            title="Recycling Center Performance"
            description="Lifetime totals from PROCESSED recycling records. Unassigned records are reported separately."
        >
            {data.length === 0 ? (
                <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream/50 px-4 text-center">
                    <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-mint text-forest">
                        <Building2 size={22} />
                    </div>

                    <p className="text-sm font-semibold text-forest">
                        No center performance yet
                    </p>

                    <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                        Metrics appear after recycling records are processed.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                        <thead>
                            <tr className="border-b border-border bg-cream/50 text-[10px] uppercase tracking-wider text-muted-foreground">
                                <th className="px-3 py-2.5 font-semibold">
                                    Center
                                </th>
                                <th className="px-3 py-2.5 text-right font-semibold">
                                    Requests
                                </th>
                                <th className="px-3 py-2.5 text-right font-semibold">
                                    Handled
                                </th>
                                <th className="px-3 py-2.5 text-right font-semibold">
                                    Recyclable
                                </th>
                                <th className="px-3 py-2.5 text-right font-semibold">
                                    Non-Recyclable
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-border/70">
                            {data.map((center) => (
                                <tr
                                    key={center.centerId ?? "unassigned"}
                                    className="transition-colors hover:bg-emerald-50/30"
                                >
                                    <td className="px-3 py-3">
                                        <div className="flex items-center gap-2">
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                                <Building2 size={14} />
                                            </span>

                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold text-forest">
                                                    {center.centerName}
                                                </p>

                                                <span
                                                    className={`mt-0.5 inline-flex rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
                                                        center.isActive ===
                                                        null
                                                            ? "bg-slate-100 text-slate-600"
                                                            : center.isActive
                                                              ? "bg-emerald-50 text-emerald-700"
                                                              : "bg-amber-50 text-amber-700"
                                                    }`}
                                                >
                                                    {center.isActive === null
                                                        ? "Unassigned"
                                                        : center.isActive
                                                          ? "Active"
                                                          : "Inactive"}
                                                </span>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-3 py-3 text-right text-xs tabular-nums text-foreground">
                                        {center.totalRequests}
                                    </td>

                                    <td className="px-3 py-3 text-right text-xs font-semibold tabular-nums text-forest">
                                        {formatWeight(center.totalWeight)}
                                    </td>

                                    <td className="px-3 py-3 text-right text-xs tabular-nums text-emerald-700">
                                        {formatWeight(
                                            center.recyclableWeight
                                        )}
                                    </td>

                                    <td className="px-3 py-3 text-right text-xs tabular-nums text-amber-700">
                                        {formatWeight(
                                            center.nonRecyclableWeight
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </AdminChartCard>
    );
}
