"use client";

import {
    Edit3,
    Eye,
    KeyRound,
    LoaderCircle,
    Phone,
    Power,
    Trash2,
    UsersRound,
} from "lucide-react";

import type { Operator } from "@/types/operator";

import {
    formatOperatorDate,
    getOperatorInitials,
} from "./operator-utils";

type OperatorTableProps = {
    operators: Operator[];
    onView: (operator: Operator) => void;
    onEdit: (operator: Operator) => void;
    onToggleStatus: (operator: Operator) => void;
    onDelete: (operator: Operator) => void;
    busyOperatorId: string | null;
    hasActiveFilters: boolean;
};

export default function OperatorTable({
    operators,
    onView,
    onEdit,
    onToggleStatus,
    onDelete,
    busyOperatorId,
    hasActiveFilters,
}: OperatorTableProps) {
    if (operators.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <UsersRound size={26} />
                </div>

                <h3 className="mt-4 text-base font-bold text-forest">
                    {hasActiveFilters
                        ? "No operators found"
                        : "No operators yet"}
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    {hasActiveFilters
                        ? "No operator accounts match your current search or filter. Try changing your search criteria."
                        : "Create the first operator account to start assigning collection work."}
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
                                Operator
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Phone
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Status
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Joined
                            </th>

                            <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border/70">
                        {operators.map((operator) => {
                            const isBusy =
                                busyOperatorId === operator.id;

                            return (
                                <tr
                                    key={operator.id}
                                    className="group transition-colors duration-200 hover:bg-emerald-50/30"
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#123B2A] to-[#1B6747] text-sm font-bold text-white shadow-sm">
                                                {getOperatorInitials(
                                                    operator.name
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="truncate font-semibold text-forest">
                                                        {operator.name}
                                                    </p>

                                                    {operator.mustChangePassword && (
                                                        <span
                                                            title="Temporary password must be changed"
                                                            className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700"
                                                        >
                                                            <KeyRound size={10} />
                                                            Temp password
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                    {operator.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        {operator.phoneNumber ? (
                                            <span className="inline-flex items-center gap-1.5 text-sm text-foreground">
                                                <Phone
                                                    size={13}
                                                    className="text-muted-foreground"
                                                />
                                                {operator.phoneNumber}
                                            </span>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">
                                                Not provided
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                operator.isActive
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-amber-50 text-amber-700"
                                            }`}
                                        >
                                            <span
                                                className={`size-1.5 rounded-full ${
                                                    operator.isActive
                                                        ? "bg-emerald-500"
                                                        : "bg-amber-500"
                                                }`}
                                            />
                                            {operator.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4 text-sm text-muted-foreground">
                                        {formatOperatorDate(
                                            operator.createdAt
                                        )}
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
                                                        onView(operator)
                                                    }
                                                    aria-label={`View ${operator.name}`}
                                                    title="View operator details"
                                                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                                >
                                                    <Eye size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onEdit(operator)
                                                    }
                                                    aria-label={`Edit ${operator.name}`}
                                                    title="Edit operator"
                                                    className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                                >
                                                    <Edit3 size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onToggleStatus(
                                                            operator
                                                        )
                                                    }
                                                    aria-label={`${
                                                        operator.isActive
                                                            ? "Deactivate"
                                                            : "Activate"
                                                    } ${operator.name}`}
                                                    title={
                                                        operator.isActive
                                                            ? "Deactivate operator"
                                                            : "Activate operator"
                                                    }
                                                    className={`flex size-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                                                        operator.isActive
                                                            ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                                    }`}
                                                >
                                                    <Power size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onDelete(operator)
                                                    }
                                                    aria-label={`Delete ${operator.name}`}
                                                    title="Delete operator"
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
                        {operators.length}
                    </span>{" "}
                    operators on this page
                </p>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <UsersRound size={13} className="text-emerald-600" />
                    EcoCycle Team
                </div>
            </div>
        </div>
    );
}
