import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Landing page for OAuth redirects.
// The URL arrives as /auth/callback#access_token=... so React Router doesn't
// immediately navigate away — giving the Supabase SDK time to read the hash
// before it disappears.
export default function AuthCallback() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      navigate(session ? "/dashboard" : "/login", { replace: true });
    }
  }, [session, loading, navigate]);

  return <div style={{ padding: "2rem" }}>Signing you in…</div>;
}
