"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    CalendarDays,
    Hash,
    ImageOff,
    Leaf,
    LoaderCircle,
    Pencil,
    RefreshCw,
    Tag,
    X,
} from "lucide-react";

import { getAdminCategoryById } from "@/lib/api/admin-waste-category";
import type { AdminWasteCategory } from "@/types/waste-category";

type CategoryDetailsModalProps = {
    categoryId: string;
    onClose: () => void;
    onEdit: (category: AdminWasteCategory) => void;
};

const formatDate = (value: string): string =>
    new Date(value).toLocaleString("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
    });

export default function CategoryDetailsModal({
    categoryId,
    onClose,
    onEdit,
}: CategoryDetailsModalProps) {
    const [category, setCategory] = useState<AdminWasteCategory | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        const loadCategory = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminCategoryById(categoryId);

                if (!isCancelled) {
                    setCategory(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load category details."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadCategory();

        return () => {
            isCancelled = true;
        };
    }, [categoryId, reloadKey]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="category-details-title"
                className="my-auto w-full max-w-2xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <Tag size={13} />
                            Category Details
                        </div>

                        <h2
                            id="category-details-title"
                            className="text-xl font-bold text-forest"
                        >
                            {category?.name ?? "Waste Category"}
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Complete information for this waste category.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close details"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <X size={19} />
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex min-h-56 flex-col items-center justify-center">
                        <LoaderCircle
                            size={30}
                            className="animate-spin text-emerald-600"
                        />
                        <p className="mt-3 text-sm font-medium text-muted-foreground">
                            Loading category details...
                        </p>
                    </div>
                ) : errorMessage ? (
                    <div
                        role="alert"
                        className="mt-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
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
                ) : category ? (
                    <div className="mt-5 space-y-5">
                        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
                            <div className="relative flex h-40 w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-emerald-50">
                                {category.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={category.image}
                                        alt={category.name}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <ImageOff
                                        size={26}
                                        className="text-emerald-700"
                                    />
                                )}
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Description
                                    </p>

                                    <p className="mt-1 text-sm leading-6 text-foreground">
                                        {category.description}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                            category.isActive
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-amber-50 text-amber-700"
                                        }`}
                                    >
                                        <span
                                            className={`size-1.5 rounded-full ${
                                                category.isActive
                                                    ? "bg-emerald-500"
                                                    : "bg-amber-500"
                                            }`}
                                        />
                                        {category.isActive
                                            ? "Active"
                                            : "Inactive"}
                                    </span>

                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-forest">
                                        ৳
                                        {category.pricePerKg.toLocaleString(
                                            "en-BD"
                                        )}{" "}
                                        / kg
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Accepted Waste
                            </p>

                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {category.acceptedWaste.map((waste) => (
                                    <span
                                        key={waste}
                                        className="rounded-md border border-emerald-100 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800"
                                    >
                                        {waste}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-3">
                            <div className="rounded-xl bg-cream/50 p-3">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <CalendarDays size={13} />
                                    Created
                                </p>

                                <p className="mt-1.5 text-sm font-medium text-forest">
                                    {formatDate(category.createdAt)}
                                </p>
                            </div>

                            <div className="rounded-xl bg-cream/50 p-3">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <CalendarDays size={13} />
                                    Last Updated
                                </p>

                                <p className="mt-1.5 text-sm font-medium text-forest">
                                    {formatDate(category.updatedAt)}
                                </p>
                            </div>

                            <div className="rounded-xl bg-cream/50 p-3">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <Hash size={13} />
                                    Category ID
                                </p>

                                <p className="mt-1.5 truncate font-mono text-xs text-forest">
                                    {category._id}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : null}

                <div className="mt-5 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-11 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                        Close
                    </button>

                    {category && (
                        <button
                            type="button"
                            onClick={() => onEdit(category)}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-all hover:bg-[#1B6747]"
                        >
                            <Pencil size={16} />
                            Edit Category
                        </button>
                    )}
                </div>

                <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                    <Leaf size={13} className="text-emerald-600" />
                    EcoCycle Management
                </div>
            </div>
        </div>
    );
}
