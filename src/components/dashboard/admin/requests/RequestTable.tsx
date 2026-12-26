"use client";

import { ClipboardList, Eye, MapPin, Scale, UserRound } from "lucide-react";

import type { CollectionRequest } from "@/types/collection-request";

import {
    formatCurrency,
    formatRequestDate,
    formatStatusLabel,
    getPaymentStatusBadgeClass,
    getRequestStatusBadgeClass,
    getRequestStatusDotClass,
} from "./request-utils";

type RequestTableProps = {
    requests: CollectionRequest[];
    onView: (request: CollectionRequest) => void;
    hasActiveFilters: boolean;
};

export default function RequestTable({
    requests,
    onView,
    hasActiveFilters,
}: RequestTableProps) {
    if (requests.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <ClipboardList size={26} />
                </div>

                <h3 className="mt-4 text-base font-bold text-forest">
                    {hasActiveFilters
                        ? "No collection requests found"
                        : "No collection requests yet"}
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    {hasActiveFilters
                        ? "No requests match your current search or filters. Try changing your search criteria."
                        : "Requests submitted by customers will appear here."}
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-white shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1100px] border-collapse text-left">
                    <thead>
                        <tr className="border-b border-border bg-cream/50">
                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Request
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Customer
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Service Area
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Pickup
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Status
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Payment
                            </th>

                            <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Amount
                            </th>

                            <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Actions
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border/70">
                        {requests.map((request) => (
                            <tr
                                key={request.id}
                                className="group transition-colors duration-200 hover:bg-emerald-50/30"
                            >
                                <td className="px-5 py-4">
                                    <p className="font-mono text-sm font-semibold text-forest">
                                        {request.requestNumber}
                                    </p>

                                    <p className="mt-1 text-[11px] text-muted-foreground">
                                        {formatRequestDate(request.createdAt)}
                                    </p>
                                </td>

                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                                            <UserRound size={16} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-forest">
                                                {request.customer.name}
                                            </p>

                                            <p className="truncate text-xs text-muted-foreground">
                                                {request.customer.email}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td className="px-5 py-4">
                                    <div className="flex items-start gap-1.5">
                                        <MapPin
                                            size={13}
                                            className="mt-0.5 shrink-0 text-muted-foreground"
                                        />

                                        <div className="min-w-0">
                                            <p className="truncate text-sm text-foreground">
                                                {request.serviceArea.name}
                                            </p>

                                            <p className="truncate text-xs text-muted-foreground">
                                                {request.serviceArea.city}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td className="px-5 py-4">
                                    <p className="text-sm text-foreground">
                                        {formatRequestDate(
                                            request.preferredPickupDate
                                        )}
                                    </p>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {request.preferredPickupTime}
                                    </p>
                                </td>

                                <td className="px-5 py-4">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${getRequestStatusBadgeClass(
                                            request.status
                                        )}`}
                                    >
                                        <span
                                            className={`size-1.5 rounded-full ${getRequestStatusDotClass(
                                                request.status
                                            )}`}
                                        />
                                        {formatStatusLabel(request.status)}
                                    </span>
                                </td>

                                <td className="px-5 py-4">
                                    <span
                                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getPaymentStatusBadgeClass(
                                            request.paymentStatus
                                        )}`}
                                    >
                                        {formatStatusLabel(
                                            request.paymentStatus
                                        )}
                                    </span>
                                </td>

                                <td className="px-5 py-4">
                                    <p className="text-sm font-bold tabular-nums text-forest">
                                        {formatCurrency(
                                            request.finalFee ??
                                                request.estimatedFee
                                        )}
                                    </p>

                                    <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                                        <Scale size={11} />
                                        {request.totalEstimatedWeight.toLocaleString(
                                            "en-BD"
                                        )}{" "}
                                        kg est.
                                    </p>
                                </td>

                                <td className="px-5 py-4">
                                    <div className="flex items-center justify-end">
                                        <button
                                            type="button"
                                            onClick={() => onView(request)}
                                            aria-label={`View request ${request.requestNumber}`}
                                            title="View request details"
                                            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                        >
                                            <Eye size={16} />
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
                        {requests.length}
                    </span>{" "}
                    requests on this page
                </p>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ClipboardList size={13} className="text-emerald-600" />
                    EcoCycle Operations
                </div>
            </div>
        </div>
    );
}
