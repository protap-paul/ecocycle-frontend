"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    LoaderCircle,
    RefreshCw,
    X,
} from "lucide-react";

import AdminAreasHeader from "@/components/dashboard/admin/areas/AdminAreasHeader";
import AreaStats from "@/components/dashboard/admin/areas/AreaStats";
import AreaToolbar from "@/components/dashboard/admin/areas/AreaToolbar";
import AreaTable from "@/components/dashboard/admin/areas/AreaTable";
import AreaPagination from "@/components/dashboard/admin/areas/AreaPagination";
import CreateAreaForm from "@/components/dashboard/admin/areas/CreateAreaForm";
import EditAreaForm from "@/components/dashboard/admin/areas/EditAreaForm";
import AreaDetailsModal from "@/components/dashboard/admin/areas/AreaDetailsModal";
import DeleteAreaDialog from "@/components/dashboard/admin/areas/DeleteAreaDialog";

import {
    createAdminServiceArea,
    deleteAdminServiceArea,
    getAdminServiceAreas,
    updateAdminServiceArea,
    updateAdminServiceAreaStatus,
} from "@/lib/api/admin-service-area";

import { useOpenDetailsFromQuery } from "@/lib/hooks/use-open-details";

import type {
    CreateServiceAreaInput,
    ServiceArea,
    ServiceAreaPagination as ServiceAreaPaginationData,
    ServiceAreaSortBy,
    ServiceAreaSortOrder,
    ServiceAreaStats as ServiceAreaStatsData,
    ServiceAreaStatusFilter,
    UpdateServiceAreaInput,
} from "@/types/service-area";

const PAGE_LIMIT = 10;

export default function AdminAreasPage() {
    const [areas, setAreas] = useState<ServiceArea[]>([]);
    const [stats, setStats] = useState<ServiceAreaStatsData | null>(null);
    const [pagination, setPagination] =
        useState<ServiceAreaPaginationData | null>(null);

    const [searchInput, setSearchInput] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<ServiceAreaStatusFilter>("all");
    const [sortBy, setSortBy] = useState<ServiceAreaSortBy>("createdAt");
    const [sortOrder, setSortOrder] =
        useState<ServiceAreaSortOrder>("desc");
    const [page, setPage] = useState(1);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [busyAreaId, setBusyAreaId] = useState<string | null>(null);

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    const [editingArea, setEditingArea] = useState<ServiceArea | null>(
        null
    );
    const [isUpdating, setIsUpdating] = useState(false);

    const [viewingAreaId, setViewingAreaId] = useState<string | null>(
        null
    );

    useOpenDetailsFromQuery("area", setViewingAreaId);

    const [deletingArea, setDeletingArea] =
        useState<ServiceArea | null>(null);

    // Debounce the search input before querying the API
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setSearchQuery(searchInput.trim());
            setPage(1);
        }, 400);

        return () => window.clearTimeout(timeout);
    }, [searchInput]);

    // Load areas whenever the query state changes
    useEffect(() => {
        let isCancelled = false;

        const loadAreas = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminServiceAreas({
                    search: searchQuery,
                    status: statusFilter,
                    sortBy,
                    sortOrder,
                    page,
                    limit: PAGE_LIMIT,
                });

                if (!isCancelled) {
                    setAreas(response.data);
                    setPagination(response.pagination);
                    setStats(response.stats);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load service areas."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadAreas();

        return () => {
            isCancelled = true;
        };
    }, [searchQuery, statusFilter, sortBy, sortOrder, page, refreshKey]);

    // Auto-dismiss success feedback
    useEffect(() => {
        if (!successMessage) return;

        const timeout = window.setTimeout(() => {
            setSuccessMessage("");
        }, 5000);

        return () => window.clearTimeout(timeout);
    }, [successMessage]);

    useEffect(() => {
        if (!isCreateModalOpen && !editingArea) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") {
                return;
            }

            if (isCreateModalOpen && !isCreating) {
                setIsCreateModalOpen(false);
            } else if (editingArea && !isUpdating) {
                setEditingArea(null);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isCreateModalOpen, isCreating, editingArea, isUpdating]);

    const refresh = () => setRefreshKey((key) => key + 1);

    const sortValue = `${sortBy}:${sortOrder}`;

    const handleSortChange = (value: string) => {
        const [nextSortBy, nextSortOrder] = value.split(":");

        if (
            nextSortBy === "createdAt" ||
            nextSortBy === "name" ||
            nextSortBy === "city"
        ) {
            setSortBy(nextSortBy);
        }

        if (nextSortOrder === "asc" || nextSortOrder === "desc") {
            setSortOrder(nextSortOrder);
        }

        setPage(1);
    };

    const handleCreateArea = async (payload: CreateServiceAreaInput) => {
        setIsCreating(true);

        try {
            const response = await createAdminServiceArea(payload);

            setIsCreateModalOpen(false);
            setSuccessMessage(
                response.message || "Service area created successfully."
            );
            setPage(1);
            refresh();
        } finally {
            setIsCreating(false);
        }
    };

    const handleUpdateArea = async (
        id: string,
        payload: UpdateServiceAreaInput
    ) => {
        setIsUpdating(true);

        try {
            const response = await updateAdminServiceArea(id, payload);

            setAreas((current) =>
                current.map((area) =>
                    area.id === id ? response.data : area
                )
            );

            setEditingArea(null);
            setSuccessMessage(
                response.message || "Service area updated successfully."
            );
            refresh();
        } finally {
            setIsUpdating(false);
        }
    };

    const handleToggleStatus = async (area: ServiceArea) => {
        const nextStatus = !area.isActive;
        const action = nextStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} "${area.name}" (${area.city})?` +
                (nextStatus
                    ? ""
                    : " It will no longer be selectable for new collection requests.")
        );

        if (!confirmed) return;

        setBusyAreaId(area.id);
        setErrorMessage("");

        try {
            const response = await updateAdminServiceAreaStatus(
                area.id,
                nextStatus
            );

            setAreas((current) =>
                current.map((item) =>
                    item.id === area.id ? response.data : item
                )
            );

            setSuccessMessage(response.message);
            refresh();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : `Unable to ${action} this service area.`
            );
        } finally {
            setBusyAreaId(null);
        }
    };

    const handleDeleteArea = async (area: ServiceArea) => {
        const response = await deleteAdminServiceArea(area.id);

        setDeletingArea(null);
        setSuccessMessage(
            response.message || "Service area deleted successfully."
        );
        refresh();
    };

    const handleEditFromDetails = (area: ServiceArea) => {
        setViewingAreaId(null);
        setEditingArea(area);
    };

    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-[1600px] space-y-6">
            <AdminAreasHeader />

            <AreaStats stats={stats} />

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

            <AreaToolbar
                searchQuery={searchInput}
                onSearchChange={setSearchInput}
                statusFilter={statusFilter}
                onStatusChange={(value) => {
                    setStatusFilter(value);
                    setPage(1);
                }}
                sortValue={sortValue}
                onSortChange={handleSortChange}
                onAddArea={() => setIsCreateModalOpen(true)}
                onRefresh={refresh}
                isLoading={isLoading}
            />

            {isLoading ? (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                    <LoaderCircle
                        size={32}
                        className="animate-spin text-emerald-600"
                    />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">
                        Loading service areas...
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    <AreaTable
                        areas={areas}
                        onView={(area) => setViewingAreaId(area.id)}
                        onEdit={setEditingArea}
                        onToggleStatus={handleToggleStatus}
                        onDelete={setDeletingArea}
                        busyAreaId={busyAreaId}
                        hasActiveFilters={Boolean(
                            searchQuery || statusFilter !== "all"
                        )}
                    />

                    <AreaPagination
                        pagination={pagination}
                        onPageChange={setPage}
                        isLoading={isLoading}
                    />
                </div>
            )}

            {isCreateModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isCreating
                        ) {
                            setIsCreateModalOpen(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Create service area"
                        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <CreateAreaForm
                            onSubmit={handleCreateArea}
                            onCancel={() => setIsCreateModalOpen(false)}
                            isSubmitting={isCreating}
                        />
                    </div>
                </div>
            )}

            {editingArea && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isUpdating
                        ) {
                            setEditingArea(null);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Edit service area"
                        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <EditAreaForm
                            key={editingArea.id}
                            area={editingArea}
                            onSubmit={handleUpdateArea}
                            onCancel={() => setEditingArea(null)}
                            isSubmitting={isUpdating}
                        />
                    </div>
                </div>
            )}

            {viewingAreaId && (
                <AreaDetailsModal
                    areaId={viewingAreaId}
                    onClose={() => setViewingAreaId(null)}
                    onEdit={handleEditFromDetails}
                />
            )}

            {deletingArea && (
                <DeleteAreaDialog
                    area={deletingArea}
                    onConfirm={handleDeleteArea}
                    onCancel={() => setDeletingArea(null)}
                />
            )}
            </div>
        </main>
    );
}
