"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { z } from "zod";
import {
    deleteLinkByUserId,
    insertLink,
    LINK_CREATION_LIMIT_PER_HOUR,
    updateLinkByUserId,
} from "@/data/links";
import type { LinkActionResult, LinkFields } from "@/lib/link-types";
import { originalUrlSchema } from "@/lib/url-schema";

const SHORT_CODE_PATTERN = /^[A-Za-z0-9_-]{3,32}$/;
const SHORT_CODE_MESSAGE = "Use 3–32 letters, numbers, hyphens or underscores.";
// Codes that an app route would take over, so the short link could never be followed
const RESERVED_SHORT_CODES = new Set(["dashboard"]);
const RESERVED_MESSAGE = "That short code is reserved.";

const isNotReserved = (code: string) => !RESERVED_SHORT_CODES.has(code);

const linkFields = {
    originalUrl: originalUrlSchema,
    title: z
        .string()
        .trim()
        .max(255, "Title must be 255 characters or fewer.")
        .transform((title) => title || null),
};

const linkId = z.int32().positive();

const createLinkSchema = z.strictObject({
    ...linkFields,
    // Blank means "generate one for me".
    shortCode: z
        .string()
        .trim()
        .refine((code) => code === "" || SHORT_CODE_PATTERN.test(code), SHORT_CODE_MESSAGE)
        .refine(isNotReserved, RESERVED_MESSAGE)
        .transform((code) => code || undefined),
});

const updateLinkSchema = z.strictObject({
    ...linkFields,
    id: linkId,
    shortCode: z
        .string()
        .trim()
        .regex(SHORT_CODE_PATTERN, SHORT_CODE_MESSAGE)
        .refine(isNotReserved, RESERVED_MESSAGE),
});

const deleteLinkSchema = z.strictObject({
    id: linkId,
    // Set by the link's own page, which no longer exists once the link is gone
    returnToDashboard: z.boolean().optional(),
});

const UNAUTHENTICATED = {
    success: false,
    error: "You need to be signed in to manage links.",
} as const;

const NOT_FOUND = {
    success: false,
    error: "That link no longer exists.",
} as const;

const SHORT_CODE_TAKEN = {
    success: false,
    fieldErrors: { shortCode: "That short code is already taken." },
} as const;

const RATE_LIMITED = {
    success: false,
    error: `You can create up to ${LINK_CREATION_LIMIT_PER_HOUR} links per hour. Please try again later.`,
} as const;

function invalid(error: z.ZodError): LinkActionResult {
    const fieldErrors: Partial<Record<keyof LinkFields, string>> = {};

    for (const issue of error.issues) {
        const field = issue.path[0];
        if (field === "originalUrl" || field === "title" || field === "shortCode") {
            fieldErrors[field] ??= issue.message;
        }
    }

    return Object.keys(fieldErrors).length > 0
        ? { success: false, fieldErrors }
        : { success: false, error: "Invalid request." };
}

export async function createLink(input: LinkFields): Promise<LinkActionResult> {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) return UNAUTHENTICATED;

    const parsed = createLinkSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);

    const { status } = await insertLink(userId, parsed.data);
    if (status === "rate-limited") return RATE_LIMITED;
    if (status === "short-code-taken") {
        return parsed.data.shortCode
            ? SHORT_CODE_TAKEN
            : { success: false, error: "Couldn't generate a short code. Please try again." };
    }

    revalidatePath("/dashboard");
    return { success: true };
}

export async function updateLink(
    input: LinkFields & { id: number },
): Promise<LinkActionResult> {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) return UNAUTHENTICATED;

    const parsed = updateLinkSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);

    const { id, ...values } = parsed.data;
    const outcome = await updateLinkByUserId(userId, id, values);
    if (outcome === "short-code-taken") return SHORT_CODE_TAKEN;
    if (outcome === "not-found") return NOT_FOUND;

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/links/${id}`);
    return { success: true };
}

export async function deleteLink(input: {
    id: number;
    returnToDashboard?: boolean;
}): Promise<LinkActionResult> {
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated) return UNAUTHENTICATED;

    const parsed = deleteLinkSchema.safeParse(input);
    if (!parsed.success) return invalid(parsed.error);

    const deleted = await deleteLinkByUserId(userId, parsed.data.id);

    // Also refresh when the link was already gone, so it leaves the list.
    revalidatePath("/dashboard");
    // Redirecting here, rather than on the client, avoids showing "not found" first
    if (parsed.data.returnToDashboard) redirect("/dashboard", RedirectType.replace);
    return deleted ? { success: true } : NOT_FOUND;
}
