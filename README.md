# NexWaste — Client (Frontend)

> **Smart Waste Collection & Recycling Platform** — A modern, full-stack web application that simplifies door-to-door waste collection, enforces transparent per-kilogram pricing, tracks closed-loop recycling, and provides role-isolated workspaces for **Customers**, **Field Operators**, and **Platform Administrators**.

- **Frontend Repository:** [NexWaste-client](https://github.com/rashid-datawiz/NexWaste-client)
- **Backend Repository:** [NexWaste-server](https://github.com/rashid-datawiz/NexWaste-server)
- **Live Backend API:** `https://nex-waste-server.vercel.app`

---

## The Problem NexWaste Solves

Urban households and commercial facilities often struggle with:
- **Unpredictable pickup schedules** and no visibility after submitting a collection request.
- **Opaque billing**, where customers are charged flat estimates instead of actual collected weight.
- **Zero recycling accountability**, making it impossible to know how much collected waste is actually recycled versus sent to landfill.
- **Fragmented operations**, where dispatchers, field collectors, and customers rely on phone calls and spreadsheets.

**NexWaste solves this end to end:**
1. Customers request multi-category pickups online with **server-locked unit-price snapshots** (`$/kg`).
2. Admins triage incoming requests, manage live categories/service areas/recycling centers, and assign verified Field Operators.
3. Operators confirm pickup slots, weigh waste on site, upload collection proof photos, and record **mass-balanced recycling splits** (`Recyclable + Non-Recyclable = Actual Weight`).
4. Customers pay strictly for **actual collected weight** via **Stripe Checkout** (verified exclusively by cryptographic server webhooks).
5. A **database-grounded Gemini AI Recycling Assistant** helps users sort materials accurately using live MongoDB catalog data.

---

## Key Features & Role-Based Workspaces

### Public Website (`/`, `/about`, `/services`, `/waste-categories`)
- Editorial forest-and-lime UI built with `Manrope` typography, Framer Motion transitions, and a persistent dark-forest sticky navbar.
- **Dynamic Catalog**: Waste categories, accepted item examples, `$/kg` rates, and active service areas fetched live from MongoDB (zero hardcoded catalog data).
- **Interactive Pickup Estimator** & 3-slide Ken Burns hero showcase.
- **Floating AI Recycling Assistant**: Multi-turn Gemini chat grounded in live active categories and service areas.

### Customer Portal (`/dashboard`)
- **Overview Dashboard**: 6 live KPI cards, recent pickup feed, and Recharts status breakdown.
- **5-Step Pickup Request Wizard** (`/dashboard/request-pickup`): Multi-category selection, estimated weights, optional Cloudinary waste photos, active service area selection, date/time slot, and itemized review.
- **My Requests & Lifecycle Timeline** (`/dashboard/requests`, `/dashboard/requests/[id]`): Search, status filter, date sorting, pagination, 6-stage visual timeline, pre-collection cancellation with confirmation dialog, and **Stripe Checkout** with webhook-verified polling.
- **Payment History & Profile** (`/dashboard/payments`, `/dashboard/profile`): Paginated Stripe invoice log and profile/avatar editor with Cloudinary uploads.

### Field Operator Console (`/operator/dashboard`)
- **Operations Overview**: 6 KPI cards + **3 Recharts analytics charts** (monthly collection stats, category recyclable/non-recyclable distribution, status mix).
- **Assigned Pickups Queue** (`/operator/requests`): Role-isolated queue showing pickup address, waste categories, estimated weight, search, filter, and pagination.
- **Field Execution Console** (`/operator/requests/[id]`):
  - Confirm or update pickup schedule (`APPROVED` → `SCHEDULED`).
  - Record actual collected weights per category + optional Cloudinary proof photo (`SCHEDULED` → `AWAITING_PAYMENT`).
  - Log **mass-balanced sorting & recycling** (`PAID` only; validates `|recyclable + nonRecyclable - actual| < 0.001`) and mark requests `COMPLETED`.
- **Sorting & Recycling Workbench** (`/operator/recycling`): Dedicated queue of verified `PAID` jobs ready for sorting.

### Platform Admin Console (`/admin/dashboard`)
- **Executive Analytics**: **9 live KPI cards** + **7 Recharts visualizations** powered by parallel MongoDB aggregation pipelines (waste by category, recyclable vs. non-recyclable donut, monthly collection trend, monthly verified PAID revenue, area-wise stats, recycling center performance, and 9-status distribution).
- **Dynamic Catalog & Workforce CRUD**:
  - **Waste Categories** (`/admin/categories`): Full CRUD + Cloudinary image uploads + safe soft-deactivation when referenced.
  - **Service Areas & Recycling Centers** (`/admin/areas`): Tabbed CRUD with safe soft-deactivation.
  - **Field Operators** (`/admin/operators`): Admin-only account provisioning, live workload stats, assignment history modal, and session-revoking deactivation.
  - **Collection Requests Queue** (`/admin/requests`): Global search, status/payment filters, sorting, pagination, **Approve & Assign**, **Reassign**, and **Reject** with required reason.

### Cross-Cutting UX & Security
- **Better Auth + Bearer JWT**: Email/Password + Google OAuth, automatic token refresh on `401`, strict `RoleGuard` route protection.
- **Live In-App Notifications**: Bell dropdown with unread badge, 30s refresh, single-read, and mark-all-read across all shells.
- **Custom Error & Loading Boundaries**: Dedicated `401` (`/unauthorized`), `403` (`/access-denied`), `404` (`not-found.tsx`), `500` (`error.tsx`), and skeleton loaders.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Framework** | Next.js 15 (App Router), React 19, TypeScript |
| **Styling & Motion** | Tailwind CSS, Framer Motion, Lucide Icons, Sonner Toasts |
| **Data Visualization** | Recharts |
| **Forms & Validation** | React Hook Form, Zod (`@hookform/resolvers`) |
| **Authentication** | Better Auth Client (`better-auth/react` + JWT plugin) |
| **Backend Integration** | Typed Fetch API client with Bearer JWT auto-refresh (`src/lib/api.ts`) |
| **Deployment** | Vercel |

---

## Project Structure

```text
client/
├── public/                     # Brand emblems & editorial photography
└── src/
    ├── app/
    │   ├── (public pages)      # /, /about, /services, /waste-categories, /privacy, /terms
    │   ├── login/ & register/  # Auth split-panel views + /auth/callback
    │   ├── dashboard/          # Customer portal (overview, 5-step wizard, requests, payments, profile)
    │   ├── operator/           # Operator console (overview, assigned requests, sorting workbench)
    │   ├── admin/              # Admin console (overview, categories, areas, operators, requests)
    │   └── error boundaries    # not-found.tsx, error.tsx, loading.tsx, /unauthorized, /access-denied
    ├── components/
    │   ├── admin/              # AdminShell sidebar & topbar
    │   ├── ai/                 # Floating Gemini AI Recycling Assistant widget
    │   ├── auth/               # RoleGuard client boundary
    │   ├── brand/              # NexWasteLogo component
    │   ├── customer/           # CustomerShell sidebar & topbar
    │   ├── home/               # Modular home page sections & live estimator
    │   ├── layout/             # Sticky Navbar, Footer (with X logo), NotificationsDropdown
    │   ├── operator/           # OperatorShell sidebar & topbar
    │   └── ui/                 # ConfirmDialog (AlertDialog), StatusBadge primitives
    ├── lib/                    # api.ts, auth-client.ts, utils.ts
    ├── providers/              # AuthProvider context
    └── types/                  # Shared TypeScript interfaces & enums
```

---

## Local Development Setup

### Prerequisites
- Node.js `>= 20.x`
- Running instance of [NexWaste-server](https://github.com/rashid-datawiz/NexWaste-server)

### 1. Clone & Install
```bash
git clone https://github.com/rashid-datawiz/NexWaste-client.git
cd NexWaste-client
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the root of `NexWaste-client`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5001
```
*(For production on Vercel, set `NEXT_PUBLIC_API_URL` to your deployed backend URL, e.g. `https://nex-waste-server.vercel.app`.)*

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Available Scripts
| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server on port `3000` |
| `npm run build` | Compile and verify production build |
| `npm run start` | Run production server on port `3000` |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |

---

## Demo Credentials

Seeded via the backend (`npm run seed`) and available via **1-Click Quick Demo Fill** on `/login`:

| Role | Email | Password | Dashboard Route |
|---|---|---|---|
| **Admin** | `admin@nexwaste.com` | `Admin@1234` | `/admin/dashboard` |
| **Operator** | `operator1@nexwaste.com` | `Operator@1234` | `/operator/dashboard` |
| **Customer** | `customer@nexwaste.com` | `Customer@1234` | `/dashboard` |

---

## License

Built as a full-stack smart waste management and circular-economy showcase platform.
