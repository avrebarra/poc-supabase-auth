# poc-supabase-auth

A minimal POC for Supabase Auth integration with a Vite + React + TypeScript frontend and a minimal Express + TypeScript backend.

## Stack

- **Frontend**: Vite + React + TypeScript + React Router
- **Backend**: Express + TypeScript, JWT verification via Supabase JWT secret
- **Auth**: Supabase (email/password + Google OAuth)

## Project Structure

```
poc-supabase-auth/
├── packages/
│   ├── client/     # Vite React TS app
│   └── server/     # Express TS API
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

### 3. Enable Google OAuth in Supabase

Go to **Authentication → Providers → Google** and enable it. Add `http://localhost:3000` to your allowed redirect URLs.

### 4. Run

```bash
pnpm dev
```

This starts both server (port 4000) and client (port 3000) concurrently.

## Auth Flow

| Action             | How                                                       |
| ------------------ | --------------------------------------------------------- |
| Sign up            | Client calls `POST /auth/signup` on backend               |
| Login (email/pass) | Client calls `POST /auth/login`, gets JWT back            |
| Login (Google)     | Client uses Supabase JS SDK OAuth directly                |
| Protected route    | Client sends `Authorization: Bearer <token>` to `GET /me` |
| Logout             | Client clears token from localStorage                     |
