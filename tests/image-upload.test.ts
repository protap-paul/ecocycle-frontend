import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
    MAX_IMAGE_UPLOAD_BYTES,
    validateImageFile,
} from "../src/components/shared/image-upload-utils.ts";

describe("validateImageFile", () => {
    it("accepts JPEG, PNG and WebP under the limit", () => {
        for (const type of ["image/jpeg", "image/png", "image/webp"]) {
            assert.equal(validateImageFile({ type, size: 1024 }), null);
        }
    });

    it("rejects unsupported MIME types", () => {
        for (const type of [
            "image/gif",
            "image/svg+xml",
            "application/pdf",
            "text/plain",
        ]) {
            assert.match(
                validateImageFile({ type, size: 1024 }) ?? "",
                /JPEG, PNG or WebP/
            );
        }
    });

    it("rejects oversized and empty files", () => {
        assert.match(
            validateImageFile({
                type: "image/png",
                size: MAX_IMAGE_UPLOAD_BYTES + 1,
            }) ?? "",
            /4 MB/
        );

        assert.match(
            validateImageFile({ type: "image/png", size: 0 }) ?? "",
            /non-empty/
        );
    });
});
