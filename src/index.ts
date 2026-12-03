import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";

import { cards, decks } from "./db/schema";

config({ path: ".env.local" });

const db = drizzle(process.env.DATABASE_URL!);

async function main() {
  const deck: typeof decks.$inferInsert = {
    userId: "user_example",
    title: "Indonesian",
    description: "English words and their Indonesian translations",
  };

  const [createdDeck] = await db.insert(decks).values(deck).returning();
  console.log("New deck created!", createdDeck);

  const card: typeof cards.$inferInsert = {
    deckId: createdDeck.id,
    front: "Dog",
    back: "Anjing",
  };

  await db.insert(cards).values(card);
  console.log("New card created!");

  const deckCards = await db
    .select()
    .from(cards)
    .where(eq(cards.deckId, createdDeck.id));
  console.log("Cards in the deck: ", deckCards);

  await db.delete(decks).where(eq(decks.id, createdDeck.id));
  console.log("Deck deleted (cards removed by cascade)!");
}

main();
