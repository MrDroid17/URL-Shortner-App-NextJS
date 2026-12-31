import "server-only";
import { randomInt } from "node:crypto";
import { and, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

const SHORT_CODE_ALPHABET =
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const SHORT_CODE_LENGTH = 7;
const SHORT_CODE_ATTEMPTS = 3;

export type UserLink = Awaited<ReturnType<typeof getLinksByUserId>>[number];

type LinkValues = {
    originalUrl: string;
    title: string | null;
};

export function getLinksByUserId(userId: string) {
    return db
        .select({
            id: linksTable.id,
            shortCode: linksTable.shortCode,
            originalUrl: linksTable.originalUrl,
            title: linksTable.title,
            isActive: linksTable.isActive,
            clickCount: linksTable.clickCount,
            expiresAt: linksTable.expiresAt,
            createdAt: linksTable.createdAt,
        })
        .from(linksTable)
        .where(eq(linksTable.userId, userId))
        .orderBy(desc(linksTable.createdAt), desc(linksTable.id));
}

function generateShortCode() {
    return Array.from(
        { length: SHORT_CODE_LENGTH },
        () => SHORT_CODE_ALPHABET[randomInt(SHORT_CODE_ALPHABET.length)],
    ).join("");
}

/** Returns false when the short code is already in use. */
export async function insertLink(
    userId: string,
    { shortCode, ...values }: LinkValues & { shortCode?: string },
): Promise<boolean> {
    const attempts = shortCode ? 1 : SHORT_CODE_ATTEMPTS;

    for (let attempt = 0; attempt < attempts; attempt++) {
        const inserted = await db
            .insert(linksTable)
            .values({ ...values, userId, shortCode: shortCode ?? generateShortCode() })
            .onConflictDoNothing({ target: linksTable.shortCode })
            .returning({ id: linksTable.id });

        if (inserted.length > 0) return true;
    }

    return false;
}

function isUniqueViolation(error: unknown) {
    // Drizzle wraps the driver error, so the Postgres code is on a cause.
    for (let current = error; current instanceof Error; current = current.cause) {
        if ("code" in current && current.code === "23505") return true;
    }
    return false;
}

export async function updateLinkByUserId(
    userId: string,
    id: number,
    values: LinkValues & { shortCode: string },
): Promise<"updated" | "not-found" | "short-code-taken"> {
    try {
        const updated = await db
            .update(linksTable)
            .set(values)
            .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
            .returning({ id: linksTable.id });

        return updated.length > 0 ? "updated" : "not-found";
    } catch (error) {
        if (isUniqueViolation(error)) return "short-code-taken";
        throw error;
    }
}

/** Returns false when the user has no link with this id. */
export async function deleteLinkByUserId(userId: string, id: number): Promise<boolean> {
    const deleted = await db
        .delete(linksTable)
        .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
        .returning({ id: linksTable.id });

    return deleted.length > 0;
}

/** Returns the target of a short code, or null if it is unknown, inactive or expired. */
export async function getRedirectUrl(shortCode: string): Promise<string | null> {
    const [link] = await db
        .select({ originalUrl: linksTable.originalUrl })
        .from(linksTable)
        .where(
            and(
                eq(linksTable.shortCode, shortCode),
                eq(linksTable.isActive, true),
                or(isNull(linksTable.expiresAt), gt(linksTable.expiresAt, sql`now()`)),
            ),
        )
        .limit(1);

    return link?.originalUrl ?? null;
}
