"use client";

import {
    Building2,
    Edit3,
    Eye,
    LoaderCircle,
    MapPin,
    Power,
    Trash2,
} from "lucide-react";

import type { ServiceArea } from "@/types/service-area";

import { formatAreaDate } from "./area-utils";

type AreaTableProps = {
    areas: ServiceArea[];
    onView: (area: ServiceArea) => void;
    onEdit: (area: ServiceArea) => void;
    onToggleStatus: (area: ServiceArea) => void;
    onDelete: (area: ServiceArea) => void;
    busyAreaId: string | null;
    hasActiveFilters: boolean;
};

export default function AreaTable({
    areas,
    onView,
    onEdit,
    onToggleStatus,
    onDelete,
    busyAreaId,
    hasActiveFilters,
}: AreaTableProps) {
    if (areas.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <MapPin size={26} />
                </div>

                <h3 className="mt-4 text-base font-bold text-forest">
                    {hasActiveFilters
                        ? "No service areas found"
                        : "No service areas yet"}
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    {hasActiveFilters
                        ? "No service areas match your current search or filter. Try changing your search criteria."
                        : "Create the first service area so customers can request pickups in their city."}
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
                                Area
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                City / District
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Description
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
                        {areas.map((area) => {
                            const isBusy = busyAreaId === area.id;

                            return (
                                <tr
                                    key={area.id}
                                    className="group transition-colors duration-200 hover:bg-emerald-50/30"
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                                <MapPin size={18} />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate font-semibold text-forest">
                                                    {area.name}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
                                            <Building2
                                                size={13}
                                                className="text-muted-foreground"
                                            />
                                            {area.city}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="line-clamp-2 max-w-xs text-xs leading-5 text-muted-foreground">
                                            {area.description}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                area.isActive
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-amber-50 text-amber-700"
                                            }`}
                                        >
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    area.isActive
                                                        ? "bg-emerald-500"
                                                        : "bg-amber-500"
                                                }`}
                                            />
                                            {area.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4 text-sm text-muted-foreground">
                                        {formatAreaDate(area.createdAt)}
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
                                                        onView(area)
                                                    }
                                                    aria-label={`View ${area.name}`}
                                                    title="View area details"
                                                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                                >
                                                    <Eye size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onEdit(area)
                                                    }
                                                    aria-label={`Edit ${area.name}`}
                                                    title="Edit area"
                                                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                                >
                                                    <Edit3 size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onToggleStatus(area)
                                                    }
                                                    aria-label={`${
                                                        area.isActive
                                                            ? "Deactivate"
                                                            : "Activate"
                                                    } ${area.name}`}
                                                    title={
                                                        area.isActive
                                                            ? "Deactivate area"
                                                            : "Activate area"
                                                    }
                                                    className={`flex size-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                                                        area.isActive
                                                            ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                                    }`}
                                                >
                                                    <Power size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onDelete(area)
                                                    }
                                                    aria-label={`Delete ${area.name}`}
                                                    title="Delete area"
                                                    className="flex size-9 items-center justify-center rounded-lg border border-red-200 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                                                >
                                                    <Trash2 size={16} />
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
                        {areas.length}
                    </span>{" "}
                    areas on this page
                </p>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin size={13} className="text-emerald-600" />
                    EcoCycle Coverage
                </div>
            </div>
        </div>
    );
}
