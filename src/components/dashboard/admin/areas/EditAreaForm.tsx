"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Pencil, X } from "lucide-react";

import type {
    ServiceArea,
    UpdateServiceAreaInput,
} from "@/types/service-area";

type EditAreaFormProps = {
    area: ServiceArea;
    onSubmit: (id: string, data: UpdateServiceAreaInput) => Promise<void>;
    onCancel: () => void;
    isSubmitting: boolean;
};

export default function EditAreaForm({
    area,
    onSubmit,
    onCancel,
    isSubmitting,
}: EditAreaFormProps) {
    const [name, setName] = useState(area.name);
    const [city, setCity] = useState(area.city);
    const [description, setDescription] = useState(area.description);
    const [errorMessage, setErrorMessage] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage("");

        const trimmedName = name.trim();
        const trimmedCity = city.trim();
        const trimmedDescription = description.trim();

        if (trimmedName.length < 2) {
            setErrorMessage("Area name must be at least 2 characters.");
            return;
        }

        if (trimmedCity.length < 2) {
            setErrorMessage(
                "City or district must be at least 2 characters."
            );
            return;
        }

        if (trimmedDescription.length < 10) {
            setErrorMessage("Description must be at least 10 characters.");
            return;
        }

        try {
            await onSubmit(area.id, {
                name: trimmedName,
                city: trimmedCity,
                description: trimmedDescription,
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to update the service area."
            );
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <Pencil size={13} />
                        Edit Area
                    </div>

                    <h2 className="text-xl font-bold text-forest">
                        Update Service Area
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Update the coverage information for {area.name}.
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

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <label
                        htmlFor="edit-area-name"
                        className="text-sm font-semibold text-forest"
                    >
                        Area Name *
                    </label>

                    <input
                        id="edit-area-name"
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
                        htmlFor="edit-area-city"
                        className="text-sm font-semibold text-forest"
                    >
                        City / District *
                    </label>

                    <input
                        id="edit-area-city"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={city}
                        onChange={(event) => setCity(event.target.value)}
                        disabled={isSubmitting}
                        className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                    />
                </div>
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="edit-area-description"
                    className="text-sm font-semibold text-forest"
                >
                    Short Description *
                </label>

                <textarea
                    id="edit-area-description"
                    required
                    minLength={10}
                    maxLength={500}
                    rows={3}
                    value={description}
                    onChange={(event) =>
                        setDescription(event.target.value)
                    }
                    disabled={isSubmitting}
                    className="w-full resize-y rounded-xl border border-border bg-white px-3.5 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />

                <p className="text-xs text-muted-foreground">
                    {description.length}/500 characters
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
