"use client";

import {
    Edit3,
    Eye,
    ImageOff,
    Leaf,
    Power,
    Tag,
    Trash2,
} from "lucide-react";

import type { AdminWasteCategory } from "@/types/waste-category";

type CategoryTableProps = {
    categories: AdminWasteCategory[];
    onView: (category: AdminWasteCategory) => void;
    onEdit: (category: AdminWasteCategory) => void;
    onToggleStatus: (category: AdminWasteCategory) => void;
    onDelete: (category: AdminWasteCategory) => void;
    // Filtered total and page offset for an accurate footer summary.
    totalCategories?: number;
    pageStart?: number;
};

export default function CategoryTable({
    categories,
    onView,
    onEdit,
    onToggleStatus,
    onDelete,
    totalCategories = categories.length,
    pageStart = 1,
}: CategoryTableProps) {
    if (categories.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Tag size={26} />
                </div>

                <h3 className="mt-4 text-base font-bold text-forest">
                    No categories found
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    No waste categories match your current search or filter.
                    Try changing your search criteria.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] border-collapse text-left">
                    <thead>
                        <tr className="border-b border-border bg-cream/50">
                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Category
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Accepted Waste
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Price / KG
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Status
                            </th>

                            <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border/70">
                        {categories.map((category) => (
                            <tr
                                key={category._id}
                                className="group transition-colors duration-200 hover:bg-emerald-50/30"
                            >
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-emerald-50">
                                            {category.image ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={category.image}
                                                    alt={category.name}
                                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-110"
                                                />
                                            ) : (
                                                <ImageOff
                                                    size={20}
                                                    className="text-emerald-700"
                                                />
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            <p className="font-semibold text-forest">
                                                {category.name}
                                            </p>

                                            <p className="mt-1 line-clamp-1 max-w-xs text-xs text-muted-foreground">
                                                {category.description}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td className="px-5 py-4">
                                    <div className="flex max-w-[250px] flex-wrap gap-1.5">
                                        {category.acceptedWaste
                                            .slice(0, 3)
                                            .map((waste) => (
                                                <span
                                                    key={waste}
                                                    className="rounded-md border border-emerald-100 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-800"
                                                >
                                                    {waste}
                                                </span>
                                            ))}

                                        {category.acceptedWaste.length > 3 && (
                                            <span className="rounded-md bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground">
                                                +{category.acceptedWaste.length - 3} more
                                            </span>
                                        )}
                                    </div>
                                </td>

                                <td className="px-5 py-4">
                                    <p className="font-bold tabular-nums text-forest">
                                        ৳{category.pricePerKg.toLocaleString("en-BD")}
                                    </p>

                                    <p className="mt-1 text-[11px] text-muted-foreground">
                                        Per kilogram
                                    </p>
                                </td>

                                <td className="px-5 py-4">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${category.isActive
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-amber-50 text-amber-700"
                                            }`}
                                    >
                                        <span
                                            className={`size-1.5 rounded-full ${category.isActive
                                                ? "bg-emerald-500"
                                                : "bg-amber-500"
                                                }`}
                                        />

                                        {category.isActive
                                            ? "Active"
                                            : "Inactive"}
                                    </span>
                                </td>

                                <td className="px-5 py-4">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() => onView(category)}
                                            aria-label={`View ${category.name}`}
                                            title="View category details"
                                            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                        >
                                            <Eye size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onEdit(category)}
                                            aria-label={`Edit ${category.name}`}
                                            title="Edit category"
                                            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                        >
                                            <Edit3 size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onToggleStatus(category)}
                                            aria-label={`${category.isActive ? "Deactivate" : "Activate"} ${category.name}`}
                                            title={category.isActive ? "Deactivate category" : "Activate category"}
                                            className={`flex size-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${category.isActive
                                                ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                                }`}
                                        >
                                            <Power size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => onDelete(category)}
                                            aria-label={`Delete ${category.name}`}
                                            title="Delete category"
                                            className="flex size-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between border-t border-border bg-cream/30 px-5 py-3">
                <p className="text-xs text-muted-foreground">
                    Showing{" "}
                    <span className="font-semibold text-forest">
                        {pageStart}–
                        {pageStart + categories.length - 1}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-forest">
                        {totalCategories.toLocaleString("en-BD")}
                    </span>{" "}
                    categories
                </p>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Leaf size={13} className="text-emerald-600" />
                    EcoCycle Management
                </div>
            </div>
        </div>
    );
}