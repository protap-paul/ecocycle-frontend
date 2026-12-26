"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Pencil, X } from "lucide-react";

import type {
    Operator,
    UpdateOperatorInput,
} from "@/types/operator";

type EditOperatorFormProps = {
    operator: Operator;
    onSubmit: (id: string, data: UpdateOperatorInput) => Promise<void>;
    onCancel: () => void;
    isSubmitting: boolean;
};

export default function EditOperatorForm({
    operator,
    onSubmit,
    onCancel,
    isSubmitting,
}: EditOperatorFormProps) {
    const [name, setName] = useState(operator.name);
    const [phoneNumber, setPhoneNumber] = useState(
        operator.phoneNumber
    );
    const [errorMessage, setErrorMessage] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage("");

        const trimmedName = name.trim();
        const trimmedPhone = phoneNumber.trim();

        if (trimmedName.length < 2) {
            setErrorMessage("Full name must be at least 2 characters.");
            return;
        }

        const phoneDigits = trimmedPhone.replace(/\D/g, "");

        if (phoneDigits.length < 10 || phoneDigits.length > 15) {
            setErrorMessage(
                "Phone number must contain between 10 and 15 digits."
            );
            return;
        }

        try {
            await onSubmit(operator.id, {
                name: trimmedName,
                phoneNumber: trimmedPhone,
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to update the operator."
            );
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <Pencil size={13} />
                        Edit Operator
                    </div>

                    <h2 className="text-xl font-bold text-forest">
                        Update Operator
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Update the profile of {operator.name}. Email and role
                        cannot be changed here.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    aria-label="Close form"
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                >
                    <X size={19} />
                </button>
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="edit-operator-name"
                    className="text-sm font-semibold text-forest"
                >
                    Full Name *
                </label>

                <input
                    id="edit-operator-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="edit-operator-phone"
                    className="text-sm font-semibold text-forest"
                >
                    Phone Number *
                </label>

                <input
                    id="edit-operator-phone"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(event) =>
                        setPhoneNumber(event.target.value)
                    }
                    placeholder="+8801XXXXXXXXX"
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />
            </div>

            <div className="rounded-xl bg-cream/60 p-3.5">
                <p className="text-xs leading-5 text-muted-foreground">
                    Email address:{" "}
                    <span className="font-semibold text-forest">
                        {operator.email}
                    </span>
                </p>
            </div>

            {errorMessage && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                    {errorMessage}
                </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="h-11 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-all hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting && (
                        <LoaderCircle size={16} className="animate-spin" />
                    )}

                    {isSubmitting ? "Saving Changes..." : "Save Changes"}
                </button>
            </div>
        </form>
    );
}
