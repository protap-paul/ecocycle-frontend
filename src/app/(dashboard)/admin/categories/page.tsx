"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    LoaderCircle,
    RefreshCw,
    X,
} from "lucide-react";

import AdminCategoriesHeader from "@/components/dashboard/admin/categories/AdminCategoriesHeader";
import CategoryStats from "@/components/dashboard/admin/categories/CategoryStats";
import CategoryToolbar from "@/components/dashboard/admin/categories/CategoryToolbar";
import CategoryTable from "@/components/dashboard/admin/categories/CategoryTable";
import CategoryPagination from "@/components/dashboard/admin/categories/CategoryPagination";
import CategoryForm from "@/components/dashboard/admin/categories/CategoryForm";
import EditCategoryForm from "@/components/dashboard/admin/categories/EditCategoryForm";
import CategoryDetailsModal from "@/components/dashboard/admin/categories/CategoryDetailsModal";
import DeleteCategoryDialog from "@/components/dashboard/admin/categories/DeleteCategoryDialog";

import {
    createAdminCategory,
    deleteAdminCategory,
    getAdminCategories,
    updateAdminCategory,
    updateAdminCategoryStatus,
} from "@/lib/api/admin-waste-category";

import { useOpenDetailsFromQuery } from "@/lib/hooks/use-open-details";

import type {
    AdminWasteCategory,
    CreateWasteCategoryInput,
    UpdateWasteCategoryInput,
} from "@/types/waste-category";

type StatusFilter = "all" | "active" | "inactive";

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

export default function AdminCategoriesPage() {
    const [categories, setCategories] = useState<AdminWasteCategory[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [updatingCategoryId, setUpdatingCategoryId] = useState<string | null>(
        null
    );
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    const [editingCategory, setEditingCategory] =
        useState<AdminWasteCategory | null>(null);

    const [isUpdating, setIsUpdating] = useState(false);

    const [viewingCategoryId, setViewingCategoryId] = useState<string | null>(
        null
    );

    useOpenDetailsFromQuery("category", setViewingCategoryId);

    const [deletingCategory, setDeletingCategory] =
        useState<AdminWasteCategory | null>(null);

    const [successMessage, setSuccessMessage] = useState("");

    const fetchCategories = useCallback(async () => {
        try {
            setErrorMessage("");

            const response = await getAdminCategories();
            setCategories(response.data);
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to load waste categories."
            );
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        let isCancelled = false;

        const loadCategories = async () => {
            try {
                const response = await getAdminCategories();

                if (!isCancelled) {
                    setCategories(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load waste categories."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadCategories();

        return () => {
            isCancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!successMessage) return;

        const timeout = window.setTimeout(() => {
            setSuccessMessage("");
        }, 5000);

        return () => window.clearTimeout(timeout);
    }, [successMessage]);

    useEffect(() => {
        if (!isCreateModalOpen && !editingCategory) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") {
                return;
            }

            if (isCreateModalOpen && !isCreating) {
                setIsCreateModalOpen(false);
            } else if (editingCategory && !isUpdating) {
                setEditingCategory(null);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isCreateModalOpen, isCreating, editingCategory, isUpdating]);

    const filteredCategories = useMemo(() => {
        const normalizedQuery = searchQuery.trim().toLowerCase();

        return categories.filter((category) => {
            const matchesSearch =
                !normalizedQuery ||
                category.name.toLowerCase().includes(normalizedQuery) ||
                category.description.toLowerCase().includes(normalizedQuery) ||
                category.acceptedWaste.some((waste) =>
                    waste.toLowerCase().includes(normalizedQuery)
                );

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && category.isActive) ||
                (statusFilter === "inactive" && !category.isActive);

            return matchesSearch && matchesStatus;
        });
    }, [categories, searchQuery, statusFilter]);

    const totalFilteredCategories = filteredCategories.length;

    const totalPages = Math.max(
        1,
        Math.ceil(totalFilteredCategories / pageSize)
    );

    // Clamp for rendering so a deletion on the last page never shows an
    // empty page for one frame.
    const effectivePage = Math.min(currentPage, totalPages);

    const paginatedCategories = useMemo(() => {
        const start = (effectivePage - 1) * pageSize;

        return filteredCategories.slice(start, start + pageSize);
    }, [filteredCategories, effectivePage, pageSize]);

    // `effectivePage` clamps an out-of-range page after a deletion or a
    // filter change, so the UI never renders an empty page. Search, filter
    // and page-size changes reset the stored page explicitly.

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleStatusChange = (value: StatusFilter) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (value: number) => {
        setPageSize(value);
        setCurrentPage(1);
    };

    const handleCreateCategory = async (
        payload: CreateWasteCategoryInput
    ) => {
        setIsCreating(true);
        setErrorMessage("");

        try {
            const response = await createAdminCategory(payload);

            setCategories((currentCategories) => [
                response.data,
                ...currentCategories,
            ]);

            // The new category is prepended, so show it on the first page.
            setCurrentPage(1);
            setIsCreateModalOpen(false);
        } catch (error) {
            throw error instanceof Error
                ? error
                : new Error("Unable to create category.");
        } finally {
            setIsCreating(false);
        }
    };

    const handleUpdateCategory = async (
        id: string,
        payload: UpdateWasteCategoryInput
    ) => {
        setIsUpdating(true);
        setErrorMessage("");

        try {
            const response = await updateAdminCategory(id, payload);

            setCategories((currentCategories) =>
                currentCategories.map((category) =>
                    category._id === id ? response.data : category
                )
            );

            setEditingCategory(null);
        } catch (error) {
            throw error instanceof Error
                ? error
                : new Error("Unable to update category.");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleToggleStatus = async (category: AdminWasteCategory) => {
        const nextStatus = !category.isActive;
        const action = nextStatus ? "activate" : "deactivate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} "${category.name}"?`
        );

        if (!confirmed) return;

        setUpdatingCategoryId(category._id);
        setErrorMessage("");

        try {
            const response = await updateAdminCategoryStatus(
                category._id,
                nextStatus
            );

            setCategories((currentCategories) =>
                currentCategories.map((item) =>
                    item._id === category._id ? response.data : item
                )
            );
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : `Unable to ${action} this category.`
            );
        } finally {
            setUpdatingCategoryId(null);
        }
    };

    const handleDeleteCategory = async (category: AdminWasteCategory) => {
        const response = await deleteAdminCategory(category._id);

        setCategories((currentCategories) =>
            currentCategories.filter((item) => item._id !== category._id)
        );

        setDeletingCategory(null);

        setSuccessMessage(
            response.message || `"${category.name}" was deleted successfully.`
        );
    };

    const handleEditFromDetails = (category: AdminWasteCategory) => {
        setViewingCategoryId(null);
        setEditingCategory(category);
    };

    return (
        <main className="min-h-[calc(100vh-5rem)] bg-cream p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-[1600px] space-y-6">
            <AdminCategoriesHeader />

            <CategoryStats categories={categories} />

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
                        onClick={() => void fetchCategories()}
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

            <CategoryToolbar
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                statusFilter={statusFilter}
                onStatusChange={handleStatusChange}
                onAddCategory={() => setIsCreateModalOpen(true)}
            />

            {isLoading ? (
                <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                    <LoaderCircle
                        size={32}
                        className="animate-spin text-emerald-600"
                    />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">
                        Loading waste categories...
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="relative">
                        {updatingCategoryId && (
                            <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-white/95 px-3 py-2 text-xs font-medium text-emerald-800 shadow-sm">
                                <LoaderCircle
                                    size={14}
                                    className="animate-spin"
                                />
                                Updating category...
                            </div>
                        )}

                        <CategoryTable
                            categories={paginatedCategories}
                            totalCategories={totalFilteredCategories}
                            pageStart={
                                totalFilteredCategories === 0
                                    ? 0
                                    : (effectivePage - 1) * pageSize + 1
                            }
                            onView={(category) =>
                                setViewingCategoryId(category._id)
                            }
                            onEdit={(category) =>
                                setEditingCategory(category)
                            }
                            onToggleStatus={handleToggleStatus}
                            onDelete={(category) =>
                                setDeletingCategory(category)
                            }
                        />
                    </div>

                    <CategoryPagination
                        page={effectivePage}
                        pageSize={pageSize}
                        totalItems={totalFilteredCategories}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={handlePageSizeChange}
                        pageSizeOptions={PAGE_SIZE_OPTIONS}
                    />
                </div>
            )}

            {isCreateModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isCreating) {
                            setIsCreateModalOpen(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Create waste category"
                        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <CategoryForm
                            onSubmit={handleCreateCategory}
                            onCancel={() => setIsCreateModalOpen(false)}
                            isSubmitting={isCreating}
                        />
                    </div>
                </div>
            )}

            {editingCategory && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isUpdating
                        ) {
                            setEditingCategory(null);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Edit waste category"
                        className="my-auto w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
                    >
                        <EditCategoryForm
                            key={editingCategory._id}
                            category={editingCategory}
                            onSubmit={handleUpdateCategory}
                            onCancel={() => setEditingCategory(null)}
                            isSubmitting={isUpdating}
                        />
                    </div>
                </div>
            )}

            {viewingCategoryId && (
                <CategoryDetailsModal
                    categoryId={viewingCategoryId}
                    onClose={() => setViewingCategoryId(null)}
                    onEdit={handleEditFromDetails}
                />
            )}

            {deletingCategory && (
                <DeleteCategoryDialog
                    category={deletingCategory}
                    onConfirm={handleDeleteCategory}
                    onCancel={() => setDeletingCategory(null)}
                />
            )}
            </div>
        </main>
    );
}