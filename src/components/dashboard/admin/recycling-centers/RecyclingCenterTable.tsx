"use client";

import {
    Building2,
    Edit3,
    Eye,
    LoaderCircle,
    MapPin,
    Power,
} from "lucide-react";

import type { RecyclingCenter } from "@/types/recycling-center";

type RecyclingCenterTableProps = {
    centers: RecyclingCenter[];
    onView: (center: RecyclingCenter) => void;
    onEdit: (center: RecyclingCenter) => void;
    onToggleStatus: (center: RecyclingCenter) => void;
    busyCenterId: string | null;
    hasActiveFilters: boolean;
};

const formatCenterDate = (value: string): string =>
    new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

export default function RecyclingCenterTable({
    centers,
    onView,
    onEdit,
    onToggleStatus,
    busyCenterId,
    hasActiveFilters,
}: RecyclingCenterTableProps) {
    if (centers.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Building2 size={26} />
                </div>

                <h3 className="mt-4 text-base font-bold text-forest">
                    {hasActiveFilters
                        ? "No recycling centers found"
                        : "No recycling centers yet"}
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    {hasActiveFilters
                        ? "No centers match your current search or filter. Try changing your search criteria."
                        : "Create the first recycling center so Operators can attach one to processed recycling records."}
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse text-left">
                    <thead>
                        <tr className="border-b border-border bg-cream/50">
                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Center
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Address
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Status
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Created
                            </th>

                            <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border/70">
                        {centers.map((center) => {
                            const isBusy = busyCenterId === center.id;

                            return (
                                <tr
                                    key={center.id}
                                    className="group transition-colors duration-200 hover:bg-emerald-50/30"
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                                <Building2 size={18} />
                                            </div>

                                            <p className="truncate font-semibold text-forest">
                                                {center.name}
                                            </p>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="flex max-w-xs items-start gap-1.5 text-xs leading-5 text-muted-foreground">
                                            <MapPin
                                                size={13}
                                                className="mt-0.5 shrink-0"
                                            />
                                            {center.address}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                center.isActive
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-amber-50 text-amber-700"
                                            }`}
                                        >
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    center.isActive
                                                        ? "bg-emerald-500"
                                                        : "bg-amber-500"
                                                }`}
                                            />
                                            {center.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4 text-sm text-muted-foreground">
                                        {formatCenterDate(center.createdAt)}
                                    </td>

                                    <td className="px-5 py-4">
                                        {isBusy ? (
                                            <div className="flex items-center justify-end pr-2">
                                                <LoaderCircle
                                                    size={18}
                                                    className="animate-spin text-emerald-600"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onView(center)
                                                    }
                                                    aria-label={`View ${center.name}`}
                                                    title="View center details"
                                                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                                >
                                                    <Eye size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onEdit(center)
                                                    }
                                                    aria-label={`Edit ${center.name}`}
                                                    title="Edit center"
                                                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                                >
                                                    <Edit3 size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onToggleStatus(center)
                                                    }
                                                    aria-label={`${
                                                        center.isActive
                                                            ? "Deactivate"
                                                            : "Activate"
                                                    } ${center.name}`}
                                                    title={
                                                        center.isActive
                                                            ? "Deactivate center"
                                                            : "Activate center"
                                                    }
                                                    className={`flex size-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                                                        center.isActive
                                                            ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                                    }`}
                                                >
                                                    <Power size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="flex items-center justify-between border-t border-border bg-cream/30 px-5 py-3">
                <p className="text-xs text-muted-foreground">
                    Showing{" "}
                    <span className="font-semibold text-forest">
                        {centers.length}
                    </span>{" "}
                    centers on this page
                </p>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Building2 size={13} className="text-emerald-600" />
                    Recycling Network
                </div>
            </div>
        </div>
    );
}
