"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    LoaderCircle,
    RefreshCw,
    X,
} from "lucide-react";

import AdminOperatorsHeader from "@/components/dashboard/admin/operators/AdminOperatorsHeader";
import OperatorStats from "@/components/dashboard/admin/operators/OperatorStats";
import OperatorToolbar from "@/components/dashboard/admin/operators/OperatorToolbar";
import OperatorTable from "@/components/dashboard/admin/operators/OperatorTable";
import OperatorPagination from "@/components/dashboard/admin/operators/OperatorPagination";
import CreateOperatorForm from "@/components/dashboard/admin/operators/CreateOperatorForm";
import EditOperatorForm from "@/components/dashboard/admin/operators/EditOperatorForm";
import OperatorDetailsModal from "@/components/dashboard/admin/operators/OperatorDetailsModal";
import DeleteOperatorDialog from "@/components/dashboard/admin/operators/DeleteOperatorDialog";

import {
    createAdminOperator,
    deleteAdminOperator,
    getAdminOperators,
    updateAdminOperator,
    updateAdminOperatorStatus,
} from "@/lib/api/admin-operator";

import { useOpenDetailsFromQuery } from "@/lib/hooks/use-open-details";

import type {
    CreateOperatorInput,
    Operator,
    OperatorPagination as OperatorPaginationData,
    OperatorSortBy,
    OperatorStats as OperatorStatsData,
    OperatorStatusFilter,
    SortOrder,
    UpdateOperatorInput,
} from "@/types/operator";

const PAGE_LIMIT = 10;

export default function AdminOperatorsPage() {
    const [operators, setOperators] = useState<Operator[]>([]);
    const [stats, setStats] = useState<OperatorStatsData | null>(null);
    const [pagination, setPagination] =
        useState<OperatorPaginationData | null>(null);

    const [searchInput, setSearchInput] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] =
        useState<OperatorStatusFilter>("all");
    const [sortBy, setSortBy] = useState<OperatorSortBy>("createdAt");
    const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
    const [page, setPage] = useState(1);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [busyOperatorId, setBusyOperatorId] = useState<string | null>(
        null
    );

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    const [editingOperator, setEditingOperator] =
        useState<Operator | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);

    const [viewingOperatorId, setViewingOperatorId] = useState<
        string | null
    >(null);

    useOpenDetailsFromQuery("operator", setViewingOperatorId);

    const [deletingOperator, setDeletingOperator] =
        useState<Operator | null>(null);

    // Debounce the search input before querying the API
    useEffect(() => {
        const timeout = window.setTimeout(() => {
            setSearchQuery(searchInput.trim());
            setPage(1);
        }, 400);

        return () => window.clearTimeout(timeout);
    }, [searchInput]);

    // Load operators whenever the query state changes
    useEffect(() => {
        let isCancelled = false;

        const loadOperators = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminOperators({
                    search: searchQuery,
                    status: statusFilter,
                    sortBy,
                    sortOrder,
                    page,
                    limit: PAGE_LIMIT,
                });

                if (!isCancelled) {
                    setOperators(response.data);
                    setPagination(response.pagination);
                    setStats(response.stats);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load operators."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadOperators();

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
        if (!isCreateModalOpen && !editingOperator) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") {
                return;
            }

            if (isCreateModalOpen && !isCreating) {
                setIsCreateModalOpen(false);
            } else if (editingOperator && !isUpdating) {
                setEditingOperator(null);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isCreateModalOpen, isCreating, editingOperator, isUpdating]);

    const refresh = () => setRefreshKey((key) => key + 1);

    const sortValue = `${sortBy}:${sortOrder}`;

    const handleSortChange = (value: string) => {
        const [nextSortBy, nextSortOrder] = value.split(":");

        if (
            nextSortBy === "createdAt" ||
            nextSortBy === "name" ||
            nextSortBy === "email"
        ) {
            setSortBy(nextSortBy);
        }

        if (nextSortOrder === "asc" || nextSortOrder === "desc") {
            setSortOrder(nextSortOrder);
        }

        setPage(1);
    };

    const handleCreateOperator = async (
        payload: CreateOperatorInput
    ) => {
        setIsCreating(true);

        try {
            const response = await createAdminOperator(payload);

            setIsCreateModalOpen(false);
            setSuccessMessage(
                response.message || "Operator account created successfully."
            );
            setPage(1);
            refresh();
        } finally {
            setIsCreating(false);
        }
    };

    const handleUpdateOperator = async (
        id: string,
        payload: UpdateOperatorInput
    ) => {
        setIsUpdating(true);

        try {
            const response = await updateAdminOperator(id, payload);

            setOperators((current) =>
                current.map((operator) =>
                    operator.id === id ? response.data : operator
                )
            );

            setEditingOperator(null);
            setSuccessMessage(
                response.message || "Operator updated successfully."
            );
            refresh();
        } finally {
            setIsUpdating(false);
        }
    };

    const handleToggleStatus = async (operator: Operator) => {
        const nextStatus = !operator.isActive;
        const action = nextStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} "${operator.name}"?` +
                (nextStatus
                    ? ""
                    : " Their active sessions will be revoked immediately.")
        );

        if (!confirmed) return;

        setBusyOperatorId(operator.id);
        setErrorMessage("");

        try {
            const response = await updateAdminOperatorStatus(
                operator.id,
                nextStatus
            );

            setOperators((current) =>
                current.map((item) =>
                    item.id === operator.id ? response.data : item
                )
            );

            setSuccessMessage(response.message);
            refresh();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : `Unable to ${action} this operator.`
            );
        } finally {
            setBusyOperatorId(null);
        }
    };

    const handleDeleteOperator = async (operator: Operator) => {
        const response = await deleteAdminOperator(operator.id);

        setDeletingOperator(null);
        setSuccessMessage(
            response.message || "Operator deleted successfully."
        );
        refresh();
    };

    const handleEditFromDetails = (operator: Operator) => {
        setViewingOperatorId(null);
        setEditingOperator(operator);
    };

    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-[1600px] space-y-6">
            <AdminOperatorsHeader />

            <OperatorStats stats={stats} />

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

            <OperatorToolbar
                searchQuery={searchInput}
                onSearchChange={setSearchInput}
                statusFilter={statusFilter}
                onStatusChange={(value) => {
                    setStatusFilter(value);
                    setPage(1);
                }}
                sortValue={sortValue}
                onSortChange={handleSortChange}
                onAddOperator={() => setIsCreateModalOpen(true)}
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
                        Loading operators...
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    <OperatorTable
                        operators={operators}
                        onView={(operator) =>
                            setViewingOperatorId(operator.id)
                        }
                        onEdit={setEditingOperator}
                        onToggleStatus={handleToggleStatus}
                        onDelete={setDeletingOperator}
                        busyOperatorId={busyOperatorId}
                        hasActiveFilters={Boolean(
                            searchQuery || statusFilter !== "all"
                        )}
                    />

                    <OperatorPagination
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
                        aria-label="Create operator account"
                        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <CreateOperatorForm
                            onSubmit={handleCreateOperator}
                            onCancel={() => setIsCreateModalOpen(false)}
                            isSubmitting={isCreating}
                        />
                    </div>
                </div>
            )}

            {editingOperator && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isUpdating
                        ) {
                            setEditingOperator(null);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Edit operator account"
                        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <EditOperatorForm
                            key={editingOperator.id}
                            operator={editingOperator}
                            onSubmit={handleUpdateOperator}
                            onCancel={() => setEditingOperator(null)}
                            isSubmitting={isUpdating}
                        />
                    </div>
                </div>
            )}

            {viewingOperatorId && (
                <OperatorDetailsModal
                    operatorId={viewingOperatorId}
                    onClose={() => setViewingOperatorId(null)}
                    onEdit={handleEditFromDetails}
                />
            )}

            {deletingOperator && (
                <DeleteOperatorDialog
                    operator={deletingOperator}
                    onConfirm={handleDeleteOperator}
                    onCancel={() => setDeletingOperator(null)}
                />
            )}
            </div>
        </main>
    );
}
