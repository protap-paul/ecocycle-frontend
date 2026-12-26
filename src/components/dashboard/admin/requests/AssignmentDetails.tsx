"use client";

import {
    CalendarClock,
    CheckCircle2,
    History,
    Mail,
    Phone,
    ShieldCheck,
    Truck,
    UserRound,
    UserRoundCog,
} from "lucide-react";

import {
    COLLECTION_STARTED_STATUSES,
    REASSIGNABLE_STATUSES,
    type CollectionRequestDetails,
} from "@/types/collection-request";

import {
    formatRequestDateTime,
    shortenId,
} from "./request-utils";

type AssignmentDetailsProps = {
    request: CollectionRequestDetails;
    canReassign: boolean;
    onReassign: () => void;
};

const getActionBadgeClass = (action: string): string =>
    action === "REASSIGNED"
        ? "bg-violet-50 text-violet-700"
        : "bg-emerald-50 text-emerald-700";

export default function AssignmentDetails({
    request,
    canReassign,
    onReassign,
}: AssignmentDetailsProps) {
    const assignment = request.currentAssignment;
    const collectionStarted = COLLECTION_STARTED_STATUSES.includes(
        request.status
    );
    const reassignmentEligible = REASSIGNABLE_STATUSES.includes(
        request.status
    );

    return (
        <section className="rounded-xl border border-border/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-forest">
                    <span className="text-emerald-600">
                        <Truck size={16} />
                    </span>
                    Assignment & Approval
                </h3>

                {canReassign && (
                    <button
                        type="button"
                        onClick={onReassign}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-forest transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                        <UserRoundCog size={14} />
                        Reassign Operator
                    </button>
                )}
            </div>

            {/* Approval audit information */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 rounded-lg bg-cream/50 p-3">
                    <ShieldCheck
                        size={15}
                        className="mt-0.5 shrink-0 text-emerald-600"
                    />

                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Approved By (Admin ID)
                        </p>

                        <p className="mt-0.5 break-all font-mono text-xs text-foreground">
                            {request.approvedBy ?? "Not approved yet"}
                        </p>
                    </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-lg bg-cream/50 p-3">
                    <CalendarClock
                        size={15}
                        className="mt-0.5 shrink-0 text-emerald-600"
                    />

                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Approved At
                        </p>

                        <p className="mt-0.5 text-sm text-foreground">
                            {request.approvedAt
                                ? formatRequestDateTime(
                                      request.approvedAt
                                  )
                                : "Not approved yet"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Current operator */}
            {assignment ? (
                <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-white">
                                <UserRound size={18} />
                            </div>

                            <div className="min-w-0">
                                <p className="flex items-center gap-1.5 text-sm font-semibold text-forest">
                                    {assignment.name}
                                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                        Current
                                    </span>
                                </p>

                                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Mail size={11} />
                                    {assignment.email}
                                </p>

                                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Phone size={11} />
                                    {assignment.phoneNumber ||
                                        "No phone number"}
                                </p>
                            </div>
                        </div>

                        <div className="text-xs text-muted-foreground sm:text-right">
                            <p>
                                Assigned{" "}
                                {assignment.assignedAt
                                    ? formatRequestDateTime(
                                          assignment.assignedAt
                                      )
                                    : "date not recorded"}
                            </p>

                            <p className="mt-0.5 font-mono">
                                By Admin{" "}
                                {shortenId(assignment.assignedBy)}
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <p className="mt-3 rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                    No operator has been assigned to this request yet.
                </p>
            )}

            {/* Reassignment availability */}
            <div className="mt-3">
                {collectionStarted ? (
                    <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        Collection has started, so the operator can no
                        longer be reassigned.
                    </p>
                ) : request.status === "REQUESTED" ? (
                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
                        Approve this request to assign an operator.
                    </p>
                ) : reassignmentEligible ? (
                    <p className="flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-700">
                        <CheckCircle2 size={13} />
                        The operator can still be reassigned until
                        collection starts.
                    </p>
                ) : null}
            </div>

            {/* Immutable history */}
            <div className="mt-5">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    <History size={13} />
                    Assignment History
                </h4>

                {request.assignmentHistory.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                        No assignment history recorded for this request.
                    </p>
                ) : (
                    <ol className="mt-3 space-y-3 border-l border-border pl-4">
                        {request.assignmentHistory.map((entry, index) => (
                            <li
                                key={`${entry.assignedAt}-${index}`}
                                className="relative"
                            >
                                <span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-emerald-500 ring-4 ring-white" />

                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getActionBadgeClass(
                                            entry.action
                                        )}`}
                                    >
                                        {entry.action}
                                    </span>

                                    <span className="text-sm font-semibold text-forest">
                                        {entry.operatorName}
                                    </span>

                                    <span className="text-[11px] text-muted-foreground">
                                        {formatRequestDateTime(
                                            entry.assignedAt
                                        )}
                                    </span>
                                </div>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {entry.previousOperatorName
                                        ? `Replaced ${entry.previousOperatorName}. `
                                        : "Initial assignment. "}
                                    Assigned by Admin{" "}
                                    <span className="font-mono">
                                        {shortenId(entry.assignedBy)}
                                    </span>
                                </p>

                                {entry.note && (
                                    <p className="mt-1 rounded-md bg-cream/60 px-2 py-1 text-xs text-foreground">
                                        Note: {entry.note}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        </section>
    );
}
