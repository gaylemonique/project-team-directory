"use client";

import { useAuth } from "@/components/auth/AuthProvider";

export function SignInPrompt() {
  const { status, openSignIn } = useAuth();
  if (status !== "signed-out") return null;

  return (
    <section className="rounded-lg border border-border bg-surface p-5 sm:p-6">
      <h2 className="font-display text-xl text-foreground">
        Want to make changes?
      </h2>
      <p className="mt-1 text-sm text-muted">
        Sign in to add, edit, or delete members.
      </p>
      <button
        type="button"
        onClick={openSignIn}
        className="interactive mt-4 inline-flex min-h-10 items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-medium text-on-solid hover:bg-accent-hover"
      >
        Sign in to edit
      </button>
    </section>
  );
}
