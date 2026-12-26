"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    Building2,
    CalendarDays,
    ClipboardList,
    Hash,
    LoaderCircle,
    MapPin,
    Pencil,
    RefreshCw,
    X,
} from "lucide-react";

import { getAdminServiceAreaById } from "@/lib/api/admin-service-area";

import type { ServiceArea } from "@/types/service-area";

import { formatAreaDateTime } from "./area-utils";

type AreaDetailsModalProps = {
    areaId: string;
    onClose: () => void;
    onEdit: (area: ServiceArea) => void;
};

export default function AreaDetailsModal({
    areaId,
    onClose,
    onEdit,
}: AreaDetailsModalProps) {
    const [area, setArea] = useState<ServiceArea | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        const loadArea = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminServiceAreaById(areaId);

                if (!isCancelled) {
                    setArea(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load area details."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadArea();

        return () => {
            isCancelled = true;
        };
    }, [areaId, reloadKey]);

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
                aria-labelledby="area-details-title"
                className="my-auto w-full max-w-2xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <MapPin size={13} />
                            Area Details
                        </div>

                        <h2
                            id="area-details-title"
                            className="text-xl font-bold text-forest"
                        >
                            {area?.name ?? "Service Area"}
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Coverage information for this service area.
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
                            Loading area details...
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
                            onClick={() =>
                                setReloadKey((key) => key + 1)
                            }
                            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 transition-colors hover:text-red-900"
                        >
                            <RefreshCw size={15} />
                            Try again
                        </button>
                    </div>
                ) : area ? (
                    <div className="mt-5 space-y-5">
                        <div className="flex flex-col gap-4 rounded-xl border border-border bg-cream/40 p-4 sm:flex-row sm:items-center">
                            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#123B2A] to-[#1B6747] text-[#8AF0B5] shadow-sm">
                                <MapPin size={24} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="truncate font-bold text-forest">
                                        {area.name}
                                    </p>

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
                                </div>

                                <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                                    <Building2 size={13} />
                                    {area.city}
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Description
                            </p>

                            <p className="mt-1.5 text-sm leading-6 text-foreground">
                                {area.description}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <CalendarDays size={13} />
                                    Created
                                </p>
                                <p className="mt-1.5 text-sm font-medium text-forest">
                                    {formatAreaDateTime(area.createdAt)}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <CalendarDays size={13} />
                                    Last Updated
                                </p>
                                <p className="mt-1.5 text-sm font-medium text-forest">
                                    {formatAreaDateTime(area.updatedAt)}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <Hash size={13} />
                                    Area ID
                                </p>
                                <p className="mt-1.5 truncate font-mono text-xs text-forest">
                                    {area.id}
                                </p>
                            </div>
                        </div>

                        <section className="rounded-xl border border-dashed border-border bg-cream/30 p-5">
                            <div className="flex items-start gap-3">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                    <ClipboardList size={20} />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold text-forest">
                                        Collection History
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                        No collection requests are recorded
                                        for this area yet. Historical
                                        requests will keep this area&apos;s
                                        information as a snapshot once the
                                        collection request module is built.
                                    </p>
                                </div>
                            </div>
                        </section>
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

                    {area && (
                        <button
                            type="button"
                            onClick={() => onEdit(area)}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-all hover:bg-[#1B6747]"
                        >
                            <Pencil size={16} />
                            Edit Area
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
