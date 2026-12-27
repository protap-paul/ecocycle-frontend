import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it } from "node:test";

import {
    getGoogleOAuthCallbackURLs,
    getGoogleOAuthErrorMessage,
    shouldOfferGoogleRetry,
} from "../src/lib/auth/google-oauth.ts";

const readSource = (relativePath: string) =>
    readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("Google OAuth callback URLs", () => {
    it("builds absolute same-origin callback URLs for Better Auth state", () => {
        const urls = getGoogleOAuthCallbackURLs("http://localhost:3000");

        assert.equal(urls.callbackURL, "http://localhost:3000/auth/callback");
        assert.equal(
            urls.errorCallbackURL,
            "http://localhost:3000/auth/callback"
        );
        assert.equal(
            urls.newUserCallbackURL,
            "http://localhost:3000/auth/callback"
        );
    });

    it("supports a custom callback path and strips trailing origin path data", () => {
        const urls = getGoogleOAuthCallbackURLs(
            "https://ecocycle.example.com/some-path",
            "/auth/callback?from=google"
        );

        assert.equal(
            urls.callbackURL,
            "https://ecocycle.example.com/auth/callback?from=google"
        );
    });

    it("rejects malformed origins", () => {
        assert.throws(() => getGoogleOAuthCallbackURLs("not-a-url"));
    });
});

describe("Google OAuth friendly error messages", () => {
    it("explains cancelled Google authentication without leaking details", () => {
        const message = getGoogleOAuthErrorMessage(
            "access_denied",
            "callback"
        );
        assert.match(message, /cancelled/i);
        assert.doesNotMatch(message, /access_denied/);
    });

    it("explains missing provider credentials on initiation", () => {
        const message = getGoogleOAuthErrorMessage(
            "PROVIDER_NOT_FOUND",
            "initiation"
        );
        assert.match(message, /not configured/i);
    });

    it("explains unverified Google email", () => {
        assert.match(
            getGoogleOAuthErrorMessage("email_not_verified"),
            /verified/i
        );
    });

    it("explains existing email/password account securely", () => {
        assert.match(
            getGoogleOAuthErrorMessage("account_not_linked"),
            /email and password/i
        );
    });

    it("explains deactivated / session creation failures generically", () => {
        assert.match(
            getGoogleOAuthErrorMessage("unable_to_create_session"),
            /deactivated/i
        );
    });

    it("never echoes arbitrary raw provider error descriptions", () => {
        const message = getGoogleOAuthErrorMessage(
            "server_stack_trace_or_secret"
        );
        assert.doesNotMatch(message, /server_stack_trace_or_secret/);
        assert.match(message, /could not be completed/i);
    });

    it("handles empty or null errors safely", () => {
        assert.match(getGoogleOAuthErrorMessage(null), /try again/i);
        assert.match(getGoogleOAuthErrorMessage(""), /try again/i);
    });
});

describe("Google OAuth retry eligibility", () => {
    it("offers a retry for cancellations and transient errors", () => {
        assert.equal(shouldOfferGoogleRetry("access_denied"), true);
        assert.equal(shouldOfferGoogleRetry("unable_to_create_session"), true);
        assert.equal(shouldOfferGoogleRetry(null), false);
    });

    it("hides retry for configuration and CSRF/state failures", () => {
        assert.equal(shouldOfferGoogleRetry("provider_not_found"), false);
        assert.equal(shouldOfferGoogleRetry("state_mismatch"), false);
        assert.equal(shouldOfferGoogleRetry("invalid_origin"), false);
    });
});

describe("GoogleSignInButton integration contract", () => {
    it("initiates Better Auth social sign-in with trusted callbacks and explicit redirect", () => {
        const source = readSource(
            "src/components/auth/GoogleSignInButton.tsx"
        );

        assert.match(source, /authClient\.signIn\.social/);
        assert.match(source, /provider:\s*"google"/);
        assert.match(source, /getGoogleOAuthCallbackURLs/);
        assert.match(source, /disableRedirect:\s*true/);
        assert.match(source, /window\.location\.assign\(data\.url\)/);
        assert.match(source, /inFlightRef/);
        assert.match(source, /aria-busy/);
    });

    it("LoginForm and RegisterForm both render the Google button", () => {
        const login = readSource("src/components/auth/LoginForm.tsx");
        const register = readSource("src/components/auth/RegisterForm.tsx");

        assert.match(login, /<GoogleSignInButton\s*\/>/);
        assert.match(register, /<GoogleSignInButton\s*\/>/);
    });

    it("OAuth callback handler confirms the server session before role-based redirect", () => {
        const source = readSource(
            "src/components/auth/OAuthCallbackHandler.tsx"
        );

        assert.match(source, /resolveAuthenticatedSession/);
        assert.match(source, /resolveLoginRole\(user\.role\)/);
        assert.match(source, /resolvePostLoginTarget/);
        assert.match(source, /getGoogleOAuthErrorMessage/);
    });
});
