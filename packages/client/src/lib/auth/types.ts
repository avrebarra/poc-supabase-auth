import type { Session, User } from "@supabase/supabase-js";

/**
 * Structured error returned by auth actions.
 * Use `message` for display; `code` for programmatic handling (e.g. "invalid_credentials").
 */
export type AuthError = {
  message: string;
  code?: string;
};

/**
 * Unified return shape for all async auth operations (login, signup).
 * Check `error !== null` to determine failure.
 */
export type AuthResult = {
  session: Session | null;
  user: User | null;
  error: AuthError | null;
};
