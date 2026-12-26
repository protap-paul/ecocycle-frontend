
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

export type RequestStatusData = {
    status:
    | "REQUESTED"
    | "APPROVED"
    | "SCHEDULED"
    | "COLLECTED"
    | "AWAITING_PAYMENT"
    | "PAID"
    | "COMPLETED"
    | "REJECTED"
    | "CANCELLED";
    count: number;
};

type RequestStatusDistributionChartProps = {
    data: RequestStatusData[];
    isLoading?: boolean;
};

const STATUS_COLORS: Record<RequestStatusData["status"], string> = {
    REQUESTED: "#E8A83E",
    APPROVED: "#3B82F6",
    SCHEDULED: "#8B5CF6",
    COLLECTED: "#0D9488",
    AWAITING_PAYMENT: "#F97316",
    PAID: "#16A36A",
    COMPLETED: "#15803D",
    REJECTED: "#E05252",
    CANCELLED: "#94A3B8",
};

const formatStatus = (status: string) =>
    status
        .split("_")
        .map(
            (word) =>
                word.charAt(0) + word.slice(1).toLowerCase()
        )
        .join(" ");

export default function RequestStatusDistributionChart({
    data,
    isLoading = false,
}: RequestStatusDistributionChartProps) {
    const chartData = data.filter(
        (item) =>
            Number.isFinite(item.count) &&
            item.count > 0
    );

    const hasData = chartData.length > 0;

    const totalRequests = chartData.reduce(
        (total, item) => total + item.count,
        0
    );

    return (
        <AdminChartCard
            title="Collection Request Status"
            description="Monitor the distribution of requests across the collection workflow."
        >
            <div className="h-[340px] w-full">
                {isLoading ? (
                    <ChartLoadingState />
                ) : hasData ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData}
                                dataKey="count"
                                nameKey="status"
                                cx="50%"
                                cy="45%"
                                innerRadius={65}
                                outerRadius={105}
                                paddingAngle={2}
                                stroke="none"
                                animationDuration={1000}
                            >
                                {chartData.map((entry) => (
                                    <Cell
                                        key={entry.status}
                                        fill={STATUS_COLORS[entry.status]}
                                    />
                                ))}
                            </Pie>

                            <Tooltip
                                formatter={(value, name) => [
                                    `${Number(value ?? 0).toLocaleString("en-BD")} requests`,
                                    formatStatus(String(name ?? "")),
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
                                formatter={(value) => formatStatus(String(value))}
                                wrapperStyle={{
                                    fontSize: "11px",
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
                            No request status data available
                        </p>

                        <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                            Request status distribution will appear here
                            after customers submit collection requests.
                        </p>
                    </div>
                )}
            </div>

            {hasData && (
                <div className="mt-2 border-t border-border/60 pt-4">
                    <p className="text-xs text-muted-foreground">
                        Total tracked requests
                    </p>

                    <p className="mt-1 text-xl font-bold text-forest">
                        {totalRequests.toLocaleString("en-BD")}
                    </p>
                </div>
            )}
        </AdminChartCard>
    );
}
