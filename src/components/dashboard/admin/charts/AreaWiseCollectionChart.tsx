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

export type AreaWiseCollectionData = {
    areaId: string | null;
    areaName: string;
    city: string;
    requests: number;
    weight: number;
};

type AreaWiseCollectionChartProps = {
    data: AreaWiseCollectionData[];
    isLoading?: boolean;
};

const truncateLabel = (value: string): string =>
    value.length > 18 ? `${value.slice(0, 17)}…` : value;

export default function AreaWiseCollectionChart({
    data,
    isLoading = false,
}: AreaWiseCollectionChartProps) {
    const chartData = data.filter(
        (item) => Number.isFinite(item.weight) && item.weight >= 0
    );

    const hasData = chartData.some((item) => item.weight > 0);

    return (
        <AdminChartCard
            title="Area-Wise Collection"
            description="Collected waste weight grouped by the area snapshot saved on each request."
        >
            <div className="h-[320px] w-full">
                {isLoading ? (
                    <ChartLoadingState />
                ) : hasData ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            layout="vertical"
                            margin={{
                                top: 5,
                                right: 20,
                                left: 5,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid
                                stroke="#E8EEE9"
                                strokeDasharray="4 4"
                                horizontal={false}
                            />

                            <XAxis
                                type="number"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: "#7A8980", fontSize: 12 }}
                                tickFormatter={(value: number) =>
                                    `${value} kg`
                                }
                            />

                            <YAxis
                                type="category"
                                dataKey="areaName"
                                axisLine={false}
                                tickLine={false}
                                width={120}
                                tick={{ fill: "#7A8980", fontSize: 11 }}
                                tickFormatter={truncateLabel}
                            />

                            <Tooltip
                                cursor={{
                                    fill: "#16A36A",
                                    fillOpacity: 0.05,
                                }}
                                formatter={(value, _name, entry) => {
                                    const point = entry?.payload as
                                        | AreaWiseCollectionData
                                        | undefined;

                                    return [
                                        `${Number(value ?? 0).toLocaleString("en-BD")} kg · ${
                                            point?.requests ?? 0
                                        } request(s)`,
                                        point?.city
                                            ? `${point.areaName} (${point.city})`
                                            : (point?.areaName ?? "Area"),
                                    ];
                                }}
                                contentStyle={{
                                    borderRadius: "12px",
                                    border: "1px solid #E8EEE9",
                                    boxShadow:
                                        "0 8px 24px rgba(18, 59, 42, 0.08)",
                                }}
                            />

                            <Bar
                                dataKey="weight"
                                name="Collected Weight"
                                fill="#16A36A"
                                radius={[0, 6, 6, 0]}
                                maxBarSize={26}
                                animationDuration={900}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-cream/50 px-4 text-center">
                        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-mint text-forest">
                            <span className="text-xl font-bold">⌖</span>
                        </div>

                        <p className="text-sm font-semibold text-forest">
                            No area collection data yet
                        </p>

                        <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                            Area totals appear after collected requests are
                            recorded within the selected range.
                        </p>
                    </div>
                )}
            </div>
        </AdminChartCard>
    );
}
