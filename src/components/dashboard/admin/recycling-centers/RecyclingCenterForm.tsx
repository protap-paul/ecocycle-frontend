"use client";

import { useState, type FormEvent } from "react";
import { Building2, LoaderCircle, X } from "lucide-react";

import type { RecyclingCenter } from "@/types/recycling-center";

type RecyclingCenterFormProps = {
    center?: RecyclingCenter | null;
    onSubmit: (data: { name: string; address: string }) => Promise<void>;
    onCancel: () => void;
    isSubmitting: boolean;
};

export default function RecyclingCenterForm({
    center = null,
    onSubmit,
    onCancel,
    isSubmitting,
}: RecyclingCenterFormProps) {
    const [name, setName] = useState(center?.name ?? "");
    const [address, setAddress] = useState(center?.address ?? "");
    const [errorMessage, setErrorMessage] = useState("");

    const isEditing = Boolean(center);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage("");

        const trimmedName = name.trim();
        const trimmedAddress = address.trim();

        if (trimmedName.length < 2) {
            setErrorMessage("Center name must be at least 2 characters.");
            return;
        }

        if (trimmedAddress.length < 5) {
            setErrorMessage("Center address must be at least 5 characters.");
            return;
        }

        try {
            await onSubmit({
                name: trimmedName,
                address: trimmedAddress,
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : `Unable to ${
                          isEditing ? "update" : "create"
                      } the recycling center.`
            );
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <Building2 size={13} />
                        {isEditing ? "Edit Center" : "Create Center"}
                    </div>

                    <h2 className="text-xl font-bold text-forest">
                        {isEditing
                            ? "Update Recycling Center"
                            : "New Recycling Center"}
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Operators can attach active centers to recycling
                        records.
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
                    htmlFor="center-name"
                    className="text-sm font-semibold text-forest"
                >
                    Center Name *
                </label>

                <input
                    id="center-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Dhanmondi Recycling Center"
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="center-address"
                    className="text-sm font-semibold text-forest"
                >
                    Address / Location *
                </label>

                <textarea
                    id="center-address"
                    required
                    minLength={5}
                    maxLength={300}
                    rows={3}
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="Street, area, city..."
                    disabled={isSubmitting}
                    className="w-full resize-y rounded-xl border border-border bg-white px-3.5 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />

                <p className="text-xs text-muted-foreground">
                    {address.length}/300 characters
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
                    {isSubmitting ? (
                        <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                        <Building2 size={16} />
                    )}

                    {isSubmitting
                        ? isEditing
                            ? "Updating..."
                            : "Creating..."
                        : isEditing
                          ? "Update Center"
                          : "Create Center"}
                </button>
            </div>
        </form>
    );
}
