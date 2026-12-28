"use client";

import { useState } from "react";
import { Dialog, DialogError } from "@/components/ui/Dialog";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getSupabaseErrorMessage } from "@/lib/supabase/errors";

export function SignInDialog({ onClose }: { onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = () => {
    if (!isSubmitting) onClose();
  };

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const { error: signInError } =
      await getSupabaseClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    setIsSubmitting(false);
    if (signInError) {
      setError(getSupabaseErrorMessage(signInError, "Unable to sign in."));
      return;
    }
    onClose();
  };

  return (
    <Dialog labelledBy="sign-in-dialog-title" onClose={handleClose}>
      <h2
        id="sign-in-dialog-title"
        className="font-display text-xl text-foreground"
      >
        Sign in
      </h2>
      <p className="mt-2 text-sm text-muted">
        Sign in to add or edit projects and members. Ask the directory owner if
        you need an account.
      </p>
      <form
        className="mt-4 space-y-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit();
        }}
      >
        <div>
          <label
            htmlFor="sign-in-email"
            className="mb-1.5 block text-sm font-medium"
          >
            Email
          </label>
          <input
            id="sign-in-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            className="interactive w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <div>
          <label
            htmlFor="sign-in-password"
            className="mb-1.5 block text-sm font-medium"
          >
            Password
          </label>
          <input
            id="sign-in-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            className="interactive w-full rounded-md border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <DialogError message={error} />
        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="interactive rounded-md border border-border px-4 py-2 text-sm hover:bg-surface-muted disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="interactive rounded-md bg-accent px-4 py-2 text-sm font-medium text-on-solid hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
