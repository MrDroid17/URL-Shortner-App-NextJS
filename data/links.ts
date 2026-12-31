import { and, eq, gt, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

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
