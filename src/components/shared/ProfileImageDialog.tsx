"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { uploadProfileImage } from "@/lib/api/uploads";

import ImageUploadField from "./ImageUploadField";

type ProfileImageDialogProps = {
    name: string;
    role: string;
    initialImage: string | null;
    onClose: () => void;
    onImageUpdated?: (url: string) => void;
};

export default function ProfileImageDialog({
    name,
    role,
    initialImage,
    onClose,
    onImageUpdated,
}: ProfileImageDialogProps) {
    const [image, setImage] = useState(initialImage ?? "");
    const [message, setMessage] = useState("");

    const initial = (name[0] ?? "U").toUpperCase();

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="profile-image-dialog-title"
                className="my-auto w-full max-w-md rounded-2xl border border-border bg-white p-5 shadow-2xl sm:p-7"
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-forest to-emerald text-lg font-bold text-white">
                            {image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={image}
                                    alt=""
                                    className="size-full object-cover"
                                />
                            ) : (
                                initial
                            )}
                        </div>

                        <div className="min-w-0">
                            <h2
                                id="profile-image-dialog-title"
                                className="truncate text-lg font-bold text-forest"
                            >
                                {name}
                            </h2>
                            <p className="text-xs capitalize text-muted-foreground">
                                {role}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close profile image dialog"
                        className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="mt-5">
                    <ImageUploadField
                        id="header-profile-image"
                        label="Profile image"
                        value={image}
                        onChange={(value) => {
                            setImage(value);

                            if (value) {
                                setMessage("Profile image updated.");
                                onImageUpdated?.(value);
                            }
                        }}
                        onUpload={uploadProfileImage}
                        showUrlInput={false}
                        allowRemove={false}
                        helpText="JPEG, PNG or WebP up to 4 MB. Uploading replaces your current profile image."
                    />
                </div>

                {message && (
                    <p
                        role="status"
                        className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
                    >
                        {message}
                    </p>
                )}

                <div className="mt-5 flex justify-end border-t border-border pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="h-10 rounded-xl border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
