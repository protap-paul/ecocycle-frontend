"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    Inbox,
    Leaf,
    LoaderCircle,
    Recycle,
    RefreshCw,
} from "lucide-react";

import RequestPagination from "@/components/dashboard/admin/requests/RequestPagination";

import { getOperatorRecyclingQueue } from "@/lib/api/operator-recycling";

import type {
    RecyclingPagination,
    RecyclingQueueItem,
    RecyclingQueueStage,
} from "@/types/recycling";

import RecyclingQueueCard from "./RecyclingQueueCard";
import {
    RECYCLING_STAGE_OPTIONS,
    getRecyclingStageLabel,
} from "./recycling-utils";

const PAGE_LIMIT = 9;

export default function OperatorRecyclingView() {
    const [stage, setStage] = useState<RecyclingQueueStage>("all");
    const [page, setPage] = useState(1);

    const [requests, setRequests] = useState<RecyclingQueueItem[]>([]);
    const [pagination, setPagination] =
        useState<RecyclingPagination | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    // AbortController + cancelled flag make sure an outdated stage/page
    // response can never overwrite the current one.
    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadQueue = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getOperatorRecyclingQueue(
                    { stage, page, limit: PAGE_LIMIT },
                    controller.signal
                );

                if (!isCancelled) {
                    setRequests(response.data);
                    setPagination(response.pagination);
                }
            } catch (error) {
                if (isCancelled) {
                    return;
                }

                if (
                    error instanceof DOMException &&
                    error.name === "AbortError"
                ) {
                    return;
                }

                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : "Unable to load the recycling queue."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadQueue();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [stage, page, reloadKey]);

    const handleStageChange = (nextStage: RecyclingQueueStage) => {
        setStage(nextStage);
        setPage(1);
    };

    const activeStage =
        RECYCLING_STAGE_OPTIONS.find(
            (option) => option.value === stage
        ) ?? RECYCLING_STAGE_OPTIONS[0];

    return (
        <div className="space-y-5">
            <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-[#F3FBF6] to-[#E5F5EB] p-6 shadow-sm sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border-[30px] border-emerald-900/[0.035]" />

                <div className="pointer-events-none absolute -bottom-20 right-1/4 size-48 rounded-full bg-emerald-400/[0.08] blur-3xl" />

                <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm">
                            <Leaf size={14} />
                            Operator Workspace
                        </div>

                        <h1 className="mt-4 text-2xl font-bold tracking-tight text-forest sm:text-3xl lg:text-4xl">
                            Waste Sorting & Recycling
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
                            Paid requests ready for sorting, saved records
                            still in progress, and finished recycling
                            records.
                        </p>
                    </div>

                    <div className="flex items-center gap-4 self-start rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm sm:self-auto">
                        <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                                {getRecyclingStageLabel(stage)} Queue
                            </p>

                            <p className="mt-1 text-3xl font-bold tracking-tight text-forest">
                                {isLoading && pagination === null
                                    ? "…"
                                    : (
                                          pagination?.total ?? 0
                                      ).toLocaleString("en-BD")}
                            </p>

                            <p className="text-[11px] text-muted-foreground">
                                collection requests
                            </p>
                        </div>

                        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-forest to-emerald text-white shadow-md shadow-emerald/15">
                            <Recycle size={28} strokeWidth={1.8} />
                        </div>
                    </div>
                </div>
            </section>

            <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:p-5 xl:flex-row xl:items-center xl:justify-between">
                <div className="min-w-0">
                    <div className="flex flex-wrap gap-2">
                        {RECYCLING_STAGE_OPTIONS.map((option) => {
                            const isActive = option.value === stage;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() =>
                                        handleStageChange(option.value)
                                    }
                                    aria-pressed={isActive}
                                    className={`inline-flex h-9 items-center rounded-lg px-3 text-xs font-semibold transition-colors ${
                                        isActive
                                            ? "bg-forest text-white shadow-sm"
                                            : "border border-border bg-white text-muted-foreground hover:bg-mint hover:text-forest"
                                    }`}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>

                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                        {activeStage?.description}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    disabled={isLoading}
                    aria-label="Refresh recycling queue"
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={isLoading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </section>

            {isLoading ? (
                <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                    <LoaderCircle
                        size={30}
                        className="animate-spin text-emerald-600"
                    />
                    <p className="mt-3 text-sm text-muted-foreground">
                        Loading recycling queue...
                    </p>
                </div>
            ) : errorMessage ? (
                <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-start gap-2.5">
                        <AlertCircle
                            size={20}
                            className="mt-0.5 shrink-0 text-red-600"
                        />
                        <div>
                            <p className="text-sm font-semibold text-red-800">
                                Recycling queue unavailable
                            </p>
                            <p className="mt-1 text-sm leading-6 text-red-700">
                                {errorMessage}
                            </p>
                        </div>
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
            ) : requests.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                        <Inbox size={26} />
                    </div>

                    <h2 className="mt-4 text-base font-bold text-forest">
                        Nothing in this stage
                    </h2>

                    <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                        {stage === "ready"
                            ? "There are no paid requests waiting for recycling right now."
                            : stage === "pending"
                              ? "No recycling record is currently in progress."
                              : stage === "processed"
                                ? "No recycling record has been processed yet."
                                : "No assigned requests are in the recycling workflow yet."}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    {requests.map((request, index) => (
                        <RecyclingQueueCard
                            key={request.id}
                            request={request}
                            index={index}
                        />
                    ))}
                </div>
            )}

            <RequestPagination
                pagination={pagination}
                onPageChange={setPage}
                isLoading={isLoading}
            />
        </div>
    );
}
