import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildRecyclingVisibilityViewModel } from "../src/components/dashboard/shared/recycling-visibility-utils.ts";

import type { RecyclingVisibilityDetails } from "@/types/recycling";

const buildRecycling = (
    overrides: Partial<RecyclingVisibilityDetails> = {}
): RecyclingVisibilityDetails => ({
    processingStatus: "PROCESSED",
    items: [
        {
            name: "Plastic",
            actualWeight: 10,
            recyclableWeight: 6,
            nonRecyclableWeight: 4,
        },
    ],
    recycledWeight: 6,
    nonRecycledWeight: 4,
    totalActualWeight: 10,
    notes: "Sorted at the depot.",
    recyclingCenterName: "Dhaka Recycling Center",
    processedAt: "2026-02-03T10:30:00.000Z",
    ...overrides,
});

// The same view model and summary component are used by the Customer and
// Admin request details UIs.
describe("shared Customer/Admin recycling visibility", () => {
    it("shows a pending state when recycling is null", () => {
        const viewModel = buildRecyclingVisibilityViewModel(null);

        assert.equal(viewModel.state, "pending");
        assert.equal(viewModel.totals, null);
        assert.deepEqual(viewModel.rows, []);
        assert.equal(viewModel.notes, null);
        assert.equal(viewModel.centerName, null);
        assert.equal(viewModel.processedAt, null);
    });

    it("does not present a PENDING record as completed", () => {
        const viewModel = buildRecyclingVisibilityViewModel(
            buildRecycling({ processingStatus: "PENDING" })
        );

        assert.equal(viewModel.state, "pending");
        assert.equal(viewModel.totals, null);
        assert.deepEqual(viewModel.rows, []);
    });

    it("builds the completed summary", () => {
        const viewModel = buildRecyclingVisibilityViewModel(
            buildRecycling()
        );

        assert.equal(viewModel.state, "completed");
        assert.equal(viewModel.statusLabel, "Processed");
        assert.equal(
            viewModel.processedAt,
            "2026-02-03T10:30:00.000Z"
        );
        assert.deepEqual(viewModel.totals, {
            actualWeight: 10,
            recyclableWeight: 6,
            nonRecyclableWeight: 4,
        });
    });

    it("maps multiple category rows", () => {
        const viewModel = buildRecyclingVisibilityViewModel(
            buildRecycling({
                items: [
                    {
                        name: "Plastic",
                        actualWeight: 10,
                        recyclableWeight: 6,
                        nonRecyclableWeight: 4,
                    },
                    {
                        name: "Paper",
                        actualWeight: 4,
                        recyclableWeight: 1,
                        nonRecyclableWeight: 3,
                    },
                    {
                        name: "Glass",
                        actualWeight: 2,
                        recyclableWeight: 2,
                        nonRecyclableWeight: 0,
                    },
                ],
            })
        );

        assert.equal(viewModel.rows.length, 3);
        assert.deepEqual(
            viewModel.rows.map((row) => row.name),
            ["Plastic", "Paper", "Glass"]
        );
        assert.deepEqual(
            viewModel.rows.map((row) => row.recyclableWeight),
            [6, 1, 2]
        );
        assert.equal(
            new Set(viewModel.rows.map((row) => row.key)).size,
            3
        );
    });

    it("shows notes and center name only when present", () => {
        const withOptional = buildRecyclingVisibilityViewModel(
            buildRecycling({
                notes: "  Line one\nLine two  ",
                recyclingCenterName: "  Dhaka Center  ",
            })
        );

        assert.equal(withOptional.notes, "Line one\nLine two");
        assert.equal(withOptional.centerName, "Dhaka Center");

        const withoutOptional = buildRecyclingVisibilityViewModel(
            buildRecycling({
                notes: "   ",
                recyclingCenterName: null,
            })
        );

        assert.equal(withoutOptional.notes, null);
        assert.equal(withoutOptional.centerName, null);
    });

    it("renders zero weights as zero, not as missing", () => {
        const viewModel = buildRecyclingVisibilityViewModel(
            buildRecycling({
                items: [
                    {
                        name: "Glass",
                        actualWeight: 0,
                        recyclableWeight: 0,
                        nonRecyclableWeight: 0,
                    },
                ],
                recycledWeight: 0,
                nonRecycledWeight: 0,
                totalActualWeight: 0,
            })
        );

        assert.deepEqual(viewModel.totals, {
            actualWeight: 0,
            recyclableWeight: 0,
            nonRecyclableWeight: 0,
        });
        assert.equal(viewModel.rows[0]?.actualWeight, 0);
        assert.equal(viewModel.rows[0]?.recyclableWeight, 0);
        assert.equal(viewModel.rows[0]?.nonRecyclableWeight, 0);
    });

    it("handles an optional processed date safely", () => {
        assert.equal(
            buildRecyclingVisibilityViewModel(
                buildRecycling({ processedAt: null })
            ).processedAt,
            null
        );

        assert.equal(
            buildRecyclingVisibilityViewModel(
                buildRecycling({ processedAt: "not-a-date" })
            ).processedAt,
            null
        );

        assert.equal(
            buildRecyclingVisibilityViewModel(
                buildRecycling({
                    processedAt: "2026-05-01T08:00:00.000Z",
                })
            ).processedAt,
            "2026-05-01T08:00:00.000Z"
        );
    });

    it("never fabricates invalid weights", () => {
        const viewModel = buildRecyclingVisibilityViewModel(
            buildRecycling({
                items: [
                    {
                        name: "Plastic",
                        actualWeight: Number.NaN,
                        recyclableWeight: -1,
                        nonRecyclableWeight: Infinity,
                    },
                ],
                recycledWeight: Number.NaN,
                nonRecycledWeight: -1,
                totalActualWeight: Infinity,
            })
        );

        assert.equal(viewModel.rows[0]?.actualWeight, null);
        assert.equal(viewModel.rows[0]?.recyclableWeight, null);
        assert.equal(viewModel.rows[0]?.nonRecyclableWeight, null);
        assert.deepEqual(viewModel.totals, {
            actualWeight: null,
            recyclableWeight: null,
            nonRecyclableWeight: null,
        });
    });
});
