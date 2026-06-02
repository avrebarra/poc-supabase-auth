import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";

// ─── Env ──────────────────────────────────────────────────────────────────────

const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, PORT = "4000" } = process.env;

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  console.error("Missing required env vars. Copy .env.example → .env and fill in values.");
  process.exit(1);
}

// ─── Supabase clients ──────────────────────────────────────────────────────────

// Publishable client — for user-facing auth operations (login, signup)
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// ─── Express setup ─────────────────────────────────────────────────────────────

const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// ─── Types ─────────────────────────────────────────────────────────────────────

interface AuthBody {
  email?: string;
  password?: string;
}

// ─── Middleware: verify JWT ────────────────────────────────────────────────────

async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ error: "Missing or invalid Authorization header" });
      return;
    }

    const token = authHeader.split(" ")[1];

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({ error: "Invalid or expired token" });
      return;
    }

    // Attach decoded user to request for downstream handlers
    (req as Request & { user: typeof user }).user = user;
    next();
  } catch (err) {
    res.status(500).json({ error: "Internal server error during auth" });
  }
}

// ─── Routes ────────────────────────────────────────────────────────────────────

// POST /auth/signup — register a new user with email + password
app.post("/auth/signup", async (req: Request<object, object, AuthBody>, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }

  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }

  res.status(201).json({
    message: "Signup successful. Check your email to confirm your account.",
    user: { id: data.user?.id, email: data.user?.email },
  });
});

// POST /auth/login — sign in with email + password, return session JWT
app.post("/auth/login", async (req: Request<object, object, AuthBody>, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    res.status(401).json({ error: error.message });
    return;
  }

  res.json({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
    user: { id: data.user.id, email: data.user.email },
  });
});

// GET /me — protected: returns the currently authenticated user
app.get("/me", requireAuth, (req: Request, res: Response) => {
  const user = (req as Request & { user: any }).user;
  res.json({ user: { id: user.id, email: user.email } });
});

// ─── Start ─────────────────────────────────────────────────────────────────────

app.listen(Number(PORT), () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
