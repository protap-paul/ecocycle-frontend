"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    CalendarDays,
    ClipboardList,
    Hash,
    KeyRound,
    LoaderCircle,
    Mail,
    MailCheck,
    Pencil,
    Phone,
    RefreshCw,
    ShieldCheck,
    UsersRound,
    X,
} from "lucide-react";

import { getAdminOperatorById } from "@/lib/api/admin-operator";

import type { Operator, OperatorDetails } from "@/types/operator";

import {
    formatOperatorDateTime,
    getOperatorInitials,
} from "./operator-utils";

type OperatorDetailsModalProps = {
    operatorId: string;
    onClose: () => void;
    onEdit: (operator: Operator) => void;
};

export default function OperatorDetailsModal({
    operatorId,
    onClose,
    onEdit,
}: OperatorDetailsModalProps) {
    const [operator, setOperator] = useState<OperatorDetails | null>(
        null
    );
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;

        const loadOperator = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getAdminOperatorById(
                    operatorId
                );

                if (!isCancelled) {
                    setOperator(response.data);
                }
            } catch (error) {
                if (!isCancelled) {
                    setErrorMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load operator details."
                    );
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadOperator();

        return () => {
            isCancelled = true;
        };
    }, [operatorId, reloadKey]);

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
                aria-labelledby="operator-details-title"
                className="my-auto w-full max-w-2xl rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            <UsersRound size={13} />
                            Operator Details
                        </div>

                        <h2
                            id="operator-details-title"
                            className="text-xl font-bold text-forest"
                        >
                            {operator?.name ?? "Operator Account"}
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Account information and collection activity.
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
                            Loading operator details...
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
                ) : operator ? (
                    <div className="mt-5 space-y-5">
                        <div className="flex flex-col gap-4 rounded-xl border border-border bg-cream/40 p-4 sm:flex-row sm:items-center">
                            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#123B2A] to-[#1B6747] text-lg font-bold text-white shadow-sm">
                                {getOperatorInitials(operator.name)}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="truncate font-bold text-forest">
                                        {operator.name}
                                    </p>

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

                                    {operator.mustChangePassword && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                            <KeyRound size={11} />
                                            Must change password
                                        </span>
                                    )}
                                </div>

                                <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                                    <Mail size={13} />
                                    {operator.email}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <Phone size={13} />
                                    Phone Number
                                </p>
                                <p className="mt-1.5 text-sm font-medium text-forest">
                                    {operator.phoneNumber || "Not provided"}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <ShieldCheck size={13} />
                                    Role
                                </p>
                                <p className="mt-1.5 text-sm font-medium capitalize text-forest">
                                    {operator.role}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <MailCheck size={13} />
                                    Email Verified
                                </p>
                                <p className="mt-1.5 text-sm font-medium text-forest">
                                    {operator.emailVerified
                                        ? "Verified"
                                        : "Not verified"}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <CalendarDays size={13} />
                                    Joined
                                </p>
                                <p className="mt-1.5 text-sm font-medium text-forest">
                                    {formatOperatorDateTime(
                                        operator.createdAt
                                    )}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <CalendarDays size={13} />
                                    Last Updated
                                </p>
                                <p className="mt-1.5 text-sm font-medium text-forest">
                                    {formatOperatorDateTime(
                                        operator.updatedAt
                                    )}
                                </p>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3.5">
                                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    <Hash size={13} />
                                    Operator ID
                                </p>
                                <p className="mt-1.5 truncate font-mono text-xs text-forest">
                                    {operator.id}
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
                                        Assigned Requests & Collection
                                        Statistics
                                    </h3>

                                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                        No collection requests are assigned
                                        yet. Assigned pickups, collected
                                        weight, and recycling totals will
                                        appear here once the collection
                                        request module records activity for
                                        this operator.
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

                    {operator && (
                        <button
                            type="button"
                            onClick={() => onEdit(operator)}
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-all hover:bg-[#1B6747]"
                        >
                            <Pencil size={16} />
                            Edit Operator
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
