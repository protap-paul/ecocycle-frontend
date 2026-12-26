"use client";

import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

import { getAdminDashboardCharts } from "@/lib/api/admin-dashboard";

import type { AdminDashboardCharts as AdminDashboardChartsData } from "@/types/admin-dashboard";

import MonthlyCollectionRequestsChart, {
    type MonthlyCollectionData,
} from "./charts/MonthlyCollectionRequestsChart";

import MonthlyRevenueChart, {
    type MonthlyRevenueData,
} from "./charts/MonthlyRevenueChart";

import WasteCategoryDistributionChart, {
    type WasteCategoryDistributionData,
} from "./charts/WasteCategoryDistributionChart";

import RecycledVsNonRecycledChart, {
    type RecyclingComparisonData,
} from "./charts/RecycledVsNonRecycledChart";

import RequestStatusDistributionChart, {
    type RequestStatusData,
} from "./charts/RequestStatusDistributionChart";

import AreaWiseCollectionChart, {
    type AreaWiseCollectionData,
} from "./charts/AreaWiseCollectionChart";

import RecyclingCenterPerformanceTable, {
    type RecyclingCenterPerformanceData,
} from "./charts/RecyclingCenterPerformanceTable";

const CHART_MONTHS = 12;

export default function AdminCharts() {
    const [charts, setCharts] =
        useState<AdminDashboardChartsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        const loadCharts = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminDashboardCharts(
                    CHART_MONTHS
                );

                if (!isCancelled) {
                    setCharts(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load dashboard charts."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadCharts();

        return () => {
            isCancelled = true;
        };
    }, [reloadKey]);

    const monthlyCollectionData: MonthlyCollectionData[] =
        charts?.monthlyCollectionRequests ?? [];

    const monthlyRevenueData: MonthlyRevenueData[] =
        charts?.monthlyRevenue ?? [];

    const wasteCategoryData: WasteCategoryDistributionData[] =
        charts?.wasteCategoryDistribution ?? [];

    const recyclingComparisonData: RecyclingComparisonData[] =
        charts?.recyclingComparison ?? [];

    const requestStatusData: RequestStatusData[] =
        charts?.requestStatusDistribution ?? [];

    const areaWiseData: AreaWiseCollectionData[] =
        charts?.areaWiseCollection ?? [];

    const centerPerformanceData: RecyclingCenterPerformanceData[] =
        charts?.recyclingCenterPerformance ?? [];

    return (
        <section className="space-y-5">
            <div>
                <h2 className="text-lg font-bold tracking-tight text-forest sm:text-xl">
                    Analytics & Insights
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                    Understand collection trends, revenue, waste
                    distribution, and request progress.
                </p>
            </div>

            {errorMessage && (
                <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-start gap-2.5">
                        <AlertCircle
                            size={19}
                            className="mt-0.5 shrink-0 text-red-600"
                        />

                        <p className="text-sm leading-6 text-red-700">
                            {errorMessage}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setReloadKey((key) => key + 1)}
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 transition-colors hover:text-red-900"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>
                </div>
            )}

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <MonthlyCollectionRequestsChart
                    data={monthlyCollectionData}
                    isLoading={isLoading}
                />

                <MonthlyRevenueChart
                    data={monthlyRevenueData}
                    isLoading={isLoading}
                />

                <WasteCategoryDistributionChart
                    data={wasteCategoryData}
                    isLoading={isLoading}
                />

                <RecycledVsNonRecycledChart
                    data={recyclingComparisonData}
                    isLoading={isLoading}
                />

                <AreaWiseCollectionChart
                    data={areaWiseData}
                    isLoading={isLoading}
                />

                <RequestStatusDistributionChart
                    data={requestStatusData}
                    isLoading={isLoading}
                />

                <RecyclingCenterPerformanceTable
                    data={centerPerformanceData}
                />
            </div>
        </section>
    );
}
