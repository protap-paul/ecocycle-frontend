
import type { ReactNode } from "react";

import AuthVisual from "@/components/auth/AuthVisual";

type AuthLayoutProps = {
    children: ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <main className="min-h-screen bg-cream lg:grid lg:h-dvh lg:min-h-0 lg:grid-cols-2 lg:overflow-hidden">
            {/* Left visual panel */}
            <AuthVisual />

            {/* Right form panel */}
            <section className="flex min-h-screen items-center justify-center px-5 py-8 sm:px-8 lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:px-10 lg:py-4 xl:px-16">
                <div className="w-full max-w-md">
                    {children}
                </div>
            </section>
        </main>
    );
}
