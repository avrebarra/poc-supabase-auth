import { useAuthContext } from "./provider";

/**
 * Primary hook for accessing auth state and actions anywhere in the app.
 *
 * Returns:
 *   session   — Supabase Session or null
 *   user      — Supabase User or null
 *   loading   — true while the SDK resolves the initial session
 *   error     — structured AuthError from the last action, or null
 *   login     — sign in with email + password
 *   signup    — register a new account
 *   signOut   — sign out and clear local session
 *
 * Must be used inside <AuthProvider>.
 */
export function useAuth() {
  return useAuthContext();
}
