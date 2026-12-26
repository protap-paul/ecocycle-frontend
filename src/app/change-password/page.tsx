"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    CheckCircle2,
    KeyRound,
    Leaf,
    LoaderCircle,
    ShieldCheck,
} from "lucide-react";

import PasswordInput from "@/components/auth/PasswordInput";
import { authClient } from "@/lib/auth-client";
import { markPasswordChanged } from "@/lib/api/auth-account";

export default function ChangePasswordPage() {
    const router = useRouter();

    const { data: session, isPending } = authClient.useSession();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const [statusNote, setStatusNote] = useState("");

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login");
        }
    }, [isPending, session, router]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage("");

        const formData = new FormData(event.currentTarget);

        const currentPassword = String(
            formData.get("currentPassword") ?? ""
        );
        const newPassword = String(formData.get("newPassword") ?? "");
        const confirmPassword = String(
            formData.get("confirmPassword") ?? ""
        );

        if (!currentPassword || !newPassword) {
            setErrorMessage("Please complete all required fields.");
            return;
        }

        if (newPassword.length < 8) {
            setErrorMessage(
                "New password must contain at least 8 characters."
            );
            return;
        }

        if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
            setErrorMessage(
                "New password must contain at least one letter and one number."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            setErrorMessage("New passwords do not match.");
            return;
        }

        if (newPassword === currentPassword) {
            setErrorMessage(
                "New password must be different from the current password."
            );
            return;
        }

        setIsSubmitting(true);

        try {
            const { error } = await authClient.changePassword({
                currentPassword,
                newPassword,
                revokeOtherSessions: true,
            });

            if (error) {
                setErrorMessage(
                    error.message ||
                        "Unable to change your password. Please try again."
                );
                return;
            }

            try {
                await markPasswordChanged();
            } catch {
                setStatusNote(
                    "Your password was changed, but your account status could not be updated. Please sign out and sign in again."
                );
            }

            setIsSuccess(true);
        } catch {
            setErrorMessage(
                "Unable to connect to the server. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isPending || !session) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-cream px-4">
                <div className="flex items-center gap-2 text-sm font-medium text-forest">
                    <LoaderCircle
                        size={18}
                        className="animate-spin text-emerald-600"
                    />
                    Verifying your session...
                </div>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
            <div className="w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-xl shadow-forest/5 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-forest text-white shadow-lg shadow-forest/15">
                        <KeyRound size={22} />
                    </div>

                    <div>
                        <p className="text-lg font-bold tracking-tight text-forest">
                            EcoCycle
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Secure your account
                        </p>
                    </div>
                </div>

                {isSuccess ? (
                    <div>
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                            <CheckCircle2 size={28} />
                        </div>

                        <h1 className="mt-4 text-2xl font-bold tracking-tight text-charcoal">
                            Password updated
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Your temporary password has been replaced. You
                            can now use EcoCycle with your new password.
                        </p>

                        {statusNote && (
                            <p
                                role="status"
                                className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800"
                            >
                                {statusNote}
                            </p>
                        )}

                        <Link
                            href="/"
                            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald"
                        >
                            Continue to EcoCycle
                        </Link>
                    </div>
                ) : (
                    <>
                        <h1 className="text-2xl font-bold tracking-tight text-charcoal">
                            Change your password
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            You signed in with a temporary password. Set a
                            new password to continue.
                        </p>

                        <form
                            onSubmit={handleSubmit}
                            className="mt-6 space-y-4"
                        >
                            <div className="space-y-2">
                                <label
                                    htmlFor="currentPassword"
                                    className="text-sm font-semibold text-forest"
                                >
                                    Current / temporary password
                                </label>

                                <PasswordInput
                                    id="currentPassword"
                                    name="currentPassword"
                                    autoComplete="current-password"
                                    required
                                    disabled={isSubmitting}
                                    placeholder="Enter your temporary password"
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="newPassword"
                                    className="text-sm font-semibold text-forest"
                                >
                                    New password
                                </label>

                                <PasswordInput
                                    id="newPassword"
                                    name="newPassword"
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    maxLength={128}
                                    disabled={isSubmitting}
                                    placeholder="At least 8 characters with a letter and a number"
                                />
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="confirmPassword"
                                    className="text-sm font-semibold text-forest"
                                >
                                    Confirm new password
                                </label>

                                <PasswordInput
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    maxLength={128}
                                    disabled={isSubmitting}
                                    placeholder="Re-enter your new password"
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

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting && (
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                )}
                                {isSubmitting
                                    ? "Updating password..."
                                    : "Update Password"}
                            </button>
                        </form>
                    </>
                )}

                <div className="mt-6 flex items-center justify-center gap-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
                    <ShieldCheck size={14} className="text-emerald" />
                    Protected by Better Auth
                    <Leaf size={13} className="text-emerald" />
                    EcoCycle
                </div>
            </div>
        </main>
    );
}
