import "server-only";
import { randomInt } from "node:crypto";
import { and, count, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

const SHORT_CODE_ALPHABET =
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const SHORT_CODE_LENGTH = 7;
const SHORT_CODE_ATTEMPTS = 3;

/** Most links one user can create within any rolling one-hour window. */
export const LINK_CREATION_LIMIT_PER_HOUR = 30;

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

/** Creates a link, unless the user has reached `LINK_CREATION_LIMIT_PER_HOUR`. */
export async function insertLink(
    userId: string,
    { shortCode, originalUrl, title }: LinkValues & { shortCode?: string },
): Promise<"created" | "rate-limited" | "short-code-taken"> {
    const attempts = shortCode ? 1 : SHORT_CODE_ATTEMPTS;
    const createdInLastHour = and(
        eq(linksTable.userId, userId),
        gt(linksTable.createdAt, sql`now() - interval '1 hour'`),
    );

    for (let attempt = 0; attempt < attempts; attempt++) {
        // A batch is one transaction. The lock queues this user's concurrent creations and,
        // under read committed, the statements after it see what the previous holder inserted.
        const [, [{ recent }], inserted] = await db.batch(
            [
                db.execute(sql`select pg_advisory_xact_lock(hashtextextended(${userId}, 0))`),
                db.select({ recent: count() }).from(linksTable).where(createdInLastHour),
                db.execute(sql`
                    insert into ${linksTable} (user_id, short_code, original_url, title)
                    select ${userId}, ${shortCode ?? generateShortCode()}, ${originalUrl}, ${title}
                    where (select count(*) from ${linksTable} where ${createdInLastHour})
                        < ${LINK_CREATION_LIMIT_PER_HOUR}
                    on conflict (short_code) do nothing
                    returning id
                `),
            ],
            { isolation: "read committed" },
        );

        if (inserted.rows.length > 0) return "created";
        if (recent >= LINK_CREATION_LIMIT_PER_HOUR) return "rate-limited";
    }

    return "short-code-taken";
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
