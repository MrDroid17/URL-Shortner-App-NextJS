import "server-only";
import { randomInt } from "node:crypto";
import { and, count, desc, eq, gt, gte, isNotNull, isNull, max, or, sql, type SQL } from "drizzle-orm";
import { cacheLife, io } from "next/cache";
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

/** Days covered by the click charts, including today. */
export const CHART_DAYS = 14;
const TOP_VALUES_LIMIT = 5;
const RECENT_CLICKS_LIMIT = 10;

export type DailyClicks = { date: string; clicks: number };
export type ClickValue = { value: string | null; clicks: number };

type LinkValues = {
    originalUrl: string;
    title: string | null;
};

const linkSummaryColumns = {
    id: linksTable.id,
    shortCode: linksTable.shortCode,
    originalUrl: linksTable.originalUrl,
    title: linksTable.title,
    expiresAt: linksTable.expiresAt,
    createdAt: linksTable.createdAt,
    clickCount: count(linkClicksTable.id),
};

export function getLinksByUserId(userId: string) {
    return db
        .select(linkSummaryColumns)
        .from(linksTable)
        .leftJoin(linkClicksTable, eq(linkClicksTable.linkId, linksTable.id))
        .where(eq(linksTable.userId, userId))
        .groupBy(linksTable.id)
        .orderBy(desc(linksTable.createdAt), desc(linksTable.id));
}

const clickDay = sql<string>`to_char(${linkClicksTable.clickedAt} at time zone 'UTC', 'YYYY-MM-DD')`;

/** Midnight UTC of the first day shown on a chart. */
function chartStart() {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - (CHART_DAYS - 1));
    return start;
}

/** One entry per day of the chart, including days without clicks. */
function fillDays(start: Date, rows: DailyClicks[]): DailyClicks[] {
    const clicksByDate = new Map(rows.map(({ date, clicks }) => [date, clicks]));
    return Array.from({ length: CHART_DAYS }, (_, index) => {
        const day = new Date(start);
        day.setUTCDate(day.getUTCDate() + index);
        const date = day.toISOString().slice(0, 10);
        return { date, clicks: clicksByDate.get(date) ?? 0 };
    });
}

/** Returns one of the user's links with its click analytics, or null if they don't have it. */
export async function getLinkDetails(userId: string, id: number) {
    const ownedLink = and(eq(linksTable.id, id), eq(linksTable.userId, userId));
    // The chart depends on today's date, so it can't be computed while prerendering
    await io();
    const start = chartStart();

    const selectTopValues = (
        column:
            | typeof linkClicksTable.referrer
            | typeof linkClicksTable.country
            | typeof linkClicksTable.device
            | typeof linkClicksTable.browser,
    ) =>
        db
            .select({ value: sql<string | null>`${column}`, clicks: count() })
            .from(linkClicksTable)
            .innerJoin(linksTable, eq(linksTable.id, linkClicksTable.linkId))
            .where(ownedLink)
            .groupBy(column)
            .orderBy(desc(count()), column)
            .limit(TOP_VALUES_LIMIT);

    const [[link], days, referrers, countries, devices, browsers, recentClicks] = await db.batch([
        db
            .select({
                ...linkSummaryColumns,
                lastClickedAt: max(linkClicksTable.clickedAt),
            })
            .from(linksTable)
            .leftJoin(linkClicksTable, eq(linkClicksTable.linkId, linksTable.id))
            .where(ownedLink)
            .groupBy(linksTable.id),
        db
            .select({ date: clickDay, clicks: count() })
            .from(linkClicksTable)
            .innerJoin(linksTable, eq(linksTable.id, linkClicksTable.linkId))
            .where(and(ownedLink, gte(linkClicksTable.clickedAt, start)))
            .groupBy(clickDay),
        selectTopValues(linkClicksTable.referrer),
        selectTopValues(linkClicksTable.country),
        selectTopValues(linkClicksTable.device),
        selectTopValues(linkClicksTable.browser),
        db
            .select({
                id: linkClicksTable.id,
                clickedAt: linkClicksTable.clickedAt,
                referrer: linkClicksTable.referrer,
                country: linkClicksTable.country,
                device: linkClicksTable.device,
                browser: linkClicksTable.browser,
            })
            .from(linkClicksTable)
            .innerJoin(linksTable, eq(linksTable.id, linkClicksTable.linkId))
            .where(ownedLink)
            .orderBy(desc(linkClicksTable.clickedAt), desc(linkClicksTable.id))
            .limit(RECENT_CLICKS_LIMIT),
    ]);

    if (!link) return null;

    return {
        ...link,
        dailyClicks: fillDays(start, days),
        referrers,
        countries,
        devices,
        browsers,
        recentClicks,
    };
}

/** Totals across every link, for the public landing page. Exposes no individual link. */
export async function getSiteStats() {
    "use cache";
    cacheLife("minutes");

    const start = chartStart();
    const [[{ totalLinks }], [{ totalClicks }], days, [topReferrer], [topCountry]] =
        await db.batch([
            db.select({ totalLinks: count() }).from(linksTable),
            db.select({ totalClicks: count() }).from(linkClicksTable),
            db
                .select({ date: clickDay, clicks: count() })
                .from(linkClicksTable)
                .where(gte(linkClicksTable.clickedAt, start))
                .groupBy(clickDay),
            db
                .select({ value: linkClicksTable.referrer })
                .from(linkClicksTable)
                .groupBy(linkClicksTable.referrer)
                .orderBy(desc(count()), linkClicksTable.referrer)
                .limit(1),
            db
                .select({ value: linkClicksTable.country })
                .from(linkClicksTable)
                .where(isNotNull(linkClicksTable.country))
                .groupBy(linkClicksTable.country)
                .orderBy(desc(count()), linkClicksTable.country)
                .limit(1),
        ]);

    return {
        totalLinks,
        totalClicks,
        dailyClicks: fillDays(start, days),
        // undefined: no clicks yet; null: most visitors typed or pasted the link
        topReferrer: topReferrer?.value,
        topCountry: topCountry?.value ?? null,
    };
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
    click: {
        referrer: string | null;
        country: string | null;
        device: string | null;
        browser: string | null;
    },
) {
    await db.insert(linkClicksTable).values({ linkId, ...click });
}
