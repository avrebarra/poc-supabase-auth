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

// GET /me — protected: returns the currently authenticated user
app.get("/me", requireAuth, (req: Request, res: Response) => {
  const user = (req as Request & { user: any }).user;
  res.json({ user: { id: user.id, email: user.email } });
});

// ─── Start ─────────────────────────────────────────────────────────────────────

app.listen(Number(PORT), () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
