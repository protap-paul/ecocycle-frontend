"use client";

import { useState } from "react";
import { CreditCard, LoaderCircle } from "lucide-react";

import { formatCurrency } from "@/components/dashboard/customer/customer-request-utils";

import { initiateCustomerPayment } from "@/lib/api/customer-payment";

type PayNowButtonProps = {
    requestId: string;
    amount: number;
    className?: string;
};

export default function PayNowButton({
    requestId,
    amount,
    className = "",
}: PayNowButtonProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const handlePay = async () => {
        // Guard against repeated clicks while the request is in flight.
        if (isSubmitting) {
            return;
        }

        setIsSubmitting(true);
        setErrorMessage("");

        try {
            const response = await initiateCustomerPayment(requestId);

            // The amount is never sent by the client; only the URL returned
            // by the backend is followed (and only over HTTPS).
            const gatewayUrl = new URL(response.data.gatewayUrl);

            if (gatewayUrl.protocol !== "https:") {
                throw new Error(
                    "The payment gateway returned an invalid URL."
                );
            }

            window.location.assign(gatewayUrl.toString());
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to start the payment. Please try again."
            );
            setIsSubmitting(false);
        }
    };

    return (
        <div className={className}>
            <button
                type="button"
                onClick={() => void handlePay()}
                disabled={isSubmitting}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-70"
            >
                {isSubmitting ? (
                    <LoaderCircle size={14} className="animate-spin" />
                ) : (
                    <CreditCard size={14} />
                )}

                {isSubmitting
                    ? "Opening gateway..."
                    : `Pay ${formatCurrency(amount)}`}
            </button>

            {errorMessage && (
                <p
                    role="alert"
                    className="mt-1.5 max-w-xs text-[11px] leading-5 text-red-600"
                >
                    {errorMessage}
                </p>
            )}
        </div>
    );
}
