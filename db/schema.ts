import { sql } from "drizzle-orm";
import {
    boolean,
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
        isActive: boolean("is_active").notNull().default(true),
        clickCount: integer("click_count").notNull().default(0),
        expiresAt: timestamp("expires_at", { withTimezone: true }),
        createdAt: timestamp("created_at", { withTimezone: true })
            .notNull()
            .defaultNow(),
        updatedAt: timestamp("updated_at", { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        index("links_user_id_created_at_idx").on(table.userId, table.createdAt),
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
        referrer: text(),
        country: varchar({ length: 2 }),
        city: varchar({ length: 255 }),
        userAgent: text("user_agent"),
    },
    (table) => [
        index("link_clicks_link_id_clicked_at_idx").on(table.linkId, table.clickedAt),
    ],
);