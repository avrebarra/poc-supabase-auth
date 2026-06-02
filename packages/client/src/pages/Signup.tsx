import { useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import Button from "../components/Button";
import Card from "../components/Card";
import FormField from "../components/FormField";

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSuccess("");
    setLoading(true);

    const { error: authError } = await signup(email, password);

    if (authError) {
      setErrorMsg(authError.message);
    } else {
      setSuccess("Account created! Check your email to confirm, then sign in.");
      setTimeout(() => navigate("/login"), 2000);
    }

    setLoading(false);
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-zinc-100 text-zinc-900">
      <Card>
        <h1 className="text-xl font-semibold mb-6">Create account</h1>

        <form onSubmit={handleSignup}>
          <FormField id="email" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <FormField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
          />

          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? "Creating account…" : "Sign up"}
          </Button>
        </form>

        {errorMsg && <div className="mt-3 px-3 py-2 bg-red-50 border border-red-300 rounded-md text-sm text-red-700">{errorMsg}</div>}
        {success && <div className="mt-3 px-3 py-2 bg-green-50 border border-green-300 rounded-md text-sm text-green-700">{success}</div>}

        <div className="text-center text-sm mt-4 text-zinc-500">
          Already have an account?{" "}
          <Link to="/login" className="text-indigo-500 font-medium no-underline hover:underline">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}
