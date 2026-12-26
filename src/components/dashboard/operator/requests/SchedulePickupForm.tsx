"use client";

import { useState, type FormEvent } from "react";
import {
    AlertCircle,
    CalendarCheck,
    CalendarDays,
    Clock3,
    LoaderCircle,
    StickyNote,
} from "lucide-react";

import {
    OperatorRequestApiError,
    scheduleOperatorAssignedRequest,
} from "@/lib/api/operator-request";

import {
    PICKUP_TIME_SLOTS,
    type PickupTimeSlot,
} from "@/types/collection-request";

import type { OperatorAssignedRequestDetails } from "@/types/operator-request";

type SchedulePickupFormProps = {
    requestId: string;
    // Customer's original preference, shown only as context.
    preferredPickupDate: string;
    preferredPickupTime: string;
    onScheduled: (request: OperatorAssignedRequestDetails) => void;
    // Called for 409/404 so the details page can reload the request.
    onRequestChanged: (message: string) => void;
};

const MAX_NOTE_LENGTH = 300;
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

// Asia/Dhaka is UTC+6 with no daylight saving, matching the backend.
const getTodayDhakaInputValue = (): string =>
    new Date(Date.now() + DHAKA_OFFSET_MS).toISOString().slice(0, 10);

const isValidDateInput = (value: string): boolean =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime());

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return (
        <p
            role="alert"
            className="mt-1.5 flex items-start gap-1 text-xs text-red-600"
        >
            <AlertCircle size={12} className="mt-0.5 shrink-0" />
            {message}
        </p>
    );
}

export default function SchedulePickupForm({
    requestId,
    preferredPickupDate,
    preferredPickupTime,
    onScheduled,
    onRequestChanged,
}: SchedulePickupFormProps) {
    const [scheduledDate, setScheduledDate] = useState("");
    const [scheduledTime, setScheduledTime] = useState<
        PickupTimeSlot | ""
    >("");
    const [note, setNote] = useState("");

    const [fieldErrors, setFieldErrors] = useState<
        Record<string, string>
    >({});
    const [submitError, setSubmitError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const todayDhaka = getTodayDhakaInputValue();

    const validate = (): Record<string, string> => {
        const errors: Record<string, string> = {};

        if (!scheduledDate) {
            errors.scheduledDate = "Select the scheduled pickup date.";
        } else if (!isValidDateInput(scheduledDate)) {
            errors.scheduledDate = "Enter a valid pickup date.";
        } else if (scheduledDate < todayDhaka) {
            errors.scheduledDate =
                "Scheduled pickup date cannot be in the past (Asia/Dhaka).";
        }

        if (!scheduledTime) {
            errors.scheduledTime = "Select a pickup time slot.";
        } else if (
            !PICKUP_TIME_SLOTS.includes(scheduledTime as PickupTimeSlot)
        ) {
            errors.scheduledTime = "Select a valid pickup time slot.";
        }

        if (note.length > MAX_NOTE_LENGTH) {
            errors.note = `Note cannot exceed ${MAX_NOTE_LENGTH} characters.`;
        }

        return errors;
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isSubmitting) {
            return;
        }

        const errors = validate();

        setFieldErrors(errors);

        if (Object.keys(errors).length > 0) {
            return;
        }

        setIsSubmitting(true);
        setSubmitError("");

        try {
            const response = await scheduleOperatorAssignedRequest(
                requestId,
                {
                    scheduledPickupDate: scheduledDate,
                    scheduledPickupTime:
                        scheduledTime as PickupTimeSlot,
                    ...(note.trim() ? { note: note.trim() } : {}),
                }
            );

            onScheduled(response.data);
        } catch (error) {
            if (
                error instanceof OperatorRequestApiError &&
                (error.status === 409 || error.status === 404)
            ) {
                onRequestChanged(error.message);
                return;
            }

            setSubmitError(
                error instanceof Error
                    ? error.message
                    : "Unable to schedule this pickup."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="flex flex-wrap items-center gap-1.5 rounded-xl bg-cream/70 px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
                <CalendarDays size={13} className="shrink-0 text-emerald-600" />
                Customer preference:
                <span className="font-semibold text-forest">
                    {preferredPickupDate
                        ? new Date(
                              preferredPickupDate
                          ).toLocaleDateString("en-BD", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                          })
                        : "Not provided"}
                </span>
                <span className="text-border">·</span>
                <Clock3 size={13} className="shrink-0 text-emerald-600" />
                <span className="font-semibold text-forest">
                    {preferredPickupTime || "Not provided"}
                </span>
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <label
                        htmlFor="scheduled-pickup-date"
                        className="text-xs font-semibold text-forest"
                    >
                        Scheduled Pickup Date *
                    </label>

                    <input
                        id="scheduled-pickup-date"
                        type="date"
                        required
                        min={todayDhaka}
                        value={scheduledDate}
                        onChange={(event) =>
                            setScheduledDate(event.target.value)
                        }
                        disabled={isSubmitting}
                        aria-invalid={Boolean(
                            fieldErrors.scheduledDate
                        )}
                        className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                    />

                    <FieldError message={fieldErrors.scheduledDate} />
                </div>

                <div className="space-y-1.5">
                    <label
                        htmlFor="scheduled-pickup-time"
                        className="text-xs font-semibold text-forest"
                    >
                        Scheduled Pickup Time *
                    </label>

                    <select
                        id="scheduled-pickup-time"
                        required
                        value={scheduledTime}
                        onChange={(event) =>
                            setScheduledTime(
                                event.target.value as
                                    | PickupTimeSlot
                                    | ""
                            )
                        }
                        disabled={isSubmitting}
                        aria-invalid={Boolean(
                            fieldErrors.scheduledTime
                        )}
                        className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm font-medium text-forest outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                    >
                        <option value="">Select a time slot...</option>

                        {PICKUP_TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                                {slot}
                            </option>
                        ))}
                    </select>

                    <FieldError message={fieldErrors.scheduledTime} />
                </div>
            </div>

            <div className="space-y-1.5">
                <label
                    htmlFor="scheduled-pickup-note"
                    className="flex items-center gap-1.5 text-xs font-semibold text-forest"
                >
                    <StickyNote size={13} className="text-emerald-600" />
                    Additional Note (optional)
                </label>

                <textarea
                    id="scheduled-pickup-note"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    maxLength={MAX_NOTE_LENGTH}
                    rows={2}
                    placeholder="Anything the Customer or Admin should know about this schedule..."
                    disabled={isSubmitting}
                    className="w-full resize-none rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />

                <div className="flex items-center justify-between gap-3">
                    <FieldError message={fieldErrors.note} />

                    <p className="ml-auto text-[11px] text-muted-foreground">
                        {note.length}/{MAX_NOTE_LENGTH}
                    </p>
                </div>
            </div>

            {submitError && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                    {submitError}
                </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] leading-5 text-muted-foreground">
                    The Customer&apos;s preferred window is not a confirmed
                    schedule until you submit it here.
                </p>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? (
                        <LoaderCircle
                            size={15}
                            className="animate-spin"
                        />
                    ) : (
                        <CalendarCheck size={15} />
                    )}

                    {isSubmitting ? "Scheduling..." : "Schedule Pickup"}
                </button>
            </div>
        </form>
    );
}
