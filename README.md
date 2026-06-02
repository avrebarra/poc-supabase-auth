# poc-supabase-auth

A minimal POC for Supabase Auth integration with a Vite + React + TypeScript frontend and a minimal Express + TypeScript backend.

## Stack

- **Frontend**: Vite + React + TypeScript + React Router
- **Backend**: Express + TypeScript, JWT verification via Supabase `getUser()`
- **Auth**: Supabase (email/password + Google OAuth, all client-side via `src/lib/auth`)

## Project Structure

```
poc-supabase-auth/
├── packages/
│   ├── client/     # Vite React TS app
│   │   └── src/
│   │       ├── lib/auth/             # auth abstraction module
│   │       │   ├── types.ts          # AuthError, AuthResult
│   │       │   ├── provider.tsx      # AuthProvider + context
│   │       │   ├── hooks.ts          # useAuth()
│   │       │   └── index.ts          # barrel export
│   │       ├── pages/AuthCallback.tsx  # OAuth landing route
│   │       ├── pages/Login.tsx
│   │       ├── pages/Signup.tsx
│   │       ├── pages/Dashboard.tsx
│   │       └── App.tsx               # PrivateRoute guard
│   └── server/     # Express TS API
│       └── src/server.ts             # /me protected endpoint
├── package.json
└── pnpm-workspace.yaml
```

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` in both packages and fill in your Supabase credentials.

**packages/server/.env**

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-publishable-key
PORT=4000
```

**packages/client/.env**

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
VITE_API_URL=http://localhost:4000
```

> Find your keys in the Supabase dashboard under **Project Settings → API**.

### 3. Configure Supabase dashboard

**Authentication → URL Configuration**

- Site URL: `http://localhost:3000`
- Redirect URLs: add `http://localhost:3000/auth/callback`

**Authentication → Providers → Google**

- Enable Google, paste your Client ID and Client Secret from Google Cloud Console.

### 4. Configure Google Cloud Console

In **APIs & Services → Credentials → OAuth 2.0 Client ID** (Web application):

- Authorised JavaScript origins: `https://<your-ref>.supabase.co`
- Authorised redirect URIs: `https://<your-ref>.supabase.co/auth/v1/callback`

> Google never talks to `localhost` directly. It redirects to Supabase, which then redirects to your local app.

### 5. Run

```bash
pnpm dev
```

This starts both server (port 4000) and client (port 3000) concurrently.

---

## Auth Flows

### Email / Password (via backend)

The backend proxies the Supabase auth call so it can also own protected API endpoints using the same token.

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Backend
    participant Supabase

    User->>Client: submit email + password
    Client->>Backend: POST /auth/login { email, password }
    Backend->>Supabase: signInWithPassword(email, password)
    Supabase-->>Backend: { access_token, refresh_token, user }
    Backend-->>Client: { access_token, refresh_token, user }
    Client->>Client: supabase.auth.setSession(access_token, refresh_token)
    Note over Client: AuthContext.onAuthStateChange fires<br/>session stored in SDK + localStorage
    Client->>Client: navigate("/dashboard")
```

`setSession()` is the critical step — it injects the backend-issued tokens into the client-side Supabase SDK so `AuthContext` sees an authenticated session. Without it, the SDK has no idea a login happened.

---

### Google OAuth (client-side redirect flow)

OAuth is handled entirely client-side via the Supabase JS SDK. The backend is not involved.

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Supabase
    participant Google

    User->>Client: click "Continue with Google"
    Client->>Supabase: signInWithOAuth({ provider: "google", redirectTo: "/auth/callback" })
    Supabase-->>Client: redirect to Google consent screen
    Client->>Google: user grants consent
    Google-->>Supabase: authorization code (server-to-server)
    Supabase->>Supabase: exchange code for tokens
    Supabase-->>Client: redirect to /auth/callback#access_token=...

    Note over Client: /auth/callback route renders — no immediate redirect<br/>hash stays intact in window.location
    Client->>Client: supabase SDK detects #access_token in URL hash
    Client->>Client: stores session in localStorage
    Note over Client: AuthContext.onAuthStateChange fires<br/>session = valid
    Client->>Client: AuthCallback navigates to /dashboard
```

**Why `/auth/callback` matters:** the Supabase SDK reads `window.location.hash` asynchronously. If the app lands on `/` first, React Router's `<Navigate to="/login" />` fires synchronously and wipes the hash before the SDK can read it — tokens are lost. The dedicated callback route has no redirect, so the hash survives.

---

### Accessing a protected API endpoint

Once authenticated (either flow), the client holds an `access_token` in localStorage. It sends this to the backend, which validates it with Supabase.

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant Backend
    participant Supabase

    User->>Client: navigate to /dashboard
    Client->>Client: PrivateRoute checks session (from AuthContext)
    Client->>Backend: GET /me  Authorization: Bearer <access_token>
    Backend->>Supabase: auth.getUser(access_token)
    Supabase-->>Backend: { user }
    Backend-->>Client: { user: { id, email } }
    Client->>User: render dashboard with user info
```

---

### Route guard (PrivateRoute)

`PrivateRoute` in `App.tsx` wraps any route that requires authentication. It reads from `AuthContext` rather than checking localStorage directly, because the Supabase session is resolved asynchronously — a synchronous localStorage check would always fail on first render before the SDK initialises.

```
loading = true  →  render null (wait)
loading = false, session = null  →  redirect to /login
loading = false, session = valid  →  render children
```

---

## Summary

| Action                   | Where       | How                                                               |
| ------------------------ | ----------- | ----------------------------------------------------------------- |
| Sign up                  | Client only | `signup()` from `useAuth()` → `supabase.auth.signUp()`            |
| Login (email/pass)       | Client only | `login()` from `useAuth()` → `supabase.auth.signInWithPassword()` |
| Login (Google)           | Client only | `signInWithOAuth()` → redirect flow → `/auth/callback`            |
| Session state            | Client      | `AuthProvider` via `getSession()` + `onAuthStateChange`           |
| Protected route (client) | Client      | `PrivateRoute` reads `useAuth()`                                  |
| Protected endpoint (API) | Backend     | `requireAuth` middleware calls `auth.getUser(token)`              |
| Logout                   | Client      | `signOut()` from `useAuth()` → `supabase.auth.signOut()`          |

---

## Auth abstraction

All auth logic lives in `packages/client/src/lib/auth/`:

| File           | Purpose                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| `types.ts`     | Minimal types: `AuthError`, `AuthResult`. Reuses `Session`/`User` from Supabase SDK.                    |
| `provider.tsx` | `AuthProvider` — resolves session on mount, subscribes to `onAuthStateChange`, exposes action closures. |
| `hooks.ts`     | `useAuth()` — consumes context, throws if used outside `<AuthProvider>`.                                |
| `index.ts`     | Barrel export. Import everything from `../lib/auth`.                                                    |

### How to use

```tsx
// Anywhere inside <AuthProvider>:
const { session, user, loading, error, login, signup, signOut } = useAuth();

// Login
const result = await login(email, password);
if (result.error) showError(result.error.message);

// Sign up
const result = await signup(email, password);

// Sign out
await signOut();
```

### Token storage — POC vs production

**POC (this repo):** The Supabase JS SDK manages the session in `localStorage` under the key `sb-<project-ref>-auth-token`. This is convenient for local development but exposes the token to JavaScript running on the page (XSS risk).

**Production recommendation: http-only cookies**

Why http-only cookies are better:

- The browser sends them automatically with every request
- JavaScript cannot read them, eliminating the XSS attack surface
- Refresh tokens stored in http-only cookies can only be rotated server-side

How to migrate:

1. Add a backend endpoint (e.g. `POST /auth/callback`) that accepts the Supabase `access_token` + `refresh_token` and writes them into two http-only `Set-Cookie` headers.
2. On the client, after the Supabase SDK resolves the OAuth hash, POST the tokens to your backend instead of relying on SDK-managed storage.
3. Add a `POST /auth/refresh` backend endpoint that reads the refresh-token cookie, calls `supabase.auth.admin.refreshSession(refreshToken)`, and reissues the cookies.
4. All authenticated API calls read the cookie from the request (`req.cookies.access_token`) instead of an `Authorization` header.

### OAuth flow

```mermaid
sequenceDiagram
  User->>Client: click Google
  Client->>Supabase: signInWithOAuth(redirectTo=/auth/callback)
  Supabase->>Client: redirect /auth/callback#access_token=...
  Client->>Client: SDK detects hash → stores session → onAuthStateChange fires
  Client->>Client: AuthProvider updates context → navigate /dashboard
```
