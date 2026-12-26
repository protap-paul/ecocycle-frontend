import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
    Bell,
    CheckCircle2,
    Recycle,
    Truck,
    Wallet,
    XCircle,
} from "lucide-react";

import { getNotificationTypeStyle } from "../src/components/notifications/notification-utils.ts";

describe("notification presentation mapping", () => {
    it("maps recycling completion to a positive icon and tone", () => {
        const style = getNotificationTypeStyle("RECYCLING_COMPLETED");

        assert.equal(style.icon, Recycle);
        assert.equal(style.className, "bg-emerald-50 text-emerald-700");
    });

    it("keeps existing notification mappings unchanged", () => {
        const approved = getNotificationTypeStyle("REQUEST_APPROVED");
        assert.equal(approved.icon, CheckCircle2);
        assert.equal(approved.className, "bg-emerald-50 text-emerald-700");

        const rejected = getNotificationTypeStyle("REQUEST_REJECTED");
        assert.equal(rejected.icon, XCircle);
        assert.equal(rejected.className, "bg-red-50 text-red-600");

        assert.equal(
            getNotificationTypeStyle("REQUEST_ASSIGNED").icon,
            Truck
        );
        assert.equal(
            getNotificationTypeStyle("PAYMENT_SUCCESS").icon,
            Wallet
        );

        const fallback = getNotificationTypeStyle("UNKNOWN_TYPE");
        assert.equal(fallback.icon, Bell);
        assert.equal(fallback.className, "bg-slate-100 text-slate-600");
    });
});
