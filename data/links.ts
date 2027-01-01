import "server-only";
import { randomInt } from "node:crypto";
import { and, count, desc, eq, gt, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { linkClicksTable, linksTable } from "@/db/schema";

const SHORT_CODE_ALPHABET =
    "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const SHORT_CODE_LENGTH = 7;
const SHORT_CODE_ATTEMPTS = 3;

/** Most links one user can create within any rolling one-hour window. */
export const LINK_CREATION_LIMIT_PER_HOUR = 30;
/** The same limit for visitors without an account, counted per IP address. */
export const ANONYMOUS_LINK_LIMIT_PER_HOUR = 5;
export const ANONYMOUS_LINK_LIFETIME_DAYS = 7;

const TOP_VALUES_PER_LINK = 3;

export type UserLink = Awaited<ReturnType<typeof getLinksByUserId>>[number];

type LinkValues = {
    originalUrl: string;
    title: string | null;
};

/** The most frequent values of one click column, for each of the user's links. */
function selectTopClickValues(
    userId: string,
    column: typeof linkClicksTable.referrer | typeof linkClicksTable.country,
) {
    const ranked = db
        .select({
            linkId: linkClicksTable.linkId,
            value: sql<string | null>`${column}`.as("value"),
            clicks: count().as("clicks"),
            position: sql<number>`row_number() over (
                partition by ${linkClicksTable.linkId} order by count(*) desc, ${column}
            )`.as("position"),
        })
        .from(linkClicksTable)
        .innerJoin(linksTable, eq(linksTable.id, linkClicksTable.linkId))
        .where(eq(linksTable.userId, userId))
        .groupBy(linkClicksTable.linkId, column)
        .as("ranked");

    return db
        .select({ linkId: ranked.linkId, value: ranked.value, clicks: ranked.clicks })
        .from(ranked)
        .where(lte(ranked.position, TOP_VALUES_PER_LINK))
        .orderBy(ranked.linkId, ranked.position);
}

function groupByLinkId(rows: { linkId: number; value: string | null; clicks: number }[]) {
    const groups = new Map<number, { value: string | null; clicks: number }[]>();
    for (const { linkId, value, clicks } of rows) {
        const group = groups.get(linkId) ?? [];
        group.push({ value, clicks });
        groups.set(linkId, group);
    }
    return groups;
}

export async function getLinksByUserId(userId: string) {
    const [links, referrerRows, countryRows] = await db.batch([
        db
            .select({
                id: linksTable.id,
                shortCode: linksTable.shortCode,
                originalUrl: linksTable.originalUrl,
                title: linksTable.title,
                expiresAt: linksTable.expiresAt,
                createdAt: linksTable.createdAt,
                clickCount: count(linkClicksTable.id),
            })
            .from(linksTable)
            .leftJoin(linkClicksTable, eq(linkClicksTable.linkId, linksTable.id))
            .where(eq(linksTable.userId, userId))
            .groupBy(linksTable.id)
            .orderBy(desc(linksTable.createdAt), desc(linksTable.id)),
        selectTopClickValues(userId, linkClicksTable.referrer),
        selectTopClickValues(userId, linkClicksTable.country),
    ]);
    const referrers = groupByLinkId(referrerRows);
    const countries = groupByLinkId(countryRows);

    return links.map((link) => ({
        ...link,
        topReferrers: referrers.get(link.id) ?? [],
        topCountries: countries.get(link.id) ?? [],
    }));
}

function generateShortCode() {
    return Array.from(
        { length: SHORT_CODE_LENGTH },
        () => SHORT_CODE_ALPHABET[randomInt(SHORT_CODE_ALPHABET.length)],
    ).join("");
}

type InsertOutcome =
    | { status: "created"; shortCode: string }
    | { status: "rate-limited" }
    | { status: "short-code-taken" };

/** Inserts a link, unless its creator already made `limit` links in the last hour. */
async function insertWithinHourlyLimit({
    lockKey,
    createdByCreator,
    limit,
    shortCode,
    originalUrl,
    title,
    userId,
    creatorIpHash,
    expiresAt,
}: LinkValues & {
    lockKey: string;
    createdByCreator: SQL;
    limit: number;
    shortCode?: string;
    userId: string | null;
    creatorIpHash: string | null;
    expiresAt: SQL;
}): Promise<InsertOutcome> {
    const attempts = shortCode ? 1 : SHORT_CODE_ATTEMPTS;
    const createdInLastHour = and(
        createdByCreator,
        gt(linksTable.createdAt, sql`now() - interval '1 hour'`),
    );

    for (let attempt = 0; attempt < attempts; attempt++) {
        const code = shortCode ?? generateShortCode();
        // A batch is one transaction. The lock queues this creator's concurrent creations and,
        // under read committed, the statements after it see what the previous holder inserted.
        const [, [{ recent }], inserted] = await db.batch(
            [
                db.execute(sql`select pg_advisory_xact_lock(hashtextextended(${lockKey}, 0))`),
                db.select({ recent: count() }).from(linksTable).where(createdInLastHour),
                db.execute(sql`
                    insert into ${linksTable}
                        (user_id, short_code, original_url, title, creator_ip_hash, expires_at)
                    select ${userId}, ${code}, ${originalUrl}, ${title}, ${creatorIpHash}, ${expiresAt}
                    where (select count(*) from ${linksTable} where ${createdInLastHour}) < ${limit}
                    on conflict (short_code) do nothing
                    returning id
                `),
            ],
            { isolation: "read committed" },
        );

        if (inserted.rows.length > 0) return { status: "created", shortCode: code };
        if (recent >= limit) return { status: "rate-limited" };
    }

    return { status: "short-code-taken" };
}

/** Creates a link, unless the user has reached `LINK_CREATION_LIMIT_PER_HOUR`. */
export function insertLink(
    userId: string,
    values: LinkValues & { shortCode?: string },
) {
    return insertWithinHourlyLimit({
        ...values,
        lockKey: userId,
        createdByCreator: eq(linksTable.userId, userId),
        limit: LINK_CREATION_LIMIT_PER_HOUR,
        userId,
        creatorIpHash: null,
        expiresAt: sql`null`,
    });
}

/** Creates an expiring link that belongs to nobody, limited per hashed IP address. */
export function insertAnonymousLink(creatorIpHash: string, originalUrl: string) {
    return insertWithinHourlyLimit({
        originalUrl,
        title: null,
        lockKey: `anonymous:${creatorIpHash}`,
        createdByCreator: eq(linksTable.creatorIpHash, creatorIpHash),
        limit: ANONYMOUS_LINK_LIMIT_PER_HOUR,
        userId: null,
        creatorIpHash,
        expiresAt: sql`now() + make_interval(days => ${ANONYMOUS_LINK_LIFETIME_DAYS})`,
    });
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

/** Returns the link behind a short code, or null if it is unknown or expired. */
export async function getRedirectLink(shortCode: string) {
    const [link] = await db
        .select({ id: linksTable.id, originalUrl: linksTable.originalUrl })
        .from(linksTable)
        .where(
            and(
                eq(linksTable.shortCode, shortCode),
                or(isNull(linksTable.expiresAt), gt(linksTable.expiresAt, sql`now()`)),
            ),
        )
        .limit(1);

    return link ?? null;
}

export async function recordClick(
    linkId: number,
    { referrer, country }: { referrer: string | null; country: string | null },
) {
    await db.insert(linkClicksTable).values({ linkId, referrer, country });
}
