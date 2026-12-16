import { auth } from "@clerk/nextjs/server";
import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";

import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { db } from "@/db";
import { cards, decks } from "@/db/schema";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const { userId } = await auth.protect();

  const rows = await db
    .select({
      id: cards.id,
      front: cards.front,
      back: cards.back,
      deckId: decks.id,
      deckTitle: decks.title,
      deckDescription: decks.description,
    })
    .from(cards)
    .innerJoin(decks, eq(cards.deckId, decks.id))
    .where(eq(decks.userId, userId))
    .orderBy(asc(decks.title), asc(cards.id));

  const decksById = new Map<
    number,
    {
      id: number;
      title: string;
      description: string | null;
      cards: { id: number; front: string; back: string }[];
    }
  >();

  for (const row of rows) {
    const deck = decksById.get(row.deckId) ?? {
      id: row.deckId,
      title: row.deckTitle,
      description: row.deckDescription,
      cards: [],
    };

    deck.cards.push({ id: row.id, front: row.front, back: row.back });
    decksById.set(row.deckId, deck);
  }

  const userDecks = [...decksById.values()];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
      {userDecks.length === 0 ? (
        <p className="text-muted-foreground">
          You don&apos;t have any flashcards yet.
        </p>
      ) : (
        userDecks.map((deck) => (
          <section key={deck.id} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold">{deck.title}</h2>
              {deck.description ? (
                <p className="text-sm text-muted-foreground">
                  {deck.description}
                </p>
              ) : null}
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {deck.cards.map((card) => (
                <li key={card.id}>
                  <Card className="h-full">
                    <CardHeader>
                      <CardDescription>Front</CardDescription>
                      <CardTitle>{card.front}</CardTitle>
                    </CardHeader>
                    <CardFooter className="flex-col items-start gap-1">
                      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Back
                      </p>
                      <p>{card.back}</p>
                    </CardFooter>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </main>
  );
}
