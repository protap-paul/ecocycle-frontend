"use client";

import { useState, type FormEvent } from "react";
import {
    Check,
    Copy,
    KeyRound,
    LoaderCircle,
    Sparkles,
    UserPlus,
    X,
} from "lucide-react";

import PasswordInput from "@/components/auth/PasswordInput";

import type { CreateOperatorInput } from "@/types/operator";

type CreateOperatorFormProps = {
    onSubmit: (data: CreateOperatorInput) => Promise<void>;
    onCancel: () => void;
    isSubmitting: boolean;
};

const UPPERCASE = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const ALL_CHARACTERS = `${UPPERCASE}${LOWERCASE}${DIGITS}`;

const secureRandomIndex = (max: number): number => {
    const buffer = new Uint32Array(1);
    crypto.getRandomValues(buffer);

    return (buffer[0] ?? 0) % max;
};

const pickCharacter = (characters: string): string =>
    characters[secureRandomIndex(characters.length)] ?? "";

// Generate a strong temporary password (letters + numbers)
const generateTemporaryPassword = (): string => {
    const characters = Array.from({ length: 12 }, () =>
        pickCharacter(ALL_CHARACTERS)
    );

    // Guarantee the backend complexity requirements
    characters[0] = pickCharacter(UPPERCASE);
    characters[1] = pickCharacter(LOWERCASE);
    characters[2] = pickCharacter(DIGITS);

    // Shuffle with cryptographically secure randomness
    for (let index = characters.length - 1; index > 0; index -= 1) {
        const swapIndex = secureRandomIndex(index + 1);
        const current = characters[index];

        characters[index] = characters[swapIndex];
        characters[swapIndex] = current;
    }

    return characters.join("");
};

export default function CreateOperatorForm({
    onSubmit,
    onCancel,
    isSubmitting,
}: CreateOperatorFormProps) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [temporaryPassword, setTemporaryPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isCopied, setIsCopied] = useState(false);

    const handleGeneratePassword = () => {
        const password = generateTemporaryPassword();

        setTemporaryPassword(password);
        setConfirmPassword(password);
        setIsCopied(false);
    };

    const handleCopyPassword = async () => {
        if (!temporaryPassword) return;

        try {
            await navigator.clipboard.writeText(temporaryPassword);
            setIsCopied(true);
            window.setTimeout(() => setIsCopied(false), 2000);
        } catch {
            setErrorMessage(
                "Unable to copy the password. Please copy it manually."
            );
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage("");

        const trimmedName = name.trim();
        const trimmedEmail = email.trim().toLowerCase();
        const trimmedPhone = phoneNumber.trim();

        if (trimmedName.length < 2) {
            setErrorMessage("Full name must be at least 2 characters.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            setErrorMessage("Enter a valid email address.");
            return;
        }

        const phoneDigits = trimmedPhone.replace(/\D/g, "");

        if (phoneDigits.length < 10 || phoneDigits.length > 15) {
            setErrorMessage(
                "Phone number must contain between 10 and 15 digits."
            );
            return;
        }

        if (
            temporaryPassword.length < 8 ||
            temporaryPassword.length > 128
        ) {
            setErrorMessage(
                "Temporary password must be between 8 and 128 characters."
            );
            return;
        }

        if (
            !/[A-Za-z]/.test(temporaryPassword) ||
            !/[0-9]/.test(temporaryPassword)
        ) {
            setErrorMessage(
                "Temporary password must contain at least one letter and one number."
            );
            return;
        }

        if (temporaryPassword !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        try {
            await onSubmit({
                name: trimmedName,
                email: trimmedEmail,
                phoneNumber: trimmedPhone,
                temporaryPassword,
            });
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to create the operator account."
            );
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <UserPlus size={13} />
                        Create Operator
                    </div>

                    <h2 className="text-xl font-bold text-forest">
                        New Operator Account
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        The operator signs in through Better Auth with the
                        operator role.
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
                    htmlFor="operator-name"
                    className="text-sm font-semibold text-forest"
                >
                    Full Name *
                </label>

                <input
                    id="operator-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Rahim Ahmed"
                    disabled={isSubmitting}
                    className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <label
                        htmlFor="operator-email"
                        className="text-sm font-semibold text-forest"
                    >
                        Email Address *
                    </label>

                    <input
                        id="operator-email"
                        type="email"
                        required
                        maxLength={254}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="operator@ecocycle.com"
                        disabled={isSubmitting}
                        className="h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:opacity-60"
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="operator-phone"
                        className="text-sm font-semibold text-forest"
                    >
                        Phone Number *
                    </label>

                    <input
                        id="operator-phone"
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
            </div>

            <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                        htmlFor="operator-temporary-password"
                        className="text-sm font-semibold text-forest"
                    >
                        Temporary Password *
                    </label>

                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={handleGeneratePassword}
                            disabled={isSubmitting}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:opacity-50"
                        >
                            <Sparkles size={13} />
                            Generate
                        </button>

                        <button
                            type="button"
                            onClick={() => void handleCopyPassword()}
                            disabled={isSubmitting || !temporaryPassword}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 disabled:opacity-50"
                        >
                            {isCopied ? (
                                <Check size={13} />
                            ) : (
                                <Copy size={13} />
                            )}
                            {isCopied ? "Copied" : "Copy"}
                        </button>
                    </div>
                </div>

                <PasswordInput
                    id="operator-temporary-password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={temporaryPassword}
                    onChange={(event) =>
                        setTemporaryPassword(event.target.value)
                    }
                    placeholder="At least 8 characters with a letter and a number"
                    disabled={isSubmitting}
                />
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="operator-confirm-password"
                    className="text-sm font-semibold text-forest"
                >
                    Confirm Temporary Password *
                </label>

                <PasswordInput
                    id="operator-confirm-password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) =>
                        setConfirmPassword(event.target.value)
                    }
                    placeholder="Re-enter the temporary password"
                    disabled={isSubmitting}
                />
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-100 bg-amber-50/70 p-3.5">
                <KeyRound
                    size={17}
                    className="mt-0.5 shrink-0 text-amber-700"
                />

                <p className="text-xs leading-5 text-amber-800">
                    Share this temporary password with the operator through a
                    secure channel. They must change it after their first
                    sign-in. The password is hashed by Better Auth and is
                    never returned by the API.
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
                        <UserPlus size={16} />
                    )}

                    {isSubmitting ? "Creating..." : "Create Operator"}
                </button>
            </div>
        </form>
    );
}
