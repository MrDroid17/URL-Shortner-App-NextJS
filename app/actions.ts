"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import {
    ANONYMOUS_LINK_LIFETIME_DAYS,
    ANONYMOUS_LINK_LIMIT_PER_HOUR,
    insertAnonymousLink,
    insertLink,
    LINK_CREATION_LIMIT_PER_HOUR,
} from "@/data/links";
import { hashClientIp } from "@/lib/client-ip";
import type { ShortenResult } from "@/lib/link-types";
import { originalUrlSchema } from "@/lib/url-schema";

const shortenUrlSchema = z.strictObject({ originalUrl: originalUrlSchema });

/** Public on purpose: visitors without an account can shorten a URL too. */
export async function shortenUrl(input: { originalUrl: string }): Promise<ShortenResult> {
    const parsed = shortenUrlSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

    const { originalUrl } = parsed.data;
    const { isAuthenticated, userId } = await auth();

    const outcome = isAuthenticated
        ? await insertLink(userId, { originalUrl, title: null })
        : await insertAnonymousLink(hashClientIp(await headers()), originalUrl);

    if (outcome.status === "rate-limited") {
        return {
            success: false,
            error: isAuthenticated
                ? `You can create up to ${LINK_CREATION_LIMIT_PER_HOUR} links per hour. Please try again later.`
                : `You can create up to ${ANONYMOUS_LINK_LIMIT_PER_HOUR} links per hour without an account. Sign up for more, or try again later.`,
        };
    }
    if (outcome.status === "short-code-taken") {
        return { success: false, error: "Couldn't generate a short code. Please try again." };
    }

    if (isAuthenticated) revalidatePath("/dashboard");
    return {
        success: true,
        shortCode: outcome.shortCode,
        expiresInDays: isAuthenticated ? null : ANONYMOUS_LINK_LIFETIME_DAYS,
    };
}
