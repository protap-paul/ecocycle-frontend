"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, ImagePlus, LoaderCircle, X } from "lucide-react";

import { validateImageFile } from "./image-upload-utils";

type ImageUploadFieldProps = {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    onUpload: (file: File) => Promise<{ url: string }>;
    disabled?: boolean;
    showUrlInput?: boolean;
    helpText?: string;
    errorMessage?: string;
    allowRemove?: boolean;
    required?: boolean;
};

export default function ImageUploadField({
    id,
    label,
    value,
    onChange,
    onUpload,
    disabled = false,
    showUrlInput = true,
    helpText,
    errorMessage: externalErrorMessage,
    allowRemove = true,
    required = false,
}: ImageUploadFieldProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");

    const displayedError = externalErrorMessage || uploadError;

    const isDisabled = disabled || isUploading;

    const handleFileChange = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file || isUploading) {
            return;
        }

        const validationError = validateImageFile(file);

        if (validationError) {
            setUploadError(validationError);
            event.target.value = "";
            return;
        }

        setIsUploading(true);
        setUploadError("");

        try {
            const uploaded = await onUpload(file);
            onChange(uploaded.url);
        } catch (error) {
            setUploadError(
                error instanceof Error
                    ? error.message
                    : "Image upload failed. Please try again."
            );
        } finally {
            setIsUploading(false);
            event.target.value = "";
        }
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
                <label
                    htmlFor={showUrlInput ? `${id}-url` : `${id}-file`}
                    className="flex items-center gap-2 text-sm font-semibold text-forest"
                >
                    <ImagePlus size={15} />
                    {label}
                </label>

                {value && allowRemove && (
                    <button
                        type="button"
                        onClick={() => {
                            onChange("");
                            setUploadError("");
                        }}
                        disabled={isDisabled}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 transition-colors hover:text-red-800 disabled:opacity-50"
                    >
                        <X size={12} />
                        Remove
                    </button>
                )}
            </div>

            {showUrlInput && (
                <input
                    id={`${id}-url`}
                    type="url"
                    required={required}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    disabled={isDisabled}
                    placeholder="https://example.com/image.jpg"
                    className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />
            )}

            <div className="flex flex-wrap items-center gap-2">
                <input
                    ref={fileInputRef}
                    id={`${id}-file`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => void handleFileChange(event)}
                    disabled={isDisabled}
                    className="sr-only"
                />

                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isDisabled}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isUploading ? (
                        <LoaderCircle size={13} className="animate-spin" />
                    ) : (
                        <ImagePlus size={13} />
                    )}
                    {isUploading
                        ? "Uploading..."
                        : value
                          ? "Replace image"
                          : "Upload image"}
                </button>

                <span className="text-[11px] text-muted-foreground">
                    JPEG, PNG or WebP · max 4 MB
                </span>
            </div>

            {helpText && (
                <p className="text-xs leading-5 text-muted-foreground">
                    {helpText}
                </p>
            )}

            {displayedError && (
                <p
                    role="alert"
                    className="flex items-start gap-1 text-xs text-red-600"
                >
                    <AlertCircle size={12} className="mt-0.5 shrink-0" />
                    {displayedError}
                </p>
            )}

            {value && (
                <div className="mt-1 h-32 w-full max-w-xs overflow-hidden rounded-xl border border-border bg-cream/30">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={value}
                        alt={`${label} preview`}
                        className="size-full object-cover"
                    />
                </div>
            )}
        </div>
    );
}
