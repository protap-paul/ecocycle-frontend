"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    Plus,
    RefreshCw,
    Search,
    X,
} from "lucide-react";

import AdminRecyclingCentersHeader from "@/components/dashboard/admin/recycling-centers/AdminRecyclingCentersHeader";
import RecyclingCenterDetailsModal from "@/components/dashboard/admin/recycling-centers/RecyclingCenterDetailsModal";
import RecyclingCenterForm from "@/components/dashboard/admin/recycling-centers/RecyclingCenterForm";
import RecyclingCenterTable from "@/components/dashboard/admin/recycling-centers/RecyclingCenterTable";

import {
    createAdminRecyclingCenter,
    getAdminRecyclingCenters,
    updateAdminRecyclingCenter,
    updateAdminRecyclingCenterStatus,
} from "@/lib/api/admin-recycling-center";

import type {
    RecyclingCenter,
    RecyclingCenterPagination,
    RecyclingCenterStats,
    RecyclingCenterStatusFilter,
} from "@/types/recycling-center";

const PAGE_LIMIT = 10;

export default function AdminRecyclingCentersPage() {
    const [centers, setCenters] = useState<RecyclingCenter[]>([]);
    const [stats, setStats] = useState<RecyclingCenterStats | null>(null);
    const [pagination, setPagination] =
        useState<RecyclingCenterPagination | null>(null);

    const [searchInput, setSearchInput] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<RecyclingCenterStatusFilter>("all");
    const [page, setPage] = useState(1);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [busyCenterId, setBusyCenterId] = useState<string | null>(null);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingCenter, setEditingCenter] =
        useState<RecyclingCenter | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [viewingCenterId, setViewingCenterId] = useState<
        string | null
    >(null);

    // Debounce the search input before querying the API
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setSearchQuery(searchInput.trim());
            setPage(1);
        }, 400);

        return () => window.clearTimeout(timeout);
    }, [searchInput]);

    useEffect(() => {
        let isCancelled = false;

        const loadCenters = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminRecyclingCenters({
                    search: searchQuery,
                    status: statusFilter,
                    page,
                    limit: PAGE_LIMIT,
                });

                if (!isCancelled) {
                    setCenters(response.data);
                    setPagination(response.pagination);
                    setStats(response.stats);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load recycling centers."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadCenters();

        return () => {
            isCancelled = true;
        };
    }, [searchQuery, statusFilter, page, refreshKey]);

    // Auto-dismiss success feedback
    useEffect(() => {
        if (!successMessage) return;

        const timeout = window.setTimeout(() => {
            setSuccessMessage("");
        }, 5000);

        return () => window.clearTimeout(timeout);
    }, [successMessage]);

    useEffect(() => {
        if (!isCreateModalOpen && !editingCenter) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape" || isSubmitting) {
                return;
            }

            if (isCreateModalOpen) {
                setIsCreateModalOpen(false);
            } else if (editingCenter) {
                setEditingCenter(null);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isCreateModalOpen, editingCenter, isSubmitting]);

    const refresh = () => setRefreshKey((key) => key + 1);

    const handleCreate = async (payload: {
        name: string;
        address: string;
    }) => {
        setIsSubmitting(true);

        try {
            const response = await createAdminRecyclingCenter(payload);

            setIsCreateModalOpen(false);
            setSuccessMessage(
                response.message || "Recycling center created successfully."
            );
            setPage(1);
            refresh();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate = async (
        id: string,
        payload: { name: string; address: string }
    ) => {
        setIsSubmitting(true);

        try {
            const response = await updateAdminRecyclingCenter(id, payload);

            setCenters((current) =>
                current.map((center) =>
                    center.id === id ? response.data : center
                )
            );

            setEditingCenter(null);
            setSuccessMessage(
                response.message || "Recycling center updated successfully."
            );
            refresh();
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleToggleStatus = async (center: RecyclingCenter) => {
        const nextStatus = !center.isActive;
        const action = nextStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} "${center.name}"?` +
                (nextStatus
                    ? ""
                    : " It will no longer be selectable for new recycling records. Existing records keep their center reference.")
        );

        if (!confirmed) return;

        setBusyCenterId(center.id);
        setErrorMessage("");

        try {
            const response = await updateAdminRecyclingCenterStatus(
                center.id,
                nextStatus
            );

            setCenters((current) =>
                current.map((item) =>
                    item.id === center.id ? response.data : item
                )
            );

            setSuccessMessage(response.message);
            refresh();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : `Unable to ${action} this recycling center.`
            );
        } finally {
            setBusyCenterId(null);
        }
    };

    const handleEditFromDetails = (center: RecyclingCenter) => {
        setViewingCenterId(null);
        setEditingCenter(center);
    };

    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-[1600px] space-y-6">
            <AdminRecyclingCentersHeader />

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                    {
                        label: "Total Centers",
                        value: stats?.total ?? 0,
                        tone: "text-forest",
                    },
                    {
                        label: "Active",
                        value: stats?.active ?? 0,
                        tone: "text-emerald-700",
                    },
                    {
                        label: "Inactive",
                        value: stats?.inactive ?? 0,
                        tone: "text-amber-700",
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm"
                    >
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {item.label}
                        </p>
                        <p
                            className={`mt-2 text-2xl font-bold ${item.tone}`}
                        >
                            {item.value}
                        </p>
                    </div>
                ))}
            </section>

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
                        onClick={refresh}
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 transition-colors hover:text-red-900"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>
                </div>
            )}

            {successMessage && (
                <div
                    role="status"
                    className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
                >
                    <div className="flex items-start gap-2.5">
                        <CheckCircle2
                            size={19}
                            className="mt-0.5 shrink-0 text-emerald-600"
                        />
                        <p className="text-sm leading-6 text-emerald-800">
                            {successMessage}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSuccessMessage("")}
                        aria-label="Dismiss message"
                        className="shrink-0 rounded-md p-1 text-emerald-700 transition-colors hover:bg-emerald-100"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative">
                        <Search
                            size={15}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />

                        <input
                            type="search"
                            value={searchInput}
                            onChange={(event) =>
                                setSearchInput(event.target.value)
                            }
                            placeholder="Search by name or address..."
                            aria-label="Search recycling centers"
                            className="h-10 w-full rounded-xl border border-border bg-white pl-9 pr-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 sm:w-72"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) => {
                            setStatusFilter(
                                event.target
                                    .value as RecyclingCenterStatusFilter
                            );
                            setPage(1);
                        }}
                        aria-label="Filter by status"
                        className="h-10 rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                    >
                        <option value="all">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={refresh}
                        disabled={isLoading}
                        aria-label="Refresh centers"
                        className="flex size-10 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-forest disabled:opacity-50"
                    >
                        <RefreshCw
                            size={15}
                            className={isLoading ? "animate-spin" : ""}
                        />
                    </button>

                    <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                    >
                        <Plus size={16} />
                        Add Center
                    </button>
                </div>
            </div>

            {isLoading ? (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                    <LoaderCircle
                        size={32}
                        className="animate-spin text-emerald-600"
                    />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">
                        Loading recycling centers...
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    <RecyclingCenterTable
                        centers={centers}
                        onView={(center) =>
                            setViewingCenterId(center.id)
                        }
                        onEdit={setEditingCenter}
                        onToggleStatus={handleToggleStatus}
                        busyCenterId={busyCenterId}
                        hasActiveFilters={Boolean(
                            searchQuery || statusFilter !== "all"
                        )}
                    />

                    {pagination && pagination.totalPages > 1 && (
                        <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-muted-foreground">
                                Page{" "}
                                <span className="font-semibold text-forest">
                                    {pagination.page}
                                </span>{" "}
                                of {pagination.totalPages} ·{" "}
                                {pagination.total} centers
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(1, current - 1)
                                        )
                                    }
                                    disabled={!pagination.hasPreviousPage}
                                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <ChevronLeft size={14} />
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage(
                                            (current) => current + 1
                                        )
                                    }
                                    disabled={!pagination.hasNextPage}
                                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Next
                                    <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {isCreateModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isSubmitting
                        ) {
                            setIsCreateModalOpen(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Create recycling center"
                        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <RecyclingCenterForm
                            onSubmit={handleCreate}
                            onCancel={() => setIsCreateModalOpen(false)}
                            isSubmitting={isSubmitting}
                        />
                    </div>
                </div>
            )}

            {editingCenter && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isSubmitting
                        ) {
                            setEditingCenter(null);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Edit recycling center"
                        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <RecyclingCenterForm
                            key={editingCenter.id}
                            center={editingCenter}
                            onSubmit={(payload) =>
                                handleUpdate(editingCenter.id, payload)
                            }
                            onCancel={() => setEditingCenter(null)}
                            isSubmitting={isSubmitting}
                        />
                    </div>
                </div>
            )}

            {viewingCenterId && (
                <RecyclingCenterDetailsModal
                    centerId={viewingCenterId}
                    onClose={() => setViewingCenterId(null)}
                    onEdit={handleEditFromDetails}
                />
            )}

            <p className="flex items-start gap-2 rounded-xl border border-dashed border-border bg-white px-4 py-3 text-xs leading-5 text-muted-foreground">
                <Building2 size={14} className="mt-0.5 shrink-0 text-emerald-600" />
                Centers are never deleted. Deactivating one removes it from
                new Operator selections while every historical recycling
                record keeps its center id and name snapshot.
            </p>
            </div>
        </main>
    );
}
