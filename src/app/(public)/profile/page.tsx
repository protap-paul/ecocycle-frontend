
import type { Metadata } from "next";

import SessionGuard from "@/components/auth/SessionGuard";
import AccountProfileView from "@/components/shared/AccountProfileView";

export const metadata: Metadata = {
    title: "My Profile | EcoCycle",
    description:
        "Review your EcoCycle account details and open your role-based dashboard.",
};

export default function ProfilePage() {
    return (
        <SessionGuard>
            <AccountProfileView />
        </SessionGuard>
    );
}
