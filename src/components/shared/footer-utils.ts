export const FOOTER_QUICK_LINKS = [
    { label: "Home", href: "/#home" },
    { label: "About Us", href: "/about" },
    { label: "Our Services", href: "/services" },
    { label: "Waste Categories", href: "/waste-categories" },
] as const;

export const FOOTER_LEGAL_LINKS = [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms & Conditions", href: "/terms-and-conditions" },
] as const;

export const FOOTER_CONTACT = {
    email: "hello@ecocycle.example",
    emailHref: "mailto:hello@ecocycle.example",
    phone: "+880 1XXX-XXXXXX",
    phoneHref: "tel:+8801000000000",
    location: "Your City, Bangladesh",
} as const;

// Generic platform destinations only; no unofficial brand accounts are claimed.
export const FOOTER_SOCIAL_LINKS = [
    { label: "Facebook", href: "https://facebook.com/" },
    { label: "Instagram", href: "https://instagram.com/" },
    { label: "LinkedIn", href: "https://linkedin.com/" },
] as const;

export function getCategoryHref(name: string): string {
    return `/waste-categories?category=${encodeURIComponent(name.trim())}`;
}
