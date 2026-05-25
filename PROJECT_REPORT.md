# Smart Invoice Management System — Project Report

---

## 1. Project Overview

### 1.1 What Is This Project?

The **Smart Invoice Management System** is a **full-stack web application** that allows **vendors** to submit invoices and a single **administrator** to review, approve, reject, or mark them as pending. It replaces manual email or spreadsheet workflows with a centralized, secure, role-based portal.

### 1.2 Problem Statement

Organizations that work with multiple vendors often struggle with:

- Scattered invoice submissions (email, paper, spreadsheets)
- No single view of all pending and approved invoices
- Difficulty ensuring vendors only see their own data
- Delayed communication when invoice status changes

This system solves these problems with a unified web portal, role-based access, and real-time status updates.

### 1.3 Objectives

- Provide secure login for **Admin** and **Vendor** roles
- Allow vendors to self-register and submit invoices
- Allow admin to view all invoices and update status with one click
- Enforce data isolation so each vendor sees only their own invoices
- Display live status updates without page refresh
- Deliver a responsive, modern UI deployable to production (Vercel)

### 1.4 Main Features

| Feature | Description |
|--------|-------------|
| Dual login | Same login page; role determines dashboard |
| Vendor registration | Self-signup; always assigned `vendor` role |
| Single admin | One admin account, promoted manually in database |
| Admin dashboard | Global stats + approve/reject/pending actions |
| Vendor dashboard | Personal stats + create invoice + list own invoices |
| Real-time updates | Supabase Realtime syncs status changes instantly |
| Security | Supabase Auth + Row Level Security (RLS) + route protection |
| Responsive UI | Works on mobile and desktop (Tailwind CSS) |

---

## 2. Technology Stack

| Technology | Role in Project | How It Is Used |
|------------|-----------------|----------------|
| **Next.js 15** | Full-stack React framework | App Router for pages, Server Components for layouts/auth checks, Middleware for session refresh and route guards. No separate Express backend. |
| **TypeScript** | Type-safe development | Shared types for User, Invoice, InvoiceStatus, and stats objects |
| **Supabase** | Backend-as-a-Service (BaaS) | Hosts PostgreSQL, Auth, REST API, and Realtime |
| **PostgreSQL** | Persistent database | Tables, triggers, RLS policies, indexes |
| **Supabase Auth** | Authentication | Email/password sign-up and sign-in; JWT in cookies |
| **Supabase Client** (`@supabase/ssr`) | Data access | Browser client for dashboards; server client for layouts; middleware for sessions |
| **Tailwind CSS** | Styling | Utility classes for layout, cards, responsive grids |
| **Lucide React** | Icons | Dashboard stat icons, navbar, buttons |
| **Vercel** | Hosting | Production deployment with environment variables |

### 2.1 Why This Stack?

- **Next.js + Supabase** enables rapid full-stack development without a custom API server
- **Row Level Security (RLS)** enforces data rules at the database level
- **Realtime** provides live updates with minimal code
- **Vercel + Supabase** is a standard, deployment-ready combination

### 2.2 What Is NOT Used

- No custom REST API routes in Next.js (`app/api/...`) — CRUD goes through Supabase
- No Prisma/Drizzle ORM — direct Supabase JavaScript client
- No Redux — React `useState` + Supabase subscriptions

---

## 3. System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER (React)                       │
│  ┌─────────────┐  ┌──────────────────┐  ┌─────────────────┐ │
│  │ Login/      │  │ Admin Dashboard  │  │ Vendor Dashboard│ │
│  │ Register    │  │ (all invoices)   │  │ (own invoices)  │ │
│  └──────┬──────┘  └────────┬─────────┘  └────────┬────────┘ │
└─────────┼──────────────────┼──────────────────────┼─────────┘
          │                  │                      │
          ▼                  ▼                      ▼
┌─────────────────────────────────────────────────────────────┐
│                     NEXT.JS 15 (App Router)                  │
│  ┌─────────────┐  ┌──────────────────┐  ┌─────────────────┐ │
│  │ Middleware  │  │ Server Layouts   │  │ Client Components│ │
│  │ (session +  │  │ (role check)     │  │ (forms, tables)  │ │
│  │  RBAC)      │  │                  │  │                  │ │
│  └─────────────┘  └──────────────────┘  └─────────────────┘ │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      SUPABASE CLOUD                          │
│  ┌─────────────┐  ┌──────────────────┐  ┌─────────────────┐ │
│  │ Auth        │  │ PostgreSQL       │  │ Realtime        │ │
│  │ (JWT/cookie)│  │ (users, invoices)│  │ (live updates)    │ │
│  └─────────────┘  │ + RLS policies   │  └─────────────────┘ │
│                   └──────────────────┘                       │
└─────────────────────────────────────────────────────────────┘
```

### Request Flow

1. User opens a page → **Middleware** refreshes session cookie and redirects if wrong role
2. **Server layout** loads user profile from `public.users` and blocks wrong role
3. **Client components** use Supabase browser client to read/write `invoices`
4. PostgreSQL **RLS** allows or denies each query based on `auth.uid()` and role

---

## 4. Database Design

### 4.1 Entity Relationship

```
auth.users (Supabase managed)
     │
     │ 1:1
     ▼
public.users ──────────────► public.invoices
  (profile)                    (many per vendor)
```

### 4.2 Table: `public.users`

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (PK) | Same as Supabase Auth user ID |
| `email` | TEXT | User email address |
| `full_name` | TEXT | Display name |
| `role` | TEXT | `admin` or `vendor` |
| `created_at` | TIMESTAMPTZ | Account creation time |

### 4.3 Table: `public.invoices`

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID (PK) | Internal primary key |
| `invoice_id` | TEXT (unique) | Business/public invoice identifier |
| `vendor_id` | UUID (FK) | References `users.id` |
| `invoice_number` | TEXT | Human-readable invoice number |
| `invoice_date` | DATE | Date on invoice |
| `amount` | DECIMAL(12,2) | Invoice amount (≥ 0) |
| `description` | TEXT | Optional description |
| `status` | TEXT | Submitted / Pending / Approved / Rejected |
| `created_at` | TIMESTAMPTZ | Submission timestamp |

### 4.4 Database Automation

**Trigger: `on_auth_user_created`**
- Fires when a new row is inserted into `auth.users`
- Automatically creates a matching row in `public.users` with `role = 'vendor'`

**Function: `is_admin()`**
- `SECURITY DEFINER` function checks if logged-in user has admin role
- Used in RLS policies to prevent infinite recursion

### 4.5 Invoice Status Workflow

```
Submitted (default when vendor creates invoice)
    │
    ├──► Pending (admin marks for review)
    │
    ├──► Approved (admin approves)
    │
    └──► Rejected (admin rejects)
```

---

## 5. Security and Access Control

### 5.1 Three Layers of Protection

| Layer | Location | Purpose |
|-------|----------|---------|
| **Middleware** | `middleware.ts` | Session refresh; redirect unauthenticated users; role-based URL protection |
| **Server Layouts** | `app/admin/layout.tsx`, `app/vendor/layout.tsx` | Server-side role verification before rendering |
| **Row Level Security** | PostgreSQL | Database-level enforcement — cannot be bypassed from UI |

### 5.2 RLS Policies Summary

**Users table:**
- Users can read their own profile
- Admins can read all profiles (via `is_admin()`)

**Invoices table:**
- Vendors can SELECT and INSERT only their own invoices (`vendor_id = auth.uid()`)
- Admins can SELECT all invoices and UPDATE any invoice status

### 5.3 Role Rules

- **Only one admin** — created in Supabase Auth, then promoted via SQL: `UPDATE public.users SET role = 'admin'`
- **Registration always creates vendor** — no admin self-registration page

---

## 6. Application Workflows

### 6.1 Vendor Registration Flow

1. User opens `/register`
2. Fills: full name, email, password, confirm password
3. App calls `supabase.auth.signUp()` with metadata `{ full_name }`
4. Supabase creates row in `auth.users`
5. Database trigger inserts row in `public.users` with `role = 'vendor'`
6. User redirected to `/login`

### 6.2 Login and Role-Based Routing

1. User submits email and password on `/login`
2. `signInWithPassword()` establishes session (JWT stored in cookies)
3. App queries `public.users` for `role`
4. If `admin` → redirect to `/admin/dashboard`
5. If `vendor` → redirect to `/vendor/dashboard`
6. Middleware enforces correct dashboard on all future requests

### 6.3 Vendor: Submit Invoice

1. Vendor opens dashboard — loads invoices where `vendor_id = current user`
2. Fills invoice form: number, date, amount, description
3. On submit: `INSERT` into `invoices` with `status = 'Submitted'`
4. RLS ensures `vendor_id` matches logged-in user
5. Invoice appears in vendor list and admin dashboard

### 6.4 Admin: Review Invoice

1. Admin dashboard loads all invoices from all vendors
2. Stats cards show: total count, total amount, status breakdown
3. Admin clicks **Approve**, **Reject**, or **Pending**
4. App runs `UPDATE invoices SET status = ...`
5. Realtime broadcasts change to subscribed clients
6. Vendor dashboard updates automatically without refresh

### 6.5 Real-Time Synchronization

- Both dashboards subscribe to `postgres_changes` on `invoices` table
- Vendor subscription filtered by `vendor_id`
- On INSERT/UPDATE/DELETE, callback refetches invoice list
- UI reflects new data immediately

---

## 7. Project Structure

```
d:\h\
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Home → redirect by role
│   ├── login/page.tsx            # Login page
│   ├── register/page.tsx         # Vendor registration
│   ├── admin/
│   │   ├── layout.tsx            # Admin-only layout + Navbar
│   │   └── dashboard/page.tsx    # Admin dashboard
│   └── vendor/
│       ├── layout.tsx            # Vendor-only layout
│       └── dashboard/page.tsx    # Vendor dashboard
├── components/
│   ├── auth/                     # LoginForm, RegisterForm
│   ├── dashboard/                # AdminDashboard, VendorDashboard, StatsGrid
│   ├── invoices/                 # InvoiceForm, InvoiceTable, AdminInvoiceList
│   ├── layout/                   # Navbar
│   └── ui/                       # Button, Input, Card, StatCard, StatusBadge, etc.
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser Supabase client
│   │   ├── server.ts             # Server Component client
│   │   └── middleware.ts         # Session + route protection logic
│   ├── types.ts                  # TypeScript interfaces
│   └── utils.ts                  # Helpers (formatCurrency, computeStats)
├── supabase/migrations/
│   ├── 001_schema.sql            # Full database setup
│   └── 002_fix_rls_recursion.sql # RLS fix (legacy installs only)
├── middleware.ts                 # Next.js middleware entry
├── .env.local                    # Supabase credentials (not committed)
├── package.json
└── README.md
```

---

## 8. User Interface

### 8.1 Pages

| Page | URL | Access |
|------|-----|--------|
| Home | `/` | Redirects by role |
| Login | `/login` | Public |
| Register | `/register` | Public (creates vendor) |
| Admin Dashboard | `/admin/dashboard` | Admin only |
| Vendor Dashboard | `/vendor/dashboard` | Vendor only |

### 8.2 Admin Dashboard Components

- **Stat cards:** Total invoices, total amount, Submitted, Pending, Approved, Rejected
- **Invoice list:** All vendor invoices with vendor name, date, amount, description, status
- **Action buttons:** Approve, Reject, Pending (one-click status update)

### 8.3 Vendor Dashboard Components

- **Stat cards:** Same metrics but scoped to own invoices
- **Invoice form:** Invoice number, date, amount, description
- **Invoice table:** List of submitted invoices with current status badges

### 8.4 UI Design

- Clean, modern card-based layout
- Color-coded status badges (Submitted, Pending, Approved, Rejected)
- Responsive grid — works on mobile and desktop
- Loading spinners and error alerts for user feedback

---

## 9. Environment Configuration

### 9.1 Required Environment Variables

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project API URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public API key (safe with RLS enabled) |

### 9.2 Optional

| Variable | Purpose |
|----------|---------|
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key; bypasses RLS (not used in normal app flow) |

---

## 10. Setup and Deployment

### 10.1 Local Development

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Add Supabase URL and anon key to .env.local

# Run database migration in Supabase SQL Editor
# (copy contents of supabase/migrations/001_schema.sql)

# Create admin user in Supabase Auth, then run:
# UPDATE public.users SET role = 'admin' WHERE id = 'YOUR-UUID';

# Start development server
npm run dev
# Open http://localhost:3000
```

### 10.2 Production Deployment (Vercel)

1. Push code to GitHub
2. Import repository on vercel.com
3. Set environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy
5. In Supabase → Authentication → URL Configuration, add Vercel domain to redirect URLs

---

## 11. Testing Scenarios

| Test Case | Expected Result |
|-----------|-----------------|
| Vendor registers new account | Account created with role = vendor |
| Vendor submits invoice | Status = Submitted; visible on admin dashboard |
| Vendor accesses `/admin/dashboard` | Redirected to vendor dashboard |
| Admin accesses `/vendor/dashboard` | Redirected to admin dashboard |
| Admin approves invoice | Vendor dashboard shows Approved status live |
| Vendor A tries to view Vendor B invoices | RLS blocks access |
| Unauthenticated user opens dashboard | Redirected to login |

---

## 12. Limitations

- Single admin account only (by design)
- Email/password authentication only (no OAuth)
- No PDF export or payment integration
- No email notifications on status change
- No file attachments on invoices
- No audit log for status change history

---

## 13. Future Enhancements

- Email notifications when invoice status changes
- PDF invoice upload via Supabase Storage
- Multiple admin users with granular permissions
- Export reports to PDF/Excel
- OAuth login (Google, Microsoft)
- Audit trail table for all status changes
- Dashboard analytics charts

---

## 14. Conclusion

The Smart Invoice Management System demonstrates a modern full-stack architecture using Next.js and Supabase. It provides secure, role-based invoice management with real-time updates and database-level security through Row Level Security. The application is scalable, deployment-ready on Vercel, and follows best practices for authentication, authorization, and responsive UI design.

---

## 15. Abstract (For Report Cover Page)

> The Smart Invoice Management System is a role-based full-stack web application built with Next.js 15 and Supabase. Vendors register and submit invoices through a web portal; a single administrator reviews submissions and updates their status (Submitted, Pending, Approved, Rejected). Security is enforced through Supabase Authentication, middleware-based route protection, and PostgreSQL Row Level Security. Real-time subscriptions ensure vendors see status changes immediately without refreshing the page. The system is deployment-ready on Vercel with a PostgreSQL backend hosted on Supabase, providing a complete solution for digital invoice workflow management.

---

**Project:** Smart Invoice Management System  
**Tech Stack:** Next.js 15, TypeScript, Supabase, Tailwind CSS  
**Deployment:** Vercel + Supabase  
