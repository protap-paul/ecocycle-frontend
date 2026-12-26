"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
    AlertCircle,
    CheckCircle2,
    LoaderCircle,
    Mail,
    Phone,
    RefreshCw,
    ShieldCheck,
    UserRound,
} from "lucide-react";

import ImageUploadField from "@/components/shared/ImageUploadField";

import {
    CustomerProfileApiError,
    getCustomerProfile,
    updateCustomerProfile,
} from "@/lib/api/customer-profile";

import { uploadProfileImage } from "@/lib/api/uploads";

import type { CustomerProfile } from "@/types/customer-profile";

import {
    toProfileUpdatePayload,
    validateProfileDraft,
    type ProfileDraft,
} from "./profile-utils";

export default function CustomerProfileView() {
    const [profile, setProfile] = useState<CustomerProfile | null>(null);
    const [draft, setDraft] = useState<ProfileDraft>({
        name: "",
        phoneNumber: "",
    });

    const [fieldErrors, setFieldErrors] = useState<
        Record<string, string>
    >({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let isCancelled = false;
        const controller = new AbortController();

        const loadProfile = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await getCustomerProfile(
                    controller.signal
                );

                if (!isCancelled) {
                    setProfile(response.data);
                    setDraft({
                        name: response.data.name,
                        phoneNumber: response.data.phoneNumber,
                    });
                }
            } catch (error) {
                if (isCancelled) {
                    return;
                }

                if (
                    error instanceof DOMException &&
                    error.name === "AbortError"
                ) {
                    return;
                }

                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : "Unable to load your profile."
                );
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        void loadProfile();

        return () => {
            isCancelled = true;
            controller.abort();
        };
    }, [reloadKey]);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isSaving) {
            return;
        }

        const errors = validateProfileDraft(draft);

        setFieldErrors(errors);
        setErrorMessage("");
        setSuccessMessage("");

        if (Object.keys(errors).length > 0) {
            return;
        }

        setIsSaving(true);

        try {
            const response = await updateCustomerProfile(
                toProfileUpdatePayload(draft)
            );

            setProfile(response.data);
            setDraft({
                name: response.data.name,
                phoneNumber: response.data.phoneNumber,
            });
            setSuccessMessage(response.message);
        } catch (error) {
            if (
                error instanceof CustomerProfileApiError &&
                error.status === 400 &&
                Array.isArray(error.errors)
            ) {
                const serverErrors: Record<string, string> = {};

                for (const issue of error.errors) {
                    if (
                        typeof issue === "object" &&
                        issue !== null &&
                        "path" in issue &&
                        Array.isArray(issue.path) &&
                        "message" in issue &&
                        typeof issue.message === "string"
                    ) {
                        const field = String(issue.path[0] ?? "");

                        if (field) {
                            serverErrors[field] = issue.message;
                        }
                    }
                }

                setFieldErrors(serverErrors);
            }

            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to update your profile."
            );
        } finally {
            setIsSaving(false);
        }
    };

    const initial = (profile?.name?.[0] ?? "C").toUpperCase();

    return (
        <div className="space-y-5">
            <section className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-[#F3FBF6] to-[#E5F5EB] p-6 shadow-sm sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border-[30px] border-emerald-900/[0.035]" />

                <div className="relative z-10 max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm">
                        <UserRound size={14} />
                        Customer Profile
                    </div>

                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-forest sm:text-3xl">
                        My Profile
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        View your account information and update the details
                        you control.
                    </p>
                </div>
            </section>

            {isLoading ? (
                <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-border/70 bg-white">
                    <LoaderCircle
                        size={32}
                        className="animate-spin text-emerald-600"
                    />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">
                        Loading your profile...
                    </p>
                </div>
            ) : errorMessage && !profile ? (
                <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-start gap-2.5">
                        <AlertCircle
                            size={20}
                            className="mt-0.5 shrink-0 text-red-600"
                        />
                        <div>
                            <p className="text-sm font-semibold text-red-800">
                                Profile unavailable
                            </p>
                            <p className="mt-1 text-sm leading-6 text-red-700">
                                {errorMessage}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setReloadKey((key) => key + 1)}
                        className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-red-700 transition-colors hover:text-red-900"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>
                </div>
            ) : profile ? (
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                    <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex size-14 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-forest to-emerald text-lg font-bold text-white">
                                {profile.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={profile.image}
                                        alt=""
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    initial
                                )}
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-base font-bold text-forest">
                                    {profile.name}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                    {profile.email}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 space-y-3">
                            <div className="flex items-start gap-2.5 rounded-xl border border-border/70 p-3">
                                <Mail
                                    size={15}
                                    className="mt-0.5 shrink-0 text-emerald-600"
                                />
                                <div className="min-w-0">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Email
                                    </p>
                                    <p className="mt-0.5 truncate text-sm text-foreground">
                                        {profile.email}
                                    </p>
                                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                                        Cannot be changed here.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-2.5 rounded-xl border border-border/70 p-3">
                                <ShieldCheck
                                    size={15}
                                    className="mt-0.5 shrink-0 text-emerald-600"
                                />
                                <div className="min-w-0">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Role
                                    </p>
                                    <p className="mt-0.5 text-sm capitalize text-foreground">
                                        {profile.role}
                                    </p>
                                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                                        Managed by EcoCycle.
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-border/70 p-3">
                                <ImageUploadField
                                    id="customer-profile-page-image"
                                    label="Profile image"
                                    value={profile.image ?? ""}
                                    onChange={(value) =>
                                        setProfile((current) =>
                                            current
                                                ? {
                                                      ...current,
                                                      image: value || null,
                                                  }
                                                : current
                                        )
                                    }
                                    onUpload={uploadProfileImage}
                                    showUrlInput={false}
                                    allowRemove={false}
                                    disabled={isSaving}
                                    helpText="JPEG, PNG or WebP up to 4 MB."
                                />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm xl:col-span-2">
                        <h2 className="text-sm font-bold text-forest">
                            Profile information
                        </h2>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Email and role are read-only. Update your name and
                            phone number below.
                        </p>

                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="mt-4 space-y-4"
                        >
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="profile-name"
                                        className="text-xs font-semibold text-forest"
                                    >
                                        Full name
                                    </label>
                                    <input
                                        id="profile-name"
                                        type="text"
                                        value={draft.name}
                                        onChange={(event) => {
                                            setDraft((current) => ({
                                                ...current,
                                                name: event.target.value,
                                            }));
                                            setFieldErrors((current) => {
                                                const next = { ...current };
                                                delete next.name;
                                                return next;
                                            });
                                        }}
                                        disabled={isSaving}
                                        aria-invalid={Boolean(
                                            fieldErrors.name
                                        )}
                                        className="mt-1 h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                                    />
                                    {fieldErrors.name && (
                                        <p
                                            role="alert"
                                            className="mt-1.5 flex items-start gap-1 text-xs text-red-600"
                                        >
                                            <AlertCircle
                                                size={12}
                                                className="mt-0.5 shrink-0"
                                            />
                                            {fieldErrors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="profile-phone"
                                        className="flex items-center gap-1.5 text-xs font-semibold text-forest"
                                    >
                                        <Phone size={12} />
                                        Phone number
                                    </label>
                                    <input
                                        id="profile-phone"
                                        type="tel"
                                        value={draft.phoneNumber}
                                        onChange={(event) => {
                                            setDraft((current) => ({
                                                ...current,
                                                phoneNumber:
                                                    event.target.value,
                                            }));
                                            setFieldErrors((current) => {
                                                const next = { ...current };
                                                delete next.phoneNumber;
                                                return next;
                                            });
                                        }}
                                        disabled={isSaving}
                                        aria-invalid={Boolean(
                                            fieldErrors.phoneNumber
                                        )}
                                        className="mt-1 h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                                    />
                                    {fieldErrors.phoneNumber && (
                                        <p
                                            role="alert"
                                            className="mt-1.5 flex items-start gap-1 text-xs text-red-600"
                                        >
                                            <AlertCircle
                                                size={12}
                                                className="mt-0.5 shrink-0"
                                            />
                                            {fieldErrors.phoneNumber}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {successMessage && (
                                <p
                                    role="status"
                                    className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs leading-5 text-emerald-800"
                                >
                                    <CheckCircle2
                                        size={13}
                                        className="mt-0.5 shrink-0"
                                    />
                                    {successMessage}
                                </p>
                            )}

                            {errorMessage && (
                                <p
                                    role="alert"
                                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-5 text-red-700"
                                >
                                    {errorMessage}
                                </p>
                            )}

                            <div className="flex justify-end border-t border-border pt-4">
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-forest px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1B6747] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isSaving ? (
                                        <LoaderCircle
                                            size={15}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <CheckCircle2 size={15} />
                                    )}
                                    {isSaving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            ) : null}
        </div>
    );
}
