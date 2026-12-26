"use client";

import {
    Ban,
    CalendarClock,
    History,
    MessageSquareText,
    ShieldAlert,
} from "lucide-react";

import type { CollectionRequestDetails } from "@/types/collection-request";

import {
    formatRequestDateTime,
    formatStatusLabel,
} from "./request-utils";

type RejectionDetailsProps = {
    request: CollectionRequestDetails;
};

export default function RejectionDetails({
    request,
}: RejectionDetailsProps) {
    if (!request.rejection && request.rejectionHistory.length === 0) {
        return null;
    }

    return (
        <section className="rounded-xl border border-red-200 bg-red-50/40 p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-forest">
                <span className="text-red-600">
                    <Ban size={16} />
                </span>
                Rejection Information
            </h3>

            {request.rejection ? (
                <div className="mt-3 rounded-lg border border-red-100 bg-white p-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex items-start gap-2.5">
                            <ShieldAlert
                                size={15}
                                className="mt-0.5 shrink-0 text-red-600"
                            />

                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    Rejected By (Admin ID)
                                </p>

                                <p className="mt-0.5 break-all font-mono text-xs text-foreground">
                                    {request.rejection.rejectedBy}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                            <CalendarClock
                                size={15}
                                className="mt-0.5 shrink-0 text-red-600"
                            />

                            <div className="min-w-0">
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                    Rejected At
                                </p>

                                <p className="mt-0.5 text-sm text-foreground">
                                    {formatRequestDateTime(
                                        request.rejection.rejectedAt
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-red-50 px-3 py-2.5">
                        <MessageSquareText
                            size={15}
                            className="mt-0.5 shrink-0 text-red-600"
                        />

                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
                                Rejection Reason
                            </p>

                            <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-red-900">
                                {request.rejection.reason}
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                    No current rejection information.
                </p>
            )}

            {request.rejectionHistory.length > 1 && (
                <div className="mt-4">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        <History size={13} />
                        Rejection History
                    </h4>

                    <ol className="mt-3 space-y-3 border-l border-red-200 pl-4">
                        {request.rejectionHistory.map((entry, index) => (
                            <li
                                key={`${entry.rejectedAt}-${index}`}
                                className="relative"
                            >
                                <span className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-red-500 ring-4 ring-white" />

                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                                        REJECTED
                                    </span>

                                    <span className="text-[11px] text-muted-foreground">
                                        from{" "}
                                        {formatStatusLabel(
                                            entry.previousStatus
                                        )}
                                    </span>

                                    <span className="text-[11px] text-muted-foreground">
                                        {formatRequestDateTime(
                                            entry.rejectedAt
                                        )}
                                    </span>
                                </div>

                                <p className="mt-1 text-xs leading-5 text-foreground">
                                    {entry.reason}
                                </p>

                                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                                    Admin {entry.rejectedBy}
                                </p>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </section>
    );
}
