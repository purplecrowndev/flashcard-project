import { Show, SignInButton, SignUpButton } from "@clerk/nextjs";
import { Suspense } from "react";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-5xl font-semibold tracking-tight">Flashy Cardi</h1>
        <p className="text-lg text-muted-foreground">
          Your Personal Flashcard Platform.
        </p>
      </div>
      <div className="flex items-center justify-center gap-3">
        <Suspense>
          <Show when="signed-out">
            <SignInButton />
            <SignUpButton />
          </Show>
        </Suspense>
      </div>
    </main>
  );
}
