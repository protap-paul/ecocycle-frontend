
import type { Metadata } from "next";

import LegalPageContent from "@/components/shared/LegalPageContent";
import { FOOTER_CONTACT } from "@/components/shared/footer-utils";

export const metadata: Metadata = {
    title: "Terms and Conditions | EcoCycle",
    description:
        "Informational overview of account use, pickup requests and collection terms on the EcoCycle platform.",
};

export default function TermsAndConditionsPage() {
    return (
        <LegalPageContent
            title="Terms & Conditions"
            lastUpdated="December 2026"
            intro="These terms describe how the EcoCycle platform is intended to be used by customers, collection operators and administrators. This is a platform informational overview, not legal advice."
            sections={[
                {
                    heading: "Accounts and access",
                    paragraphs: [
                        "Public registration creates a customer account. Operator and administrator accounts are provisioned through administrative workflows and are tied to their assigned roles.",
                        "Account holders are responsible for keeping sign-in credentials confidential and for providing accurate contact details so collection updates can reach them.",
                    ],
                },
                {
                    heading: "Waste categories and collection requests",
                    paragraphs: [
                        "Available waste categories, accepted materials and per-kilogram collection prices are published from the active category catalog. Categories may be added, updated or deactivated by administrators.",
                        "Customers should select the appropriate categories and provide accurate estimated weights, pickup address and scheduling details. Operators review and collect assigned requests according to the platform workflow.",
                    ],
                },
                {
                    heading: "Payments and cancellations",
                    paragraphs: [
                        "Where a collection has a fee, the displayed amount is calculated from the active category pricing and collected weight. Online payments are confirmed through the connected payment gateway.",
                        "Requests can be cancelled through the customer dashboard while they are still eligible for cancellation. Once collection or processing has begun, cancellation may no longer be available in the workflow.",
                    ],
                },
                {
                    heading: "Responsible use",
                    paragraphs: [
                        "Use the platform only for legitimate waste collection and recycling activities. Avoid submitting false request details, attempting to access another role's dashboard or interfering with the operation of the service.",
                        "Follow any collection instructions shown for your area and separate materials according to the accepted waste listed for each category.",
                    ],
                },
                {
                    heading: "Service information and contact",
                    paragraphs: [
                        "Service availability, pricing and platform features may change as the catalog and service areas are maintained. The current category and area listings shown on the website reflect the active records.",
                        `For questions about collections or these terms, use the placeholder contact details shown in the footer (${FOOTER_CONTACT.email} and ${FOOTER_CONTACT.phone}) until official EcoCycle contact details are published.`,
                    ],
                },
            ]}
        />
    );
}
