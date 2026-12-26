
"use client";

import {
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
} from "recharts";

import AdminChartCard from "../AdminChartCard";
import ChartLoadingState from "./ChartLoadingState";

export type WasteCategoryDistributionData = {
    category: string;
    weight: number;
};

type WasteCategoryDistributionChartProps = {
    data: WasteCategoryDistributionData[];
    isLoading?: boolean;
};

const CATEGORY_COLORS = [
    "#16A36A",
    "#3B82F6",
    "#E8A83E",
    "#8B5CF6",
    "#EC6B83",
    "#0D9488",
    "#64748B",
    "#D97706",
];

export default function WasteCategoryDistributionChart({
    data,
    isLoading = false,
}: WasteCategoryDistributionChartProps) {
    const chartData = data.filter(
        (item) =>
            Number.isFinite(item.weight) &&
            item.weight > 0
    );

    const hasData = chartData.length > 0;

    return (
        <AdminChartCard
            title="Waste Category Distribution"
            description="Explore collected waste across different categories by weight."
        >
            <div className="h-[320px] w-full">
                {isLoading ? (
                    <ChartLoadingState />
                ) : hasData ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                dataKey="weight"
                                nameKey="category"
                                cx="50%"
                                cy="45%"
                                innerRadius={65}
                                outerRadius={105}
                                paddingAngle={3}
                                stroke="none"
                                animationDuration={1000}
                            >
                                {chartData.map((entry, index) => (
                                    <Cell
                                        key={`${entry.category}-${index}`}
                                        fill={
                                            CATEGORY_COLORS[
                                            index % CATEGORY_COLORS.length
                                            ]
                                        }
                                    />
                                ))}
                            </Pie>

                            <Tooltip
                                formatter={(value) => [
                                    `${Number(value ?? 0).toLocaleString("en-BD")} kg`,
                                    "Collected Waste",
                                ]}
                                contentStyle={{
                                    borderRadius: "12px",
                                    border: "1px solid #E8EEE9",
                                    boxShadow:
                                        "0 8px 24px rgba(18, 59, 42, 0.08)",
                                }}
                            />

                            <Legend
                                verticalAlign="bottom"
                                align="center"
                                iconType="circle"
                                iconSize={8}
                                wrapperStyle={{
                                    fontSize: "12px",
                                    paddingTop: "12px",
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream/50 px-4 text-center">
                        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-mint text-forest">
                            <span className="text-xl font-bold">%</span>
                        </div>

                        <p className="text-sm font-semibold text-forest">
                            No category data available
                        </p>

                        <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                            Waste category distribution will appear here
                            after collection weights are recorded.
                        </p>
                    </div>
                )}
            </div>
        </AdminChartCard>
    );
}
