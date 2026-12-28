type SupabaseLikeError = {
  message: string;
  code?: string;
  details?: string;
};

export function getSupabaseErrorMessage(
  error: SupabaseLikeError,
  fallback: string,
): string {
  if (error.code === "PGRST116") {
    return "This change could not be saved because the item no longer exists or your sign-in expired. Reload the page and sign in again.";
  }

  if (error.code === "23505") {
    return "That name is already in use. Choose a different project name.";
  }

  if (
    error.code === "42501" ||
    error.message.includes("row-level security policy")
  ) {
    return "You need to sign in to make this change.";
  }

  if (error.message.includes("Failed to fetch")) {
    return "Unable to reach the database. It may be paused or offline.";
  }

  return error.message || fallback;
}
