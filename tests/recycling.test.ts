import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
    RECYCLING_STAGE_OPTIONS,
    buildRecyclingPayload,
    buildRecyclingQueuePath,
    buildRecyclingRows,
    canProcessRecycling,
    evaluateRecyclingWeights,
    getRecyclingDetailsPath,
    getRecyclingProcessPath,
    getRecyclingProgressLabel,
    getRecyclingStageLabel,
    isRecyclingDraftSaved,
    isRecyclingRecordEditable,
    parseWeightInput,
    type RecyclingFormRow,
} from "../src/components/dashboard/operator/recycling/recycling-utils.ts";

const row = (
    overrides: Partial<RecyclingFormRow> = {}
): RecyclingFormRow => ({
    categoryId: "507f1f77bcf86cd799439011",
    name: "Plastic",
    actualWeight: 10,
    recyclable: "6",
    nonRecyclable: "4",
    ...overrides,
});

describe("recycling queue helpers", () => {
    it("exposes the four backend stages", () => {
        assert.deepEqual(
            RECYCLING_STAGE_OPTIONS.map((option) => option.value),
            ["all", "ready", "pending", "processed"]
        );

        assert.equal(getRecyclingStageLabel("ready"), "Ready");
        assert.equal(getRecyclingStageLabel("pending"), "In Progress");
        assert.equal(getRecyclingStageLabel("processed"), "Processed");
    });

    it("builds the exact queue query path", () => {
        assert.equal(
            buildRecyclingQueuePath({
                stage: "all",
                page: 1,
                limit: 9,
            }),
            "?page=1&limit=9"
        );

        assert.equal(
            buildRecyclingQueuePath({
                stage: "pending",
                page: 2,
                limit: 9,
            }),
            "?stage=pending&page=2&limit=9"
        );
    });

    it("builds and encodes detail/process paths", () => {
        const requestId = "507f1f77bcf86cd799439011";

        assert.equal(
            getRecyclingDetailsPath(requestId),
            `/${requestId}`
        );
        assert.equal(
            getRecyclingProcessPath(requestId),
            `/${requestId}/process`
        );
        assert.equal(
            getRecyclingDetailsPath("a/b c"),
            "/a%2Fb%20c"
        );
    });
});

describe("recycling weight validation", () => {
    it("accepts non-negative values with at most two decimals", () => {
        for (const value of ["0", "10", "0.5", "1.25", "001.50"]) {
            assert.equal(
                parseWeightInput(value),
                Number(value),
                `${value} should be accepted`
            );
        }
    });

    it("rejects negatives, over-precision and non-numeric input", () => {
        for (const value of [
            "-1",
            "1.005",
            "",
            "abc",
            "1e2",
            ".5",
            "1.",
        ]) {
            assert.equal(
                parseWeightInput(value),
                null,
                `${value} should be rejected`
            );
        }
    });

    it("requires the split weights to equal the collected weight", () => {
        const balanced = evaluateRecyclingWeights({
            actualWeight: 10,
            recyclable: "6",
            nonRecyclable: "4",
        });

        assert.deepEqual(balanced.errors, []);
        assert.equal(balanced.remaining, 0);

        const remaining = evaluateRecyclingWeights({
            actualWeight: 10,
            recyclable: "5",
            nonRecyclable: "2",
        });

        assert.equal(remaining.remaining, 3);
        assert.ok(
            remaining.errors.some((message) =>
                message.includes("3 kg still unassigned")
            )
        );

        const over = evaluateRecyclingWeights({
            actualWeight: 10,
            recyclable: "8",
            nonRecyclable: "4",
        });

        assert.equal(over.remaining, -2);
        assert.ok(
            over.errors.some((message) =>
                message.includes("2 kg over")
            )
        );
    });

    it("supports zero-weight categories", () => {
        const result = evaluateRecyclingWeights({
            actualWeight: 0,
            recyclable: "0",
            nonRecyclable: "0",
        });

        assert.deepEqual(result.errors, []);
        assert.equal(result.remaining, 0);
    });
});

describe("buildRecyclingPayload", () => {
    it("contains only the backend-accepted fields", () => {
        const result = buildRecyclingPayload(
            [row(), row({ categoryId: "507f1f77bcf86cd799439012", actualWeight: 4, recyclable: "1", nonRecyclable: "3" })],
            "  Sorted at the depot.  "
        );

        assert.equal(result.isValid, true);
        assert.deepEqual(Object.keys(result.payload).sort(), [
            "items",
            "notes",
            "recyclingCenterId",
        ]);
        assert.equal(
            result.payload.notes,
            "Sorted at the depot."
        );
        assert.equal(result.payload.recyclingCenterId, null);

        for (const item of result.payload.items) {
            assert.deepEqual(Object.keys(item).sort(), [
                "categoryId",
                "nonRecyclableWeight",
                "recyclableWeight",
            ]);

            const serialized = JSON.stringify(item);

            assert.ok(!serialized.includes("actualWeight"));
            assert.ok(!serialized.includes("name"));
            assert.ok(!serialized.includes("processingStatus"));
        }
    });

    it("sends an empty notes value so saved notes can be cleared", () => {
        const result = buildRecyclingPayload([row()], "   ");

        assert.equal(result.payload.notes, "");
    });

    it("includes the selected center and clears it when empty", () => {
        const centerId = "507f1f77bcf86cd799439099";

        assert.equal(
            buildRecyclingPayload([row()], "", centerId).payload
                .recyclingCenterId,
            centerId
        );

        assert.equal(
            buildRecyclingPayload([row()], "", "").payload
                .recyclingCenterId,
            null
        );
    });

    it("reports per-category errors for invalid rows", () => {
        const result = buildRecyclingPayload(
            [
                row({ recyclable: "5" }),
                row({ categoryId: "507f1f77bcf86cd799439012", recyclable: "-1" }),
            ],
            ""
        );

        assert.equal(result.isValid, false);
        assert.ok(result.errors[row().categoryId]);
        assert.ok(result.errors["507f1f77bcf86cd799439012"]);
        assert.equal(result.payload.items.length, 0);
    });

    it("rejects duplicate category ids", () => {
        const result = buildRecyclingPayload([row(), row()], "");

        assert.equal(result.isValid, false);
        assert.ok(result.errors[row().categoryId]);
        assert.equal(result.payload.items.length, 1);
    });

    it("rejects overly long notes", () => {
        const result = buildRecyclingPayload([row()], "x".repeat(1001));

        assert.equal(result.isValid, false);
        assert.ok(result.errors.notes);
        assert.equal("notes" in result.payload, false);
    });

    it("keeps valid notes when another row is invalid", () => {
        const result = buildRecyclingPayload(
            [row({ recyclable: "5" })],
            "Depot note"
        );

        assert.equal(result.payload.notes, "Depot note");
    });
});

describe("recycling record state", () => {
    it("prefills rows from a previously saved record", () => {
        const rows = buildRecyclingRows(
            [
                {
                    categoryId: "507f1f77bcf86cd799439011",
                    name: "Plastic",
                    actualWeight: 10,
                },
                {
                    categoryId: "507f1f77bcf86cd799439012",
                    name: "Paper",
                    actualWeight: null,
                },
            ],
            [
                {
                    categoryId: "507f1f77bcf86cd799439011",
                    recyclableWeight: 7,
                    nonRecyclableWeight: 3,
                },
            ]
        );

        assert.deepEqual(rows[0], {
            categoryId: "507f1f77bcf86cd799439011",
            name: "Plastic",
            actualWeight: 10,
            recyclable: "7",
            nonRecyclable: "3",
        });
        assert.deepEqual(rows[1], {
            categoryId: "507f1f77bcf86cd799439012",
            name: "Paper",
            actualWeight: 0,
            recyclable: "",
            nonRecyclable: "",
        });
    });

    it("keeps processed records immutable", () => {
        assert.equal(isRecyclingRecordEditable("PENDING"), true);
        assert.equal(isRecyclingRecordEditable("PROCESSED"), false);
        assert.equal(isRecyclingRecordEditable(null), true);
    });

    it("detects unsaved draft changes", () => {
        const record = {
            items: [
                {
                    categoryId: row().categoryId,
                    recyclableWeight: 6,
                    nonRecyclableWeight: 4,
                },
            ],
            notes: "Saved note",
        };

        const savedDraft = buildRecyclingPayload(
            [row()],
            "Saved note"
        ).payload;

        assert.equal(
            isRecyclingDraftSaved(savedDraft, record),
            true
        );

        assert.equal(
            isRecyclingDraftSaved(
                buildRecyclingPayload(
                    [row({ recyclable: "5", nonRecyclable: "5" })],
                    "Saved note"
                ).payload,
                record
            ),
            false
        );

        assert.equal(
            isRecyclingDraftSaved(
                buildRecyclingPayload([row()], "Changed note")
                    .payload,
                record
            ),
            false
        );

        assert.equal(
            isRecyclingDraftSaved(
                buildRecyclingPayload(
                    [row()],
                    "Saved note",
                    "507f1f77bcf86cd799439099"
                ).payload,
                record
            ),
            false
        );

        assert.equal(isRecyclingDraftSaved(savedDraft, null), false);
    });

    it("only enables processing for a saved, valid, pending record", () => {
        const base = {
            canRecycle: true,
            recordStatus: "PENDING",
            hasUnsavedChanges: false,
            hasValidDraft: true,
        };

        assert.equal(canProcessRecycling(base), true);

        assert.equal(
            canProcessRecycling({ ...base, canRecycle: false }),
            false
        );
        assert.equal(
            canProcessRecycling({ ...base, recordStatus: "PROCESSED" }),
            false
        );
        assert.equal(
            canProcessRecycling({ ...base, recordStatus: null }),
            false
        );
        assert.equal(
            canProcessRecycling({ ...base, hasUnsavedChanges: true }),
            false
        );
        assert.equal(
            canProcessRecycling({ ...base, hasValidDraft: false }),
            false
        );
    });

    it("formats processing progress", () => {
        assert.equal(
            getRecyclingProgressLabel(1, 3),
            "1/3 categories processed"
        );
        assert.equal(getRecyclingProgressLabel(0, 0), "No categories");
    });
});
