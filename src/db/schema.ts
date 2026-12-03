import { defineRelations, sql } from "drizzle-orm";
import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const decks = pgTable(
  "decks",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    // Clerk user id. Accounts live in Clerk, so this is not a foreign key.
    userId: text("user_id").notNull(),
    title: varchar({ length: 255 }).notNull(),
    description: text(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("decks_user_id_idx").on(table.userId)],
);

export const cards = pgTable(
  "cards",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    deckId: integer("deck_id")
      .notNull()
      .references(() => decks.id, { onDelete: "cascade" }),
    front: text().notNull(),
    back: text().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .default(sql`now()`)
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("cards_deck_id_idx").on(table.deckId)],
);

export const relations = defineRelations({ decks, cards }, (r) => ({
  decks: {
    cards: r.many.cards(),
  },
  cards: {
    deck: r.one.decks({
      from: r.cards.deckId,
      to: r.decks.id,
      optional: false,
    }),
  },
}));
