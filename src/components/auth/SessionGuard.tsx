
"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

type SessionGuardProps = {
    children: ReactNode;
};

export default function SessionGuard({ children }: SessionGuardProps) {
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login");
        }
    }, [isPending, session, router]);

    if (isPending || !session) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-cream">
                <p className="text-sm font-medium text-forest">
                    Verifying your session...
                </p>
            </main>
        );
    }

    return <>{children}</>;
}
