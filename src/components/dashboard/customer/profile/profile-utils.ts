// Pure profile form helpers shared with the Node tests.

export interface ProfileDraft {
    name: string;
    phoneNumber: string;
}

export const validateProfileDraft = (
    draft: ProfileDraft
): Record<string, string> => {
    const errors: Record<string, string> = {};

    const name = draft.name.trim();
    const phoneNumber = draft.phoneNumber.trim();

    if (name.length < 2) {
        errors.name = "Name must be at least 2 characters.";
    } else if (name.length > 100) {
        errors.name = "Name cannot exceed 100 characters.";
    }

    if (phoneNumber.length < 6) {
        errors.phoneNumber = "Phone number must be at least 6 characters.";
    } else if (phoneNumber.length > 20) {
        errors.phoneNumber = "Phone number cannot exceed 20 characters.";
    }

    return errors;
};

// Only editable fields are ever sent; email, role and image are excluded.
export const toProfileUpdatePayload = (
    draft: ProfileDraft
): { name: string; phoneNumber: string } => ({
    name: draft.name.trim(),
    phoneNumber: draft.phoneNumber.trim(),
});
