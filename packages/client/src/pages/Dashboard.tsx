import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { getToken, clearToken } from '../auth';

const API_URL = import.meta.env.VITE_API_URL as string;

interface UserInfo {
  id: string;
  email: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserInfo | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // On mount, call the protected /me endpoint to get the authenticated user
  useEffect(() => {
    async function fetchUser() {
      const token = getToken();

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error ?? 'Failed to fetch user');
          return;
        }

        setUser(data.user);
      } catch {
        setError('Network error — is the server running?');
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
    navigate('/login');
  }

  if (loading) {
    return (
      <div className="page">
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <h1>Dashboard</h1>

        {error && <div className="error">{error}</div>}

        {user && (
          <>
            <div className="user-info">
              <strong>User ID</strong>
              {user.id}
            </div>
            <div className="user-info">
              <strong>Email</strong>
              {user.email}
            </div>
          </>
        )}

        <button className="btn-danger" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}
