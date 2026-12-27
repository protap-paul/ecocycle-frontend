
import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const authClient = createAuthClient({
    baseURL: API_URL,
    fetchOptions: {
        credentials: "include",
    },

    plugins: [
        inferAdditionalFields({
            user: {
                phoneNumber: {
                    type: "string",
                },
                role: {
                    type: "string",
                    required: false,
                },
                isActive: {
                    type: "boolean",
                    required: false,
                },
                mustChangePassword: {
                    type: "boolean",
                    required: false,
                },
            },
        }),
    ],
});
