import { Clock3, Recycle, StickyNote } from "lucide-react";

import {
    formatDateTime,
    formatWeight,
} from "../customer/customer-request-utils";

import { buildRecyclingVisibilityViewModel } from "./recycling-visibility-utils";

import type { RecyclingVisibilityDetails } from "@/types/recycling";

type RecyclingVisibilitySummaryProps = {
    recycling: RecyclingVisibilityDetails | null;
};

function WeightValue({ value }: { value: number | null }) {
    return (
        <span className="tabular-nums">
            {value === null ? "Not recorded" : formatWeight(value)}
        </span>
    );
}

function SummaryTile({
    label,
    value,
}: {
    label: string;
    value: number | null;
}) {
    return (
        <div className="rounded-lg border border-emerald-100 bg-white p-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
            </p>

            <p className="mt-1 text-sm font-bold text-forest">
                <WeightValue value={value} />
            </p>
        </div>
    );
}

export default function RecyclingVisibilitySummary({
    recycling,
}: RecyclingVisibilitySummaryProps) {
    const viewModel = buildRecyclingVisibilityViewModel(recycling);

    if (viewModel.state === "pending") {
        return (
            <div className="min-w-0 rounded-xl border border-dashed border-border bg-cream/30 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Recycling Summary
                </p>

                <p className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground">
                    <Clock3 size={12} className="mt-0.5 shrink-0" />
                    Recycling information will appear here after the
                    Operator processes the collected waste.
                </p>
            </div>
        );
    }

    return (
        <div className="min-w-0 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                    <Recycle size={11} />
                    Recycling {viewModel.statusLabel}
                </p>

                {viewModel.processedAt && (
                    <p className="text-[11px] text-muted-foreground">
                        Processed{" "}
                        {formatDateTime(viewModel.processedAt)}
                    </p>
                )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <SummaryTile
                    label="Collected"
                    value={viewModel.totals?.actualWeight ?? null}
                />
                <SummaryTile
                    label="Recyclable"
                    value={viewModel.totals?.recyclableWeight ?? null}
                />
                <SummaryTile
                    label="Non-recyclable"
                    value={viewModel.totals?.nonRecyclableWeight ?? null}
                />
            </div>

            <div className="mt-3 overflow-x-auto rounded-lg border border-border/70 bg-white">
                <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                    <caption className="sr-only">
                        Recycling weights per waste category
                    </caption>

                    <thead>
                        <tr className="border-b border-border bg-cream/50 text-[10px] uppercase tracking-wider text-muted-foreground">
                            <th scope="col" className="px-3 py-2 font-semibold">
                                Category
                            </th>
                            <th scope="col" className="px-3 py-2 font-semibold">
                                Collected
                            </th>
                            <th scope="col" className="px-3 py-2 font-semibold">
                                Recyclable
                            </th>
                            <th scope="col" className="px-3 py-2 font-semibold">
                                Non-recyclable
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border/70">
                        {viewModel.rows.map((row) => (
                            <tr key={row.key}>
                                <td className="px-3 py-2.5 font-semibold text-forest">
                                    {row.name}
                                </td>
                                <td className="px-3 py-2.5 text-foreground">
                                    <WeightValue value={row.actualWeight} />
                                </td>
                                <td className="px-3 py-2.5 text-foreground">
                                    <WeightValue value={row.recyclableWeight} />
                                </td>
                                <td className="px-3 py-2.5 text-foreground">
                                    <WeightValue
                                        value={row.nonRecyclableWeight}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {(viewModel.notes || viewModel.centerName) && (
                <div className="mt-3 space-y-2">
                    {viewModel.centerName && (
                        <p className="flex items-start gap-1.5 text-xs leading-5 text-forest">
                            <Recycle
                                size={12}
                                className="mt-0.5 shrink-0 text-emerald-600"
                            />
                            Recycling center:{" "}
                            <span className="font-semibold">
                                {viewModel.centerName}
                            </span>
                        </p>
                    )}

                    {viewModel.notes && (
                        <div className="rounded-lg border border-border/70 bg-white p-2.5">
                            <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                <StickyNote size={11} />
                                Recycling Notes
                            </p>

                            <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-foreground">
                                {viewModel.notes}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
