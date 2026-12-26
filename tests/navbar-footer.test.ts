import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";

import {
    DASHBOARD_ROUTES,
    getDashboardHref,
    getNavbarAuthView,
    getRoleLabel,
    isEcoCycleRole,
    PROFILE_ROUTE,
    PUBLIC_NAV_LINKS,
    ROLE_LABELS,
} from "../src/components/shared/navbar-utils.ts";
import {
    FOOTER_CONTACT,
    FOOTER_LEGAL_LINKS,
    FOOTER_QUICK_LINKS,
    FOOTER_SOCIAL_LINKS,
    getCategoryHref,
} from "../src/components/shared/footer-utils.ts";

const frontendRoot = process.cwd();
const readSource = (relativePath: string) =>
    readFileSync(resolve(frontendRoot, relativePath), "utf8");

describe("navbar public links and auth views", () => {
    it("exposes all required public navigation links", () => {
        assert.deepEqual(
            PUBLIC_NAV_LINKS.map((link) => link.label),
            ["Home", "About Us", "Services", "Categories"]
        );

        assert.deepEqual(
            PUBLIC_NAV_LINKS.map((link) => link.href),
            ["/#home", "/about", "/services", "/waste-categories"]
        );
    });

    it("maps each authenticated role to its exact dashboard route", () => {
        assert.equal(getDashboardHref("customer"), "/dashboard");
        assert.equal(getDashboardHref("operator"), "/operator/dashboard");
        assert.equal(getDashboardHref("admin"), "/admin/dashboard");

        assert.deepEqual(DASHBOARD_ROUTES, {
            customer: "/dashboard",
            operator: "/operator/dashboard",
            admin: "/admin/dashboard",
        });
    });

    it("does not expose a dashboard route for unknown or missing roles", () => {
        for (const role of [null, undefined, "", "guest", "ADMIN", 42]) {
            assert.equal(isEcoCycleRole(role), false);
            assert.equal(getDashboardHref(role), null);
            assert.equal(getRoleLabel(role), null);
        }
    });

    it("reports role labels for each valid role", () => {
        assert.equal(getRoleLabel("customer"), ROLE_LABELS.customer);
        assert.equal(getRoleLabel("operator"), ROLE_LABELS.operator);
        assert.equal(getRoleLabel("admin"), ROLE_LABELS.admin);
    });

    it("hides authenticated state and dashboard destination when logged out", () => {
        assert.deepEqual(getNavbarAuthView(null), {
            isAuthenticated: false,
            dashboardHref: null,
            displayName: "EcoCycle User",
            roleLabel: null,
            initial: "E",
        });
    });

    it("provides profile details and role-correct dashboard for each role", () => {
        const cases = [
            {
                user: {
                    name: "  Maya Rahman  ",
                    email: "maya@example.com",
                    role: "customer",
                },
                dashboardHref: "/dashboard",
                roleLabel: "Customer",
                initial: "M",
            },
            {
                user: {
                    name: "Operator One",
                    email: "operator@example.com",
                    role: "operator",
                },
                dashboardHref: "/operator/dashboard",
                roleLabel: "Operator",
                initial: "O",
            },
            {
                user: {
                    name: "Admin One",
                    email: "admin@example.com",
                    role: "admin",
                },
                dashboardHref: "/admin/dashboard",
                roleLabel: "Administrator",
                initial: "A",
            },
        ];

        for (const testCase of cases) {
            const view = getNavbarAuthView(testCase.user);

            assert.equal(view.isAuthenticated, true);
            assert.equal(view.dashboardHref, testCase.dashboardHref);
            assert.equal(view.roleLabel, testCase.roleLabel);
            assert.equal(view.initial, testCase.initial);
        }
    });

    it("keeps authenticated users without a recognized role from seeing protected links", () => {
        const view = getNavbarAuthView({
            name: "Mystery User",
            role: "unknown",
        });

        assert.equal(view.isAuthenticated, true);
        assert.equal(view.dashboardHref, null);
        assert.equal(view.roleLabel, null);
    });

    it("wires the navbar to the live Better Auth session", () => {
        const navbar = readSource("src/components/shared/Navbar.tsx");

        assert.match(navbar, /authClient\.useSession\(\)/);
        assert.match(navbar, /authClient\.signOut\(\)/);
        assert.match(navbar, /refetch\(\)/);
        assert.match(navbar, /getNavbarAuthView/);
        assert.match(navbar, /aria-haspopup="menu"/);
        assert.match(navbar, /aria-controls="navbar-mobile-menu"/);
        assert.doesNotMatch(navbar, /href="\/login"[^\n]*\}/);
    });
});

describe("footer links, categories and legal routes", () => {
    it("points quick links to existing public pages", () => {
        assert.deepEqual(
            FOOTER_QUICK_LINKS.map((link) => link.href),
            ["/#home", "/about", "/services", "/waste-categories"]
        );

        for (const link of FOOTER_QUICK_LINKS) {
            const path = link.href.split("#")[0];

            if (path === "/") {
                assert.ok(
                    existsSync(resolve(frontendRoot, "src/app/(public)/page.tsx"))
                );
            } else {
                assert.ok(
                    existsSync(
                        resolve(
                            frontendRoot,
                            `src/app/(public)${path}/page.tsx`
                        )
                    ),
                    `${link.href} should have a page`
                );
            }
        }
    });

    it("provides working privacy policy and terms routes", () => {
        assert.deepEqual(
            FOOTER_LEGAL_LINKS.map((link) => link.href),
            ["/privacy-policy", "/terms-and-conditions"]
        );

        for (const link of FOOTER_LEGAL_LINKS) {
            assert.ok(
                existsSync(
                    resolve(
                        frontendRoot,
                        `src/app/(public)${link.href}/page.tsx`
                    )
                ),
                `${link.href} should exist`
            );
        }
    });

    it("builds encoded deep links for dynamic category names", () => {
        assert.equal(
            getCategoryHref("Organic Waste"),
            "/waste-categories?category=Organic%20Waste"
        );
        assert.equal(
            getCategoryHref("  E-Waste & Glass  "),
            "/waste-categories?category=E-Waste%20%26%20Glass"
        );
    });

    it("uses valid contact destinations and generic social platform URLs", () => {
        assert.match(FOOTER_CONTACT.emailHref, /^mailto:[^@\s]+@[^@\s]+$/);
        assert.match(FOOTER_CONTACT.phoneHref, /^tel:\+?\d+$/);
        assert.ok(FOOTER_CONTACT.email.length > 0);
        assert.ok(FOOTER_CONTACT.phone.length > 0);

        assert.deepEqual(
            FOOTER_SOCIAL_LINKS.map((link) => link.label),
            ["Facebook", "Instagram", "LinkedIn"]
        );

        for (const social of FOOTER_SOCIAL_LINKS) {
            assert.ok(
                /^https:\/\/(facebook|instagram|linkedin)\.com\/$/.test(
                    social.href
                ),
                `${social.href} should be a valid generic platform URL`
            );
        }
    });

    it("loads active categories from the existing API instead of hardcoding records", () => {
        const footer = readSource("src/components/shared/Footer.tsx");

        assert.match(footer, /getActiveWasteCategories/);
        assert.match(footer, /getCategoryHref\(category\.name\)/);
        assert.doesNotMatch(footer, /Organic Waste/);
        assert.doesNotMatch(footer, /E-Waste/);
    });

    it("supports category deep links on the waste categories page", () => {
        const grid = readSource(
            "src/components/waste-categories/CategoriesGrid.tsx"
        );
        const page = readSource("src/app/(public)/waste-categories/page.tsx");

        assert.match(grid, /useSearchParams\(\)/);
        assert.match(grid, /searchParams\.get\("category"\)/);
        assert.match(page, /<Suspense/);
    });

    it("provides an authenticated profile destination for every role", () => {
        assert.equal(PROFILE_ROUTE, "/profile");
        assert.ok(
            existsSync(
                resolve(frontendRoot, "src/app/(public)/profile/page.tsx")
            )
        );
    });
});
