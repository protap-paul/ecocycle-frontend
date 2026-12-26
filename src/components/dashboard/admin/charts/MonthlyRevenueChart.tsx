
"use client";

import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import AdminChartCard from "../AdminChartCard";
import ChartLoadingState from "./ChartLoadingState";

export type MonthlyRevenueData = {
    month: string;
    revenue: number;
};

type MonthlyRevenueChartProps = {
    data: MonthlyRevenueData[];
    isLoading?: boolean;
};

const formatCurrency = (value: number) =>
    `৳${new Intl.NumberFormat("en-BD").format(value)}`;

export default function MonthlyRevenueChart({
    data,
    isLoading = false,
}: MonthlyRevenueChartProps) {
    const hasData = data.length > 0;

    return (
        <AdminChartCard
            title="Monthly Revenue"
            description="Track successfully collected payment revenue month by month."
        >
            <div className="h-[300px] w-full">
                {isLoading ? (
                    <ChartLoadingState />
                ) : hasData ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={data}
                            margin={{
                                top: 10,
                                right: 10,
                                left: 5,
                                bottom: 0,
                            }}
                        >
                            <defs>
                                <linearGradient
                                    id="revenueGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#16A36A"
                                        stopOpacity={0.28}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="#16A36A"
                                        stopOpacity={0.01}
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
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#7A8980", fontSize: 12 }}
                                tickFormatter={(value: number) =>
                                    value >= 1000
                                        ? `৳${value / 1000}k`
                                        : `৳${value}`
                                }
                            />

                            <Tooltip
                                cursor={{
                                    stroke: "#16A36A",
                                    strokeDasharray: "4 4",
                                }}
                                contentStyle={{
                                    borderRadius: "12px",
                                    border: "1px solid #E8EEE9",
                                    boxShadow:
                                        "0 8px 24px rgba(18, 59, 42, 0.08)",
                                }}
                                formatter={(value) => [
                                    formatCurrency(Number(value ?? 0)),
                                    "Revenue",
                                ]}
                            />

                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#16A36A"
                                strokeWidth={3}
                                fill="url(#revenueGradient)"
                                activeDot={{
                                    r: 6,
                                    fill: "#16A36A",
                                    stroke: "#FFFFFF",
                                    strokeWidth: 3,
                                }}
                                animationDuration={1000}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream/50 px-4 text-center">
                        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-mint text-forest">
                            <span className="text-xl font-bold">৳</span>
                        </div>

                        <p className="text-sm font-semibold text-forest">
                            No revenue data available
                        </p>

                        <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                            Monthly revenue statistics will appear here
                            after successful payments are recorded.
                        </p>
                    </div>
                )}
            </div>
        </AdminChartCard>
    );
}
