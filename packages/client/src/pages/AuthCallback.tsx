import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";

/**
 * Landing page for OAuth redirects (/auth/callback).
 *
 * Why a dedicated route?
 * The Supabase SDK reads `window.location.hash` asynchronously to extract
 * #access_token after an OAuth redirect. If the app landed on "/" instead,
 * React Router's <Navigate to="/login"> would fire synchronously, wiping the
 * hash before the SDK could read it — causing a redirect loop.
 *
 * This route has no immediate redirect, so the hash survives long enough for
 * the SDK to detect it, store the session, and fire onAuthStateChange.
 * We then wait for AuthProvider to set loading=false before navigating.
 */
export default function AuthCallback() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      navigate(session ? "/dashboard" : "/login", { replace: true });
    }
  }, [session, loading, navigate]);

  return <div className="flex items-center justify-center min-h-screen p-8 text-zinc-500">Signing you in…</div>;
}
