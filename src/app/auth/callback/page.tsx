import { Suspense } from "react";

import AuthVisual from "@/components/auth/AuthVisual";
import OAuthCallbackHandler from "@/components/auth/OAuthCallbackHandler";

export default function AuthCallbackPage() {
    return (
        <main className="min-h-screen bg-cream lg:grid lg:h-dvh lg:min-h-0 lg:grid-cols-2 lg:overflow-hidden">
            <AuthVisual />

            <section className="flex min-h-screen items-center justify-center px-5 py-8 sm:px-8 lg:h-dvh lg:min-h-0 lg:overflow-hidden lg:px-10 lg:py-4 xl:px-16">
                <div className="w-full max-w-md">
                    <Suspense
                        fallback={
                            <div className="py-12 text-center text-sm font-medium text-forest">
                                Completing your sign-in...
                            </div>
                        }
                    >
                        <OAuthCallbackHandler />
                    </Suspense>
                </div>
            </section>
        </main>
    );
}
