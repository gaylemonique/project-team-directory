"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function HeaderControls() {
  const { status, openSignIn, signOut } = useAuth();

  return (
    <div className="flex items-center gap-2">
      {status !== "loading" ? (
        <button
          type="button"
          onClick={status === "signed-in" ? signOut : openSignIn}
          className="interactive inline-flex h-9 items-center justify-center rounded-md border border-border bg-surface px-3 text-xs font-medium text-muted hover:border-border-strong hover:text-foreground"
        >
          {status === "signed-in" ? "Sign out" : "Sign in"}
        </button>
      ) : null}
      <ThemeToggle />
    </div>
  );
}
