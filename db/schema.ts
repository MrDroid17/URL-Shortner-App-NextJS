import { sql } from "drizzle-orm";
import {
    check,
    index,
    integer,
    pgTable,
    text,
    timestamp,
    varchar,
} from "drizzle-orm/pg-core";

export const linksTable = pgTable(
    "links",
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity(),
        // Clerk user ID; null for anonymous links
        userId: text("user_id"),
        // Generated code or custom slug
        shortCode: varchar("short_code", { length: 32 }).notNull().unique(),
        originalUrl: text("original_url").notNull(),
        title: varchar({ length: 255 }),
        expiresAt: timestamp("expires_at", { withTimezone: true }),
        createdAt: timestamp("created_at", { withTimezone: true })
            .notNull()
            .defaultNow(),
        // HMAC of the creator's IP, set only for anonymous links to rate limit them
        creatorIpHash: varchar("creator_ip_hash", { length: 64 }),
    },
    (table) => [
        index("links_user_id_created_at_idx").on(table.userId, table.createdAt),
        index("links_creator_ip_hash_created_at_idx").on(table.creatorIpHash, table.createdAt),
        check(
            "links_anonymous_must_expire",
            sql`${table.userId} is not null or ${table.expiresAt} is not null`,
        ),
    ],
);

export const linkClicksTable = pgTable(
    "link_clicks",
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity(),
        linkId: integer("link_id")
            .notNull()
            .references(() => linksTable.id, { onDelete: "cascade" }),
        clickedAt: timestamp("clicked_at", { withTimezone: true })
            .notNull()
            .defaultNow(),
        // Hostname only, so paths and query strings of other sites are never stored
        referrer: text(),
        country: varchar({ length: 2 }),
        // Parsed from the user agent; the raw header is never stored
        device: varchar({ length: 32 }),
        browser: varchar({ length: 64 }),
    },
    (table) => [
        index("link_clicks_link_id_clicked_at_idx").on(table.linkId, table.clickedAt),
    ],
);