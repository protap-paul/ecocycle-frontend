import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const readSource = (path: string): string =>
    readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("custom error pages", () => {
    it("provides a custom 404 page", () => {
        const source = readSource("src/app/not-found.tsx");
        assert.match(source, /404 · PAGE NOT FOUND/);
        assert.match(source, /StatusErrorCard/);
    });

    it("provides custom 500 error boundaries", () => {
        const routeError = readSource("src/app/error.tsx");
        const globalError = readSource("src/app/global-error.tsx");

        assert.match(routeError, /"use client"/);
        assert.match(routeError, /500 · SOMETHING WENT WRONG/);
        assert.match(routeError, /onRetry=\{retry\}/);

        assert.match(globalError, /"use client"/);
        assert.match(globalError, /<html lang="en">/);
        assert.match(globalError, /500 · APPLICATION ERROR/);
    });

    it("provides dedicated unauthorized and access denied pages", () => {
        const unauthorized = readSource("src/app/unauthorized/page.tsx");
        const accessDenied = readSource("src/app/access-denied/page.tsx");

        assert.match(unauthorized, /401 · UNAUTHORIZED/);
        assert.match(unauthorized, /\/login/);
        assert.match(accessDenied, /403 · ACCESS DENIED/);
        assert.match(accessDenied, /permission/);
    });
});
