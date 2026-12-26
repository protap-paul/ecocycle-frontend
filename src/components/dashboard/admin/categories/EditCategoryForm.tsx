"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, Pencil, X } from "lucide-react";

import ImageUploadField from "@/components/shared/ImageUploadField";

import { uploadCategoryImage } from "@/lib/api/uploads";

import type {
    AdminWasteCategory,
    UpdateWasteCategoryInput,
} from "@/types/waste-category";

type EditCategoryFormProps = {
    category: AdminWasteCategory;
    onSubmit: (
        id: string,
        data: UpdateWasteCategoryInput
    ) => Promise<void>;
    onCancel: () => void;
    isSubmitting: boolean;
};

export default function EditCategoryForm({
    category,
    onSubmit,
    onCancel,
    isSubmitting,
}: EditCategoryFormProps) {
    const [name, setName] = useState(category.name);
    const [description, setDescription] = useState(category.description);
    const [image, setImage] = useState(category.image);
    const [acceptedWasteInput, setAcceptedWasteInput] = useState(
        category.acceptedWaste.join(", ")
    );
    const [pricePerKg, setPricePerKg] = useState(
        String(category.pricePerKg)
    );
    const [errorMessage, setErrorMessage] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage("");

        const acceptedWaste = [
            ...new Set(
                acceptedWasteInput
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean)
            ),
        ];

        if (acceptedWaste.length === 0) {
            setErrorMessage("Add at least one accepted waste material.");
            return;
        }

        if (acceptedWaste.length > 20) {
            setErrorMessage("You can add up to 20 accepted waste materials.");
            return;
        }

        const parsedPrice = Number(pricePerKg);

        if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
            setErrorMessage("Enter a valid price per kilogram.");
            return;
        }

        try {
            await onSubmit(category._id, {
                name: name.trim(),
                description: description.trim(),
                image: image.trim(),
                acceptedWaste,
                pricePerKg: parsedPrice,
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to update category."
            );
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <Pencil size={13} />
                        Edit Category
                    </div>

                    <h2 className="text-xl font-bold text-forest">
                        Update Waste Category
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Update the information for {category.name}.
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
                    htmlFor="edit-category-name"
                    className="text-sm font-semibold text-forest"
                >
                    Category Name *
                </label>

                <input
                    id="edit-category-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={50}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                />
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="edit-category-description"
                    className="text-sm font-semibold text-forest"
                >
                    Description *
                </label>

                <textarea
                    id="edit-category-description"
                    required
                    minLength={10}
                    maxLength={500}
                    rows={3}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    className="w-full resize-y rounded-xl border border-border bg-white px-3.5 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                />
            </div>

            <ImageUploadField
                id="edit-category-image"
                label="Category Image *"
                value={image}
                onChange={setImage}
                onUpload={async (file) => ({
                    url: (await uploadCategoryImage(file)).url,
                })}
                disabled={isSubmitting}
                required
                helpText="Upload a JPEG, PNG or WebP image, or paste a public image URL."
            />

            <div className="space-y-2">
                <label
                    htmlFor="edit-accepted-waste"
                    className="text-sm font-semibold text-forest"
                >
                    Accepted Waste Materials *
                </label>

                <input
                    id="edit-accepted-waste"
                    type="text"
                    required
                    value={acceptedWasteInput}
                    onChange={(event) =>
                        setAcceptedWasteInput(event.target.value)
                    }
                    placeholder="PET bottles, Plastic containers, Bags"
                    className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                />

                <p className="text-xs text-muted-foreground">
                    Separate materials with commas.
                </p>
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="edit-category-price"
                    className="text-sm font-semibold text-forest"
                >
                    Collection Price per KG (৳) *
                </label>

                <input
                    id="edit-category-price"
                    type="number"
                    required
                    min={0}
                    step="0.01"
                    value={pricePerKg}
                    onChange={(event) => setPricePerKg(event.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10"
                />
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