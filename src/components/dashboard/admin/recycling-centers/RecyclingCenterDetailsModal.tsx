"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    Building2,
    Edit3,
    LoaderCircle,
    MapPin,
    RefreshCw,
    X,
} from "lucide-react";

import { getAdminRecyclingCenterById } from "@/lib/api/admin-recycling-center";

import type { RecyclingCenter } from "@/types/recycling-center";

type RecyclingCenterDetailsModalProps = {
    centerId: string;
    onClose: () => void;
    onEdit: (center: RecyclingCenter) => void;
};

export default function RecyclingCenterDetailsModal({
    centerId,
    onClose,
    onEdit,
}: RecyclingCenterDetailsModalProps) {
    const [center, setCenter] = useState<RecyclingCenter | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        const loadCenter = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response =
                    await getAdminRecyclingCenterById(centerId);

                if (!isCancelled) {
                    setCenter(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load the recycling center."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadCenter();

        return () => {
            isCancelled = true;
        };
    }, [centerId, reloadKey]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="my-auto w-full max-w-lg rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                            <Building2 size={22} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-forest">
                                Recycling Center
                            </h2>
                            <p className="text-xs text-muted-foreground">
                                Center details and status
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close details"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="mt-5">
                    {isLoading ? (
                        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-border/70 bg-cream/20">
                            <LoaderCircle
                                size={26}
                                className="animate-spin text-emerald-600"
                            />
                            <p className="mt-2 text-xs font-medium text-muted-foreground">
                                Loading center details...
                            </p>
                        </div>
                    ) : errorMessage ? (
                        <div
                            role="alert"
                            className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="flex items-start gap-2">
                                <AlertCircle
                                    size={17}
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
                                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-900"
                            >
                                <RefreshCw size={13} />
                                Try again
                            </button>
                        </div>
                    ) : center ? (
                        <div className="space-y-4">
                            <div className="rounded-xl border border-border/70 bg-cream/30 p-4">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    Center Name
                                </p>
                                <p className="mt-1 text-base font-bold text-forest">
                                    {center.name}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-4">
                                <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <MapPin size={12} />
                                    Address
                                </p>
                                <p className="mt-1 text-sm leading-6 text-foreground">
                                    {center.address}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-border/70 p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Status
                                    </p>
                                    <span
                                        className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                            center.isActive
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-amber-50 text-amber-700"
                                        }`}
                                    >
                                        {center.isActive
                                            ? "Active"
                                            : "Inactive"}
                                    </span>
                                </div>

                                <div className="rounded-xl border border-border/70 p-3">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Created
                                    </p>
                                    <p className="mt-1 text-xs font-semibold text-forest">
                                        {new Date(
                                            center.createdAt
                                        ).toLocaleDateString("en-GB", {
                                            day: "2-digit",
                                            month: "short",
                                            year: "numeric",
                                        })}
                                    </p>
                                </div>
                            </div>

                            <p className="rounded-xl border border-dashed border-border px-3 py-2.5 text-[11px] leading-5 text-muted-foreground">
                                Deactivating a center only removes it from
                                new selections. Existing recycling records
                                keep their center reference and name
                                snapshot.
                            </p>

                            <div className="flex justify-end border-t border-border pt-4">
                                <button
                                    type="button"
                                    onClick={() => onEdit(center)}
                                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747]"
                                >
                                    <Edit3 size={15} />
                                    Edit Center
                                </button>
                            </div>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
