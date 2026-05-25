# Smart Invoice Management System

A full-stack invoice management app built with **Next.js 15** (App Router), **Supabase** (PostgreSQL + Auth + Realtime), and **Tailwind CSS**. Supports role-based access for a single **Admin** and multiple **Vendors**.

## Features

- Admin & vendor login with Supabase Auth
- Vendor self-registration (always creates `vendor` role)
- Role-based dashboards with protected routes (middleware + layouts)
- Admin: view all invoices, approve/reject/pending with one click
- Vendor: create invoices, view own submissions only
- Real-time status updates via Supabase Realtime
- Row Level Security (RLS) on all tables
- Responsive, modern UI with loading and error states

## Tech stack

| Layer        | Technology              |
| ------------ | ----------------------- |
| Frontend/API | Next.js 15 App Router   |
| Database     | Supabase PostgreSQL     |
| Auth         | Supabase Auth           |
| Styling      | Tailwind CSS            |
| Language     | TypeScript              |
| Hosting      | Vercel (recommended)    |

## Project structure

```
app/
  admin/dashboard/     # Admin-only dashboard
  vendor/dashboard/    # Vendor-only dashboard
  login/               # Admin & vendor login
  register/            # Vendor registration
components/
  auth/                # Login & register forms
  dashboard/           # Dashboard shells
  invoices/            # Invoice form, table, admin list
  layout/              # Navbar
  ui/                  # Reusable UI primitives
lib/
  supabase/            # Browser, server, middleware clients
  types.ts             # Shared TypeScript types
supabase/migrations/   # SQL schema + RLS
```

## Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project (free tier works)

---

## Supabase setup

### 1. Create a project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) and create a new project.
2. Wait for the database to finish provisioning.

### 2. Run the database migration

1. Open **SQL Editor** in your Supabase dashboard.
2. Copy the contents of [`supabase/migrations/001_schema.sql`](supabase/migrations/001_schema.sql).
3. Paste and **Run** the script.

This creates:

- `users` — profiles linked to `auth.users` with `admin` | `vendor` role
- `invoices` — invoice records with status workflow
- RLS policies for admin/vendor access
- Trigger to auto-create vendor profile on signup
- Realtime publication for `invoices`

### 3. Enable Realtime (if needed)

In Supabase Dashboard → **Database** → **Replication**, ensure `invoices` is enabled for Realtime. The migration adds it to `supabase_realtime`; if that step fails, enable it manually.

### 4. Configure authentication

1. Go to **Authentication** → **Providers** → **Email**.
2. Enable Email provider.
3. For local development, you may disable **Confirm email** under Email settings so vendors can sign in immediately after registration.

### 5. Create the single Admin user

There is only one admin. Do **not** use the registration page for admin.

1. Go to **Authentication** → **Users** → **Add user**.
2. Enter admin email and password, then create the user.
3. Copy the user's **UUID** from the users list.
4. In **SQL Editor**, run (replace values):

```sql
UPDATE public.users
SET role = 'admin', full_name = 'System Admin'
WHERE id = 'PASTE-ADMIN-UUID-HERE';
```

If the trigger did not create a row yet:

```sql
INSERT INTO public.users (id, email, full_name, role)
VALUES (
  'PASTE-ADMIN-UUID-HERE',
  'admin@yourcompany.com',
  'System Admin',
  'admin'
)
ON CONFLICT (id) DO UPDATE SET role = 'admin';
```

### 6. Get API credentials

From **Project Settings** → **API**, copy:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Local development

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

Copy the example file and add your Supabase credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> **Note:** Do not commit `.env.local`. The service role key is optional and not required for this app.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Test the flow

1. Sign in as **admin** → `/admin/dashboard`
2. Register a **vendor** at `/register` → sign in → `/vendor/dashboard`
3. Vendor submits an invoice → appears on admin dashboard
4. Admin approves/rejects → vendor dashboard updates in real time

---

## Deploy to Vercel

### 1. Push to GitHub

Initialize git, commit, and push to a GitHub repository.

### 2. Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new).
2. Import your repository.
3. Framework preset: **Next.js** (auto-detected).
4. Add environment variables:

| Name                          | Value                    |
| ----------------------------- | ------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`    | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key  |

5. Click **Deploy**.

### 3. Supabase redirect URLs (production)

In Supabase → **Authentication** → **URL Configuration**:

- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: add `https://your-app.vercel.app/**`

### 4. Verify build locally (optional)

```bash
npm run build
npm start
```

---

## Deploy on Render (optional)

Render can host the Next.js app as a **Web Service**:

1. Connect your GitHub repo on [render.com](https://render.com).
2. Environment: **Node**
3. Build command: `npm install && npm run build`
4. Start command: `npm start`
5. Add the same `NEXT_PUBLIC_*` environment variables.
6. Use your Render URL in Supabase redirect settings.

Database and auth remain on Supabase; Render only hosts the Next.js frontend/API.

---

## Security

- **RLS** enforces that vendors only read/insert their own invoices; admins read/update all.
- **Middleware** redirects users to the correct dashboard by role.
- **Server layouts** double-check role before rendering admin/vendor pages.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

---

## Invoice statuses

| Status     | Description                          |
| ---------- | ------------------------------------ |
| Submitted  | Default when vendor creates invoice  |
| Pending    | Admin marked for review              |
| Approved   | Admin approved                       |
| Rejected   | Admin rejected                       |

---

## Troubleshooting

| Issue | Solution |
| ----- | -------- |
| "Invalid API key" | Check `.env.local` / Vercel env vars match Supabase dashboard |
| Admin sees vendor dashboard | Run SQL to set `role = 'admin'` for admin UUID |
| Realtime not updating | Enable Replication for `invoices` in Supabase |
| RLS errors on insert | Ensure user is logged in and `vendor_id` matches `auth.uid()` |
| Email confirmation blocks login | Disable confirm email in Supabase Auth settings (dev) |

---

## License

MIT
npm install
npm run dev
# Open http://localhost:3000