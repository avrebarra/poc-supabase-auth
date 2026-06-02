import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { getToken, clearToken } from "../auth";
import Button from "../components/Button";
import Card from "../components/Card";

const API_URL = import.meta.env.VITE_API_URL as string;

interface UserInfo {
  id: string;
  email: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // On mount, call the protected /me endpoint to get the authenticated user
  useEffect(() => {
    async function fetchUser() {
      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const res = await fetch(`${API_URL}/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error ?? "Failed to fetch user");
          return;
        }

        setUser(data.user);
      } catch {
        setError("Network error — is the server running?");
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [navigate]);

  async function handleLogout() {
    // Sign out from Supabase (invalidates the session server-side)
    await supabase.auth.signOut();
    clearToken();
    navigate("/login");
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-zinc-100 text-zinc-900">
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-zinc-100 text-zinc-900">
      <Card>
        <h1 className="text-xl font-semibold mb-6">Dashboard</h1>

        {error && <div className="mt-3 px-3 py-2 bg-red-50 border border-red-300 rounded-md text-sm text-red-700 mb-5">{error}</div>}

        {user && (
          <>
            <div className="bg-zinc-100 rounded-md px-4 py-3 text-sm mb-5 break-all">
              <strong className="block text-xs text-zinc-500 uppercase tracking-wide mb-1">User ID</strong>
              {user.id}
            </div>
            <div className="bg-zinc-100 rounded-md px-4 py-3 text-sm mb-5 break-all">
              <strong className="block text-xs text-zinc-500 uppercase tracking-wide mb-1">Email</strong>
              {user.email}
            </div>
          </>
        )}

        <Button type="button" variant="danger" onClick={handleLogout}>
          Logout
        </Button>
      </Card>
    </div>
  );
}
