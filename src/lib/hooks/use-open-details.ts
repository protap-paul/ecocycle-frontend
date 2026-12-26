"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export type AdminDetailResource =
    | "category"
    | "operator"
    | "area"
    | "request";

export interface AdminOpenDetailsPayload {
    resource: AdminDetailResource;
    id: string;
}

const OPEN_DETAILS_EVENT = "ecocycle:admin-open-details";

/**
 * Opens an existing details modal from the global search.
 *
 * Cross-page navigation uses the page's existing route plus `?view=<id>`
 * (read on mount). Same-page selections emit a small event instead, because
 * a query-only navigation does not remount the page.
 */
export const requestOpenDetails = (
    resource: AdminDetailResource,
    id: string
): void => {
    if (typeof window === "undefined") {
        return;
    }

    window.dispatchEvent(
        new CustomEvent<AdminOpenDetailsPayload>(OPEN_DETAILS_EVENT, {
            detail: { resource, id },
        })
    );
};

export const useOpenDetailsFromQuery = (
    resource: AdminDetailResource,
    onOpen: (id: string) => void
): void => {
    const router = useRouter();
    const pathname = usePathname();

    // Cross-page selection: /admin/<resource>?view=<id>
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const viewId = params.get("view");

        if (!viewId) {
            return;
        }

        onOpen(viewId);

        params.delete("view");

        const query = params.toString();

        router.replace(query ? `${pathname}?${query}` : pathname, {
            scroll: false,
        });
    }, [onOpen, pathname, router]);

    // Same-page selection from the command palette
    useEffect(() => {
        const handleOpenDetails = (event: Event) => {
            const detail = (
                event as CustomEvent<AdminOpenDetailsPayload>
            ).detail;

            if (
                !detail ||
                detail.resource !== resource ||
                !detail.id
            ) {
                return;
            }

            onOpen(detail.id);
        };

        window.addEventListener(OPEN_DETAILS_EVENT, handleOpenDetails);

        return () => {
            window.removeEventListener(
                OPEN_DETAILS_EVENT,
                handleOpenDetails
            );
        };
    }, [onOpen, resource]);
};
