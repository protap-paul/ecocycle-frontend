
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
    ArrowRight,
    CheckCircle2,
    Leaf,
    Recycle,
    ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PasswordInput from "@/components/auth/PasswordInput";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { authClient } from "@/lib/auth-client";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.09 },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.45, ease: "easeOut" as const },
    },
};

export default function RegisterForm() {
    const router = useRouter();

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        const formData = new FormData(event.currentTarget);

        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "")
            .trim()
            .toLowerCase();
        const phoneNumber = String(
            formData.get("phoneNumber") ?? ""
        ).trim();
        const password = String(formData.get("password") ?? "");
        const confirmPassword = String(
            formData.get("confirmPassword") ?? ""
        );

        if (!name || !email || !phoneNumber || !password) {
            setErrorMessage("Please complete all required fields.");
            return;
        }

        if (password.length < 8) {
            setErrorMessage(
                "Password must contain at least 8 characters."
            );
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        try {
            setIsSubmitting(true);

            const { error } = await authClient.signUp.email({
                name,
                email,
                password,
                phoneNumber,
                callbackURL: "/dashboard",
            });

            if (error) {
                setErrorMessage(
                    error.message || "Registration failed. Please try again."
                );
                return;
            }

            setSuccessMessage(
                "Your account has been created successfully. Redirecting..."
            );

            router.replace("/dashboard");
            router.refresh();
        } catch {
            setErrorMessage(
                "Unable to connect to the server. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full"
        >
            {/* Brand for mobile */}
            <motion.div
                variants={itemVariants}
                className="mb-5 flex items-center gap-3 lg:hidden"
            >
                <div className="flex size-10 items-center justify-center rounded-xl bg-forest text-white shadow-lg shadow-forest/15">
                    <Recycle size={22} />
                </div>
                <span className="text-xl font-bold tracking-tight text-forest">
                    EcoCycle
                </span>
            </motion.div>

            {/* Heading */}
            <motion.div variants={itemVariants} className="mb-5">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald/15 bg-mint/60 px-3 py-1.5 text-xs font-semibold text-forest">
                    <Leaf size={14} />
                    JOIN THE GREEN MOVEMENT
                </div>

                <h1 className="text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
                    Create your account
                </h1>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Start your journey towards a cleaner and greener community.
                </p>
            </motion.div>

            {/* Registration form */}
            <motion.form
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                onSubmit={handleSubmit}
                className="space-y-3"
            >
                <motion.div variants={itemVariants} className="space-y-1.5">
                    <Label htmlFor="name">Full name</Label>
                    <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                        minLength={2}
                        disabled={isSubmitting}
                        className="h-10 rounded-xl border-border/80 bg-white px-4 transition-all focus-visible:border-emerald focus-visible:ring-emerald/20"
                    />
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-1.5">
                    <Label htmlFor="email">Email address</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        disabled={isSubmitting}
                        className="h-10 rounded-xl border-border/80 bg-white px-4 transition-all focus-visible:border-emerald focus-visible:ring-emerald/20"
                    />
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-1.5">
                    <Label htmlFor="phoneNumber">Phone number</Label>
                    <Input
                        id="phoneNumber"
                        name="phoneNumber"
                        type="tel"
                        placeholder="+8801XXXXXXXXX"
                        autoComplete="tel"
                        required
                        disabled={isSubmitting}
                        className="h-10 rounded-xl border-border/80 bg-white px-4 transition-all focus-visible:border-emerald focus-visible:ring-emerald/20"
                    />
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-1.5">
                    <Label htmlFor="password">Password</Label>
                    <PasswordInput
                        id="password"
                        name="password"
                        placeholder="Create a password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        disabled={isSubmitting}
                        className="h-10 rounded-xl border-border/80 bg-white px-4 focus-visible:border-emerald focus-visible:ring-emerald/20"
                    />
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-1.5">
                    <Label htmlFor="confirmPassword">Confirm password</Label>
                    <PasswordInput
                        id="confirmPassword"
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        disabled={isSubmitting}
                        className="h-10 rounded-xl border-border/80 bg-white px-4 focus-visible:border-emerald focus-visible:ring-emerald/20"
                    />
                </motion.div>

                {/* Feedback */}
                {errorMessage && (
                    <p
                        role="alert"
                        className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                    >
                        {errorMessage}
                    </p>
                )}

                {successMessage && (
                    <p
                        role="status"
                        className="rounded-lg border border-emerald/20 bg-mint/50 px-3 py-2 text-sm text-forest"
                    >
                        {successMessage}
                    </p>
                )}

                <motion.div variants={itemVariants} className="pt-1">
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="group h-11 w-full rounded-xl bg-forest text-sm font-semibold text-white shadow-lg shadow-forest/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald hover:shadow-emerald/20 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? "Creating account..." : "Create account"}

                        {!isSubmitting && (
                            <ArrowRight
                                size={17}
                                className="ml-1 transition-transform duration-300 group-hover:translate-x-1"
                            />
                        )}
                    </Button>
                </motion.div>
            </motion.form>

            {/* Divider */}
            <motion.div
                variants={itemVariants}
                className="my-4 flex items-center gap-4"
            >
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs font-medium text-muted-foreground">
                    OR CONTINUE WITH
                </span>
                <div className="h-px flex-1 bg-border" />
            </motion.div>

            <motion.div variants={itemVariants}>
                <GoogleSignInButton />
            </motion.div>

            {/* Login link */}
            <motion.div
                variants={itemVariants}
                className="mt-5 text-center text-sm text-muted-foreground"
            >
                Already have an account?{" "}
                <Link
                    href="/login"
                    className="font-semibold text-emerald transition-colors hover:text-forest"
                >
                    Sign in
                </Link>
            </motion.div>

            {/* Security information */}
            <motion.div
                variants={itemVariants}
                className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground"
            >
                <ShieldCheck size={15} className="text-emerald" />
                Your information is protected and secure.
            </motion.div>

            {/* Trust indicators */}
            <motion.div
                variants={itemVariants}
                className="mt-4 flex items-center justify-center gap-5 border-t border-border/60 pt-4 text-[11px] font-medium text-muted-foreground"
            >
                <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-emerald" />
                    Easy registration
                </span>
                <span className="flex items-center gap-1.5">
                    <Leaf size={13} className="text-emerald" />
                    Greener future
                </span>
            </motion.div>
        </motion.div>
    );
}
