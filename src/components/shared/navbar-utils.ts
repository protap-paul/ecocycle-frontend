export type EcoCycleRole = "customer" | "operator" | "admin";

export const PUBLIC_NAV_LINKS = [
    { label: "Home", href: "/#home" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Categories", href: "/waste-categories" },
] as const;

export const DASHBOARD_ROUTES: Record<EcoCycleRole, string> = {
    customer: "/dashboard",
    operator: "/operator/dashboard",
    admin: "/admin/dashboard",
};

export const ROLE_LABELS: Record<EcoCycleRole, string> = {
    customer: "Customer",
    operator: "Operator",
    admin: "Administrator",
};

export const PROFILE_ROUTE = "/profile";

export function isEcoCycleRole(role: unknown): role is EcoCycleRole {
    return typeof role === "string" && Object.hasOwn(DASHBOARD_ROUTES, role);
}

export function getDashboardHref(role: unknown): string | null {
    return isEcoCycleRole(role) ? DASHBOARD_ROUTES[role] : null;
}

export function getRoleLabel(role: unknown): string | null {
    return isEcoCycleRole(role) ? ROLE_LABELS[role] : null;
}

export type SessionUserLike = {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: unknown;
} | null | undefined;

export type NavbarAuthView = {
    isAuthenticated: boolean;
    dashboardHref: string | null;
    displayName: string;
    roleLabel: string | null;
    initial: string;
};

export function getNavbarAuthView(user: SessionUserLike): NavbarAuthView {
    const displayName = user?.name?.trim() || "EcoCycle User";

    return {
        isAuthenticated: Boolean(user),
        dashboardHref: getDashboardHref(user?.role),
        displayName,
        roleLabel: getRoleLabel(user?.role),
        initial: displayName[0]?.toUpperCase() || "U",
    };
}
