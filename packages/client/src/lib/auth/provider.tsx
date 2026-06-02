import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../../supabaseClient";
import { setToken, clearToken } from "../../auth";
import type { AuthError, AuthResult } from "./types";

// ─── Context shape ────────────────────────────────────────────────────────────

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  /** Last error from a login/signup/signOut action. Cleared on next action call. */
  error: AuthError | null;
  /** Sign in with email + password. Returns structured result; also updates context error. */
  login: (email: string, password: string) => Promise<AuthResult>;
  /** Register a new account. Returns structured result; also updates context error. */
  signup: (email: string, password: string) => Promise<AuthResult>;
  /** Sign out the current user and clear local session. */
  signOut: () => Promise<void>;
}

// Sentinel default — throws if consumed outside provider.
export const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AuthError | null>(null);

  useEffect(() => {
    // `getSession()` resolves the existing session from localStorage (or from the
    // #access_token hash after an OAuth redirect).  We must wait for this before
    // setting loading=false so PrivateRoute doesn't redirect prematurely.
    supabase.auth.getSession().then(({ data: { session } }) => {
      applySession(session);
      setLoading(false);
    });

    // Keep context in sync whenever the SDK detects a session change
    // (sign-in, sign-out, token refresh).
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  function applySession(s: Session | null) {
    setSession(s);
    setUser(s?.user ?? null);
    if (s?.access_token) setToken(s.access_token);
    else clearToken();
  }

  // ── Actions ─────────────────────────────────────────────────────────────────

  async function login(email: string, password: string): Promise<AuthResult> {
    setError(null);
    const { data, error: sdkError } = await supabase.auth.signInWithPassword({ email, password });
    if (sdkError) {
      const authError: AuthError = { message: sdkError.message, code: sdkError.code };
      setError(authError);
      return { session: null, user: null, error: authError };
    }
    // onAuthStateChange will update context state; return the result immediately.
    return { session: data.session, user: data.user, error: null };
  }

  async function signup(email: string, password: string): Promise<AuthResult> {
    setError(null);
    const { data, error: sdkError } = await supabase.auth.signUp({ email, password });
    if (sdkError) {
      const authError: AuthError = { message: sdkError.message, code: sdkError.code };
      setError(authError);
      return { session: null, user: null, error: authError };
    }
    return { session: data.session ?? null, user: data.user ?? null, error: null };
  }

  async function signOut(): Promise<void> {
    setError(null);
    await supabase.auth.signOut();
    clearToken();
  }

  return <AuthContext.Provider value={{ session, user, loading, error, login, signup, signOut }}>{children}</AuthContext.Provider>;
}

// ─── Internal hook (used by hooks.ts) ────────────────────────────────────────

/** @internal — import `useAuth` from `./hooks` or from `lib/auth` barrel. */
export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
