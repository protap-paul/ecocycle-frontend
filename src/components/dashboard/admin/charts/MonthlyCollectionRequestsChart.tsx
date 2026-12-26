
"use client";

import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import AdminChartCard from "../AdminChartCard";
import ChartLoadingState from "./ChartLoadingState";

export type MonthlyCollectionData = {
    month: string;
    requests: number;
};

type MonthlyCollectionRequestsChartProps = {
    data: MonthlyCollectionData[];
    isLoading?: boolean;
};

export default function MonthlyCollectionRequestsChart({
    data,
    isLoading = false,
}: MonthlyCollectionRequestsChartProps) {
    const hasData = data.length > 0;

    return (
        <AdminChartCard
            title="Monthly Collection Requests"
            description="Track the number of collection requests submitted each month."
        >
            <div className="h-[300px] w-full">
                {isLoading ? (
                    <ChartLoadingState />
                ) : hasData ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{
                                top: 10,
                                right: 10,
                                left: -15,
                                bottom: 0,
                            }}
                        >
                            <defs>
                                <linearGradient
                                    id="requestBarGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#16A36A"
                                        stopOpacity={1}
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="#16A36A"
                                        stopOpacity={0.55}
                                    />
                                </linearGradient>
                            </defs>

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
                                allowDecimals={false}
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#7A8980", fontSize: 12 }}
                            />

                            <Tooltip
                                cursor={{ fill: "#16A36A", fillOpacity: 0.06 }}
                                contentStyle={{
                                    borderRadius: "12px",
                                    border: "1px solid #E8EEE9",
                                    boxShadow: "0 8px 24px rgba(18, 59, 42, 0.08)",
                                }}
                                formatter={(value) => [
                                    `${value ?? 0} requests`,
                                    "Collection Requests",
                                ]}
                            />

                            <Bar
                                dataKey="requests"
                                fill="url(#requestBarGradient)"
                                radius={[7, 7, 0, 0]}
                                maxBarSize={48}
                                animationDuration={900}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream/50 px-4 text-center">
                        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-mint text-forest">
                            <span className="text-xl font-bold">↗</span>
                        </div>

                        <p className="text-sm font-semibold text-forest">
                            No collection data available
                        </p>

                        <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                            Monthly collection statistics will appear here
                            once collection requests are recorded.
                        </p>
                    </div>
                )}
            </div>
        </AdminChartCard>
    );
}
