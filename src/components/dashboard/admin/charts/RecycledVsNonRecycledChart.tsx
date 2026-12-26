"use client";

import {
    Bar,
    CartesianGrid,
    ComposedChart,
    Legend,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import AdminChartCard from "../AdminChartCard";
import ChartLoadingState from "./ChartLoadingState";

export type RecyclingComparisonData = {
    month: string;
    collected: number;
    recycled: number;
    nonRecycled: number;
};

type RecycledVsNonRecycledChartProps = {
    data: RecyclingComparisonData[];
    isLoading?: boolean;
};

const SERIES_LABELS: Record<string, string> = {
    collected: "Collected Waste",
    recycled: "Recycled Waste",
    nonRecycled: "Non-Recyclable Waste",
};

export default function RecycledVsNonRecycledChart({
    data,
    isLoading = false,
}: RecycledVsNonRecycledChartProps) {
    const chartData = data.filter(
        (item) =>
            Number.isFinite(item.collected) &&
            Number.isFinite(item.recycled) &&
            Number.isFinite(item.nonRecycled) &&
            item.collected >= 0 &&
            item.recycled >= 0 &&
            item.nonRecycled >= 0
    );

    const hasData = chartData.some(
        (item) =>
            item.collected + item.recycled + item.nonRecycled > 0
    );

    return (
        <AdminChartCard
            title="Recycled vs Non-Recycled Waste"
            description="Processed recycling split per month, with collected weight shown separately."
        >
            <div className="h-[320px] w-full">
                {isLoading ? (
                    <ChartLoadingState />
                ) : hasData ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                            data={chartData}
                            margin={{
                                top: 10,
                                right: 10,
                                left: -15,
                                bottom: 0,
                            }}
                        >
                            <CartesianGrid
                                stroke="#E8EEE9"
                                strokeDasharray="4 4"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="month"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#7A8980", fontSize: 12 }}
                                dy={10}
                            />

                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#7A8980", fontSize: 12 }}
                                tickFormatter={(value: number) => `${value} kg`}
                            />

                            <Tooltip
                                cursor={{
                                    fill: "#16A36A",
                                    fillOpacity: 0.05,
                                }}
                                formatter={(value, name) => [
                                    `${Number(value ?? 0).toLocaleString("en-BD")} kg`,
                                    SERIES_LABELS[String(name)] ?? String(name),
                                ]}
                                contentStyle={{
                                    borderRadius: "12px",
                                    border: "1px solid #E8EEE9",
                                    boxShadow:
                                        "0 8px 24px rgba(18, 59, 42, 0.08)",
                                }}
                            />

                            <Legend
                                verticalAlign="top"
                                align="right"
                                iconType="circle"
                                iconSize={8}
                                wrapperStyle={{
                                    fontSize: "12px",
                                    paddingBottom: "18px",
                                }}
                            />

                            <Bar
                                dataKey="recycled"
                                name="Recycled Waste"
                                stackId="waste"
                                fill="#16A36A"
                                radius={[0, 0, 0, 0]}
                                maxBarSize={42}
                                animationDuration={900}
                            />

                            <Bar
                                dataKey="nonRecycled"
                                name="Non-Recyclable Waste"
                                stackId="waste"
                                fill="#E8A83E"
                                radius={[6, 6, 0, 0]}
                                maxBarSize={42}
                                animationDuration={900}
                            />

                            <Line
                                type="monotone"
                                dataKey="collected"
                                name="Collected Waste"
                                stroke="#123B2A"
                                strokeWidth={2}
                                strokeDasharray="5 4"
                                dot={{ r: 3, fill: "#123B2A" }}
                                animationDuration={900}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream/50 px-4 text-center">
                        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-mint text-forest">
                            <span className="text-xl font-bold">↔</span>
                        </div>

                        <p className="text-sm font-semibold text-forest">
                            No recycling data available
                        </p>

                        <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                            Recycling comparisons will appear here after
                            operators record waste processing results.
                        </p>
                    </div>
                )}
            </div>
        </AdminChartCard>
    );
}
