# FITZONE — Complete Implementation Plan

**Project:** FITZONE — *BUILD YOUR STRONGER SELF.*  
**Architecture:** MERN Stack (`React.js + Vite`, `Tailwind CSS`, `React Router`, `Axios` | `Node.js + Express.js`, `MongoDB Atlas + Mongoose`, `JWT + bcrypt`, `Razorpay`)  
**Reference Sources:** [prd.md](file:///e:/fitzone/prd.md) & [design-preference/stitch_fitzone_fitness_web_platform_ui](file:///e:/fitzone/design-preference/stitch_fitzone_fitness_web_platform_ui)

---

## Architectural Overview & Repository Structure

The application will use a clean, modular monorepo structure inside `e:/fitzone/` with strict separation between frontend (`client/`) and backend (`server/`), leaving `prd.md` and `design-preference/` untouched as living references:

```text
fitzone/
├── prd.md                          # Existing Product Requirements Document (preserved)
├── IMPLEMENTATION_PLAN.md          # This architectural plan
├── design-preference/              # Existing Google Stitch UI exports (preserved)
├── .gitignore                      # Root ignore rules (.env, node_modules, dist)
├── README.md                       # Setup, API docs, architecture & deployment guide
├── client/                         # React + Vite + Tailwind CSS frontend
│   ├── public/
│   └── src/
│       ├── api/                    # Axios instance, interceptors, domain API modules
│       ├── components/             # Reusable UI primitives, layout, guards, modals
│       ├── context/                # AuthContext, ToastContext
│       ├── data/                   # Static catalog data (programs, trainers, facilities, testimonials)
│       ├── hooks/                  # Custom hooks (useAuth, useToast, etc.)
│       ├── pages/                  # Public, Auth, Checkout, Member Dashboard, Admin Dashboard
│       ├── routes/                 # Router configuration & ProtectedRoute / AdminRoute
│       └── utils/                  # Formatters (INR, DD MMM YYYY), validators, helpers
└── server/                         # Node.js + Express.js + Mongoose backend
    └── src/
        ├── config/                 # DB connection, env validation, Razorpay client, logger
        ├── controllers/            # Route handlers
        ├── jobs/                   # Membership expiry & scheduled activation processor
        ├── middleware/             # Auth (JWT), RBAC, rate limiters, validation, error handler
        ├── models/                 # Mongoose schemas (User, MembershipPlan, Membership, Payment, Contact, AuditLog)
        ├── routes/                 # Express routers
        ├── seed/                   # Idempotent seeders (3 plans + protected admin account)
        ├── services/               # Calendar-month date engine, Razorpay verification, email/audit services
        └── utils/                  # Custom ApiError, asyncHandler, validators
```

---

## Phase Dependency Map & Recommended Implementation Order

### Inter-Phase Dependency Matrix

| Phase | Name | Direct Dependencies | Blocks |
| --- | --- | --- | --- |
| **Phase 1** | Environment and project setup | None | Phases 2, 3, 5 |
| **Phase 2** | Google Stitch design audit | Phase 1 (workspace context) | Phases 3, 4, 8 (UI), 9, 10 |
| **Phase 3** | Frontend architecture and reusable components | Phases 1, 2 | Phases 4, 6 (UI), 8 (UI), 9, 10 |
| **Phase 4** | Public website implementation | Phases 2, 3 | Phases 8, 11, 12 |
| **Phase 5** | Backend architecture and MongoDB | Phase 1 | Phases 6, 7, 8, 9, 10, 11 |
| **Phase 6** | Authentication and authorization | Phases 3, 5 | Phases 7, 8, 9, 10, 11 |
| **Phase 7** | Membership management | Phases 5, 6 | Phases 8, 9, 10, 11 |
| **Phase 8** | Razorpay payment integration | Phases 3, 5, 6, 7 | Phases 9, 10, 11 |
| **Phase 9** | Member dashboard | Phases 3, 6, 7, 8 | Phases 11, 12 |
| **Phase 10** | Admin dashboard | Phases 3, 6, 7, 8 | Phases 11, 12 |
| **Phase 11** | Testing and security | Phases 4, 6, 7, 8, 9, 10 | Phase 12 |
| **Phase 12** | Deployment | Phase 11 | Production Release |

### Recommended Logical Implementation Order

While Phases 1–12 are organized cleanly by domain, the highest-velocity and lowest-risk execution sequence is:

1. **Foundation First (Phases 1 → 2):** Initialize project scaffolding, Git hygiene, environment templates, and complete the Google Stitch vs. PRD audit so design tokens, routes, and missing UI specs are locked before writing any JSX or CSS.
2. **Core Frontend Shell & Backend Core in Parallel/Sequence (Phase 5 → Phase 3):** Stand up the Express + MongoDB Atlas server, models, and seeders (Phase 5) alongside the Vite + Tailwind design system, Axios client, and reusable UI primitives (Phase 3).
3. **Auth & Public Presence (Phase 6 → Phase 4):** Implement JWT + bcrypt authentication end-to-end (Phase 6) and build the public pages and contact form wired to `/api/plans` and `/api/contact` (Phase 4).
4. **Core Revenue Engine (Phase 7 → Phase 8):** Build calendar-month membership domain rules, renewal scheduling, and expiry processing (Phase 7), followed immediately by Razorpay order creation, frontend checkout modal, HMAC signature verification, and idempotent webhooks (Phase 8).
5. **Authenticated Portals (Phase 9 → Phase 10):** Build the Member Dashboard wired to live membership/payment APIs (Phase 9) and the Admin Dashboard with KPI analytics, CRUD modals, user/membership controls, and audit logs (Phase 10).
6. **Hardening & Launch (Phase 11 → Phase 12):** Execute full integration, security, and Razorpay test-mode verification (Phase 11), then deploy backend (Render/Railway), frontend (Vercel), and production Razorpay webhooks (Phase 12).

```text
Phase 1 (Setup)
  ├──▶ Phase 2 (Stitch Design Audit) ──▶ Phase 3 (FE Architecture) ──▶ Phase 4 (Public Site)
  │                                               │                          │
  └──▶ Phase 5 (Backend & MongoDB) ──────▶ Phase 6 (Auth & RBAC)             │
                                                  │                          │
                                           Phase 7 (Memberships)             │
                                                  │                          │
                                           Phase 8 (Razorpay Payments) ◀─────┘
                                              │               │
                                       Phase 9 (Member)  Phase 10 (Admin)
                                              │               │
                                              └──────▶ Phase 11 (Testing & Security) ──▶ Phase 12 (Deployment)
```

---

## Phase 1: Environment and Project Setup

### Objective
Establish a clean, reproducible development workspace, Git repository hygiene, environment variable contracts, and separated `client/` (React + Vite) and `server/` (Node.js + Express) project foundations without altering `prd.md` or `design-preference/`.

### Tasks
1. Verify installed toolchains (`node`, `npm`, `git`) and initialize Git in `e:/fitzone` if not already initialized.
2. Create root `.gitignore` covering `node_modules/`, `.env`, `.env.*`, `dist/`, `build/`, coverage reports, and IDE/OS artifacts.
3. Scaffold `client/` using Vite (`react` template) and configure `Tailwind CSS`, `PostCSS`, `React Router`, and `Axios`.
4. Scaffold `server/` with `package.json` (`type: "module"` or CommonJS consistently—recommend ESM `"type": "module"` across modern Node 20+), Express, Mongoose, dotenv, and dev tooling (`nodemon`, `eslint`, `prettier`).
5. Create `.env.example` templates in both `client/` and `server/` matching PRD Section 12 variables (`PORT`, `NODE_ENV`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `CLIENT_URL`, `VITE_API_URL`, `VITE_RAZORPAY_KEY_ID`).
6. Add root convenience scripts or workspace README documenting local dev startup commands.

### Files and Folders to Create
- `e:/fitzone/.gitignore`
- `e:/fitzone/README.md`
- `e:/fitzone/client/package.json`
- `e:/fitzone/client/index.html`
- `e:/fitzone/client/vite.config.js`
- `e:/fitzone/client/tailwind.config.js`
- `e:/fitzone/client/postcss.config.js`
- `e:/fitzone/client/.env.example`
- `e:/fitzone/client/src/main.jsx`
- `e:/fitzone/client/src/App.jsx`
- `e:/fitzone/server/package.json`
- `e:/fitzone/server/.env.example`
- `e:/fitzone/server/src/server.js`

### Dependencies
- None (entry phase).

### Prerequisites
- Node.js (v18+ LTS or v20+ LTS) and npm installed locally.
- Git installed locally.
- MongoDB Atlas account/cluster and Razorpay Test Mode account provisioned (or ready for Phase 5/8).

### Expected Output
- Both `client` and `server` install cleanly, start in development mode (`npm run dev`), and `.env` files are strictly ignored by Git.

### Testing Checklist
- [ ] `git status` confirms `.env` files are ignored and `prd.md` + `design-preference/` remain untouched.
- [ ] `client` Vite dev server boots on `http://localhost:5173`.
- [ ] `server` Express entrypoint boots on `http://localhost:5000` with a temporary `/health` ping.
- [ ] Tailwind CSS utility classes compile and render in `client`.

### Acceptance Criteria
- Clean monorepo directory structure (`client/` and `server/`) initialized.
- All required npm packages listed and resolvable.
- Environment variable templates created with zero hardcoded secrets.

### Potential Risks
- **Tailwind CSS v4 vs v3 config drift:** Stitch HTML exports use a Tailwind v3 `tailwind.config` JS object (`theme.extend.colors`, `fontSize`, `spacing`). Installing Tailwind v3 (`tailwindcss@^3.4`) or explicitly mapping `@theme` in v4 avoids breaking Stitch utility classes (`text-display-lg`, `bg-surface-container`, `duration-state-change`). **Mitigation:** Pin Tailwind CSS v3.4 with `@tailwindcss/forms` to match Stitch's exact config format.
- **Accidental secret commit:** Developers creating `.env` before `.gitignore`. **Mitigation:** Create `.gitignore` first.

---

## Phase 2: Google Stitch Design Audit

### Objective
Audit all files in `design-preference/stitch_fitzone_fitness_web_platform_ui/` against `prd.md` to map every design token, layout, component, asset, and functional gap before writing React components.

### Tasks
1. **Design Token Reconciliation:** Compare `fitzone_design_system.md` and Stitch HTML `<script id="tailwind-config">` against `prd.md` Section 13:
   - Align colors: `primary` (`#B9FF66`), `surface` (`#101211`), `surface-container` (`#1B1D1B`), `on-surface` (`#F5F5F5`), `on-surface-variant` (`#A1A1A1`), `outline-variant` (`#2C2E2C` / PRD `#303330`), `success` (`#96D945` / PRD `#22C55E`), `error` (`#FF5449` / PRD `#EF4444`), `warning` (`#F59E0B`), and container tokens (`#151715`, `#232623`, `#2F3130`, `#1E3700`, `#D2FF9C`, `#690005`, `#FFDAD6`).
   - Verify typography stack (`Sofia Sans Extra Condensed`, `Red Hat Text`, `Red Hat Mono`) and `Material Symbols Outlined` icon font loading in `client/index.html`.
   - Note missing `components/*.html` files referenced at the bottom of `fitzone_design_system.md` (not exported by Stitch; component patterns exist inline via `data-component-id` attributes in the 6 HTML pages).
2. **Screen-to-PRD Gap Analysis:**
   - **Public Pages:** Stitch places About, Programs, Trainers, Facilities, Membership, Testimonials, and Contact on `fitzone_home/code.html`. PRD Section 5 defines both Home sections and distinct page requirements (`Home`, `About`, `Programs`, `Trainers`, `Facilities`, `Membership`, `Contact`). Plan both Home landing sections and dedicated routes (`/about`, `/programs`, `/trainers`, `/facilities`, `/membership`, `/contact`) sharing the same modular section components.
   - **Contact Form Gap:** `fitzone_home/code.html` omits the `subject` input required by PRD Section 5 and Section 9 (`Contact` schema). Add `subject` to the React ContactForm component.
   - **Auth Gaps:** `fitzone_login/code.html` includes a "Continue with Google" button (not in PRD MVP) and a `#forgot` anchor without a page. Decide/document: remove or clearly disable Google OAuth for MVP, and implement `/forgot-password` + `/reset-password/:token` views matching Stitch auth card styling.
   - **Checkout Gaps:** Remove Stitch's `Checkout View State` preview switcher and simulated Razorpay modal; replace with dynamic plan loading from `/api/plans`, pre-filled authenticated user details, live Razorpay Checkout SDK integration, and genuine backend-verified Success/Failure states.
   - **Member Dashboard Gaps:** Remove Stitch's `Active / No Membership / Expired` demo switcher; add `Scheduled` renewal banner state (PRD Section 6 & 9), dedicated tabs/views for `Overview`, `My Membership` (including membership history), `Payment History`, and `Profile/Settings`, and replace non-MVP action stubs (`QR gate access`, `Book Coach Session`, `Freeze Membership`) with MVP-aligned actions (`Renew Membership`, `Upgrade Plan`, `Contact Support`).
   - **Admin Dashboard Gaps:** Add the missing `Pending Payments` and `New Registrations` KPIs (PRD Section 15), full `Contact Messages` table + `new`/`read`/`resolved` status actions, `Users` activate/deactivate toggle (`PATCH /admin/users/:id/status`), `Plans` create/edit/disable modal (`POST /admin/plans`, `PATCH /admin/plans/:id`), and `Memberships` activate/suspend/cancel actions (`PATCH /admin/memberships/:id/status`).
3. **External Image & Link Audit:**
   - Catalog all 11+ `https://lh3.googleusercontent.com/aida/...` image URLs in `fitzone_home`, `fitzone_login`, `fitzone_register`, and `fitzone_member_dashboard`; replace with reliable local assets in `client/public/images/` or curated static fitness photography with fallback handling.
   - Convert all relative `.html` links (`../login/Login.html`, `../checkout/Checkout.html?plan=...`) into React Router paths.
4. **Accessibility & Responsive Audit:** Document heading hierarchy, ARIA roles, `tabular-nums`, `prefers-reduced-motion`, and mobile drawer behavior (`260px` sidebar collapsing cleanly below `lg`).

### Files and Folders to Create
- `e:/fitzone/client/DESIGN_AUDIT.md` (optional concise engineering reference) or documented directly within `IMPLEMENTATION_PLAN.md` + `client/src/styles/tokens.css` specification for Phase 3. *(Keeping `IMPLEMENTATION_PLAN.md` as the single source of truth avoids extra doc clutter.)*

### Dependencies
- Phase 1 (workspace context).

### Prerequisites
- Full inspection of `prd.md` and all 7 files inside `design-preference/stitch_fitzone_fitness_web_platform_ui/`.

### Expected Output
- Complete token mapping table, component inventory, screen-to-route map, image replacement list, and explicit resolution of all Stitch-vs-PRD discrepancies.

### Testing Checklist
- [ ] Every PRD page (12 pages in Section 5) is mapped to either a Stitch screen or a gap-closure React view.
- [ ] Every PRD color, font, radius, and spacing token is accounted for in Tailwind config specs.
- [ ] Every Stitch prototype-only widget (demo state switchers, simulated Razorpay modal, relative `.html` hrefs) is flagged for replacement.

### Acceptance Criteria
- Zero unresolved mismatches between `prd.md` functional requirements and `design-preference/` visual specifications.
- Image asset strategy defined with no dependency on fragile external `lh3.googleusercontent.com/aida/...` links.

### Potential Risks
- **Expiring Stitch image URLs:** Google Stitch `lh3.googleusercontent.com/aida/...` URLs frequently expire or return 403 in production. **Mitigation:** Download/curate optimized WebP/JPG gym photography into `client/public/images/` with explicit `width`/`height` and `loading="lazy"`.
- **Scope creep from Stitch copy:** Stitch UI mentions "QR gate access", "Freeze Membership", "Google OAuth", and "InBody scan" which are Future Scope in PRD Section 4. **Mitigation:** Strictly align interactive features to PRD MVP while keeping clean visual polish.

---

## Phase 3: Frontend Architecture and Reusable Components

### Objective
Build the React + Vite frontend core architecture: Tailwind theme configuration matching the FITZONE Athletic Dark system, global typography/styles, Axios API client with auth interceptors, routing & auth guards, toast notifications, and reusable UI primitives.

### Tasks
1. Configure `client/index.html` with SEO base metadata, page title, Google Fonts (`Sofia Sans Extra Condensed`, `Red Hat Text`, `Red Hat Mono`), `Material Symbols Outlined`, and Razorpay Checkout script tag (`https://checkout.razorpay.com/v1/checkout.js` or dynamic loader utility).
2. Configure `client/tailwind.config.js` and `client/src/index.css` with all exact FITZONE colors, font families, font sizes, spacing gutters, radii, motion durations/easings, `tabular-nums`, and `prefers-reduced-motion` rules.
3. Build `client/src/api/axiosClient.js` configured with `VITE_API_URL`, `withCredentials: true` (if using httpOnly cookies) or Authorization Bearer token attachment, centralized error normalization, and 401 expiry interception.
4. Build `client/src/context/AuthContext.jsx` and `client/src/context/ToastContext.jsx` for global session state (`user`, `loading`, `login`, `register`, `logout`, `refreshUser`) and accessible toast notifications (`success`, `error`, `warning`, `info`).
5. Implement routing shell (`client/src/routes/AppRouter.jsx`) with lazy-loaded pages (`React.lazy` + `Suspense`), `ProtectedRoute`, `AdminRoute`, and `PublicOnlyRoute` (redirecting logged-in users away from `/login` and `/register`).
6. Build reusable UI primitives extracted from Stitch's `data-component-id` patterns:
   - `Button` (`primary`, `secondary`, `danger`, `ghost`, icon support, loading spinner state)
   - `Input` / `Textarea` / `Select` (labels, left icons, password visibility toggle, inline validation errors)
   - `Badge` (membership & payment status pills: `active`, `scheduled`, `pending`, `expired`, `cancelled`, `suspended`, `paid`, `failed`, `refunded`, `new`, `read`, `resolved`)
   - `Card` (`elevated`, `action`, `stat`)
   - `DataTable` (responsive overflow wrapper, loading skeletons, empty state, search/filter bar)
   - `Modal` & `ConfirmDialog` (accessible ESC/backdrop close, focus trap)
   - `Navbar` (sticky header, responsive mobile drawer, auth-aware CTA swap to Dashboard/Admin/Logout)
   - `Footer` (brand, navigation links, social links, copyright)
   - `DashboardLayout` (shared `260px` collapsible sidebar + top header shell for Member and Admin dashboards)
   - `Spinner` / `Skeleton` / `ErrorState` / `EmptyState`
7. Create formatting utilities (`formatCurrencyINR`, `formatDateDDMMMYYYY`, `calculateRemainingDays`, `getErrorMessage`).

### Files and Folders to Create
- `e:/fitzone/client/src/index.css`
- `e:/fitzone/client/src/api/axiosClient.js`
- `e:/fitzone/client/src/context/AuthContext.jsx`
- `e:/fitzone/client/src/context/ToastContext.jsx`
- `e:/fitzone/client/src/hooks/useAuth.js`
- `e:/fitzone/client/src/hooks/useToast.js`
- `e:/fitzone/client/src/routes/AppRouter.jsx`
- `e:/fitzone/client/src/routes/ProtectedRoute.jsx`
- `e:/fitzone/client/src/routes/AdminRoute.jsx`
- `e:/fitzone/client/src/components/ui/Button.jsx`
- `e:/fitzone/client/src/components/ui/Input.jsx`
- `e:/fitzone/client/src/components/ui/Badge.jsx`
- `e:/fitzone/client/src/components/ui/Card.jsx`
- `e:/fitzone/client/src/components/ui/DataTable.jsx`
- `e:/fitzone/client/src/components/ui/Modal.jsx`
- `e:/fitzone/client/src/components/ui/States.jsx`
- `e:/fitzone/client/src/components/ui/ToastContainer.jsx`
- `e:/fitzone/client/src/components/layout/Navbar.jsx`
- `e:/fitzone/client/src/components/layout/Footer.jsx`
- `e:/fitzone/client/src/components/layout/PublicLayout.jsx`
- `e:/fitzone/client/src/components/layout/DashboardLayout.jsx`
- `e:/fitzone/client/src/utils/formatters.js`
- `e:/fitzone/client/src/utils/loadRazorpay.js`

### Dependencies
- Phase 1 (Vite + React + Tailwind setup).
- Phase 2 (Design tokens and component audit).

### Prerequisites
- `tailwind.config.js` token schema finalized.
- Font CDN links and local image asset folder (`client/public/images/`) prepared.

### Expected Output
- A cohesive component library and navigation shell matching Stitch's dark athletic theme (`#101211` surface, `#1B1D1B` cards, `#B9FF66` primary lime) with route guards and Axios plumbing ready for feature pages.

### Testing Checklist
- [ ] All UI primitives render cleanly at mobile (`375px`), tablet (`768px`), and desktop (`1280px`) breakpoints.
- [ ] `Navbar` mobile drawer opens/closes smoothly and updates links when authenticated vs guest.
- [ ] `ProtectedRoute` redirects unauthenticated users to `/login` preserving intended `state.from` destination (e.g., `/checkout?plan=half-yearly`).
- [ ] `AdminRoute` blocks standard `"user"` accounts from `/admin`.
- [ ] Toast notifications appear, auto-dismiss, and support manual dismissal with `role="status"` / `role="alert"`.

### Acceptance Criteria
- Reusable component suite covers 100% of Stitch design primitives with consistent dark-mode contrast and keyboard focus rings.
- Code splitting via `React.lazy` keeps initial bundle lean.

### Potential Risks
- **401 redirect loops in Axios interceptor:** If `/auth/me` returns 401 on initial page load for a guest and triggers a forced redirect to `/login`, guests cannot browse public pages. **Mitigation:** Only trigger redirect on 401 when user was previously authenticated or accessing a protected action, not during initial silent session check.

---

## Phase 4: Public Website Implementation

### Objective
Implement the responsive FITZONE public marketing website—covering the full Home landing page and dedicated routes for About, Programs, Trainers, Facilities, Membership Plans, and Contact—wired to live backend endpoints for plans and contact submissions.

### Tasks
1. Create structured static content datasets (`client/src/data/gymData.js`) for:
   - Gym story, mission, vision, fitness philosophy, and club stats (`18+ Certified Trainers`, `120+ Pro Machines`, `2,400+ Active Members`, `10 Yrs Coaching Legacy`).
   - 6 Training Programs (`Strength Training`, `Muscle Building`, `Weight Loss`, `Cardio Training`, `Functional Training`, `Personal Training`).
   - Trainers (`Vikram Rathore`, `Ananya Deshmukh`, `Rohan Kulkarni` with photo, specialty, experience, description).
   - 5 Facilities (`Pro Equipment`, `Free Weights`, `Cardio Machines`, `Turf Zone`, `Locker Facilities`).
   - Member Testimonials (`Priya Nair`, `Siddharth Menon`, `Kabir Malhotra`).
   - Club location, hours, phone, email, and map coordinates.
2. Build modular public section components matching `fitzone_home/code.html`:
   - `HeroSection` ("BUILD YOUR STRONGER SELF.", primary `JOIN FITZONE`, secondary `EXPLORE MEMBERSHIPS`)
   - `AboutSection`
   - `ProgramsSection` (6 action cards)
   - `TrainersSection` (3 elevated cards with `object-top` portrait framing)
   - `FacilitiesSection` (5 icon cards)
   - `MembershipPlansSection` (fetches active plans dynamically via `GET /api/plans`, highlights `isPopular` Half-Yearly plan with `#B9FF66` border & `MOST POPULAR` badge, fallback loading/error states, CTA navigates to `/checkout?plan=<slug>`)
   - `TestimonialsSection`
   - `ContactSection` (includes `name`, `email`, `phone`, `subject`, `message` per PRD, client validation, submits via `POST /api/contact`, disables submit while loading, displays toast + inline feedback)
3. Compose `HomePage.jsx` combining all sections seamlessly, plus dedicated pages (`AboutPage.jsx`, `ProgramsPage.jsx`, `TrainersPage.jsx`, `FacilitiesPage.jsx`, `MembershipPage.jsx`, `ContactPage.jsx`) and a `404 NotFoundPage.jsx` so every PRD Section 5 page works both via landing scroll and direct route navigation.
4. Add per-page `<title>` and meta descriptions (SEO) and semantic HTML landmarks (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`).

### Files and Folders to Create
- `e:/fitzone/client/public/images/*` (optimized gym floor, programs, trainers images)
- `e:/fitzone/client/src/data/gymData.js`
- `e:/fitzone/client/src/api/plansApi.js`
- `e:/fitzone/client/src/api/contactApi.js`
- `e:/fitzone/client/src/components/home/HeroSection.jsx`
- `e:/fitzone/client/src/components/home/AboutSection.jsx`
- `e:/fitzone/client/src/components/home/ProgramsSection.jsx`
- `e:/fitzone/client/src/components/home/TrainersSection.jsx`
- `e:/fitzone/client/src/components/home/FacilitiesSection.jsx`
- `e:/fitzone/client/src/components/home/MembershipPlansSection.jsx`
- `e:/fitzone/client/src/components/home/TestimonialsSection.jsx`
- `e:/fitzone/client/src/components/home/ContactSection.jsx`
- `e:/fitzone/client/src/pages/public/HomePage.jsx`
- `e:/fitzone/client/src/pages/public/AboutPage.jsx`
- `e:/fitzone/client/src/pages/public/ProgramsPage.jsx`
- `e:/fitzone/client/src/pages/public/TrainersPage.jsx`
- `e:/fitzone/client/src/pages/public/FacilitiesPage.jsx`
- `e:/fitzone/client/src/pages/public/MembershipPage.jsx`
- `e:/fitzone/client/src/pages/public/ContactPage.jsx`
- `e:/fitzone/client/src/pages/public/NotFoundPage.jsx`

### Dependencies
- Phase 2 (Stitch design audit & image replacements).
- Phase 3 (Frontend architecture & UI components).
- Backend `GET /api/plans` and `POST /api/contact` (from Phases 5/7) for full live wiring (can stub/gracefully handle until backend endpoints are live).

### Prerequisites
- Local optimized imagery placed in `client/public/images/`.
- Public routes registered in `AppRouter.jsx`.

### Expected Output
- Pixel-faithful, responsive FITZONE marketing website matching Stitch design aesthetics, displaying dynamic DB-backed plans and persisting contact inquiries.

### Testing Checklist
- [ ] All sections render without layout overflow at `375px`, `768px`, `1024px`, and `1440px`.
- [ ] `MembershipPlansSection` displays loading skeleton, handles API errors gracefully, and renders Monthly (₹999), Half-Yearly (₹4,999, highlighted), and Yearly (₹8,999) from `GET /api/plans`.
- [ ] Clicking `Select Plan` navigates to `/checkout?plan=<slug>` (or prompts login with return redirect).
- [ ] Contact form rejects missing/invalid fields (`name`, `email`, `phone`, `subject`, `message`) and resets + displays confirmation after `201 Created`.
- [ ] Images use `alt` text and `loading="lazy"` (except above-the-fold hero image).

### Acceptance Criteria
- Homepage and all dedicated public pages load cleanly with working navigation.
- Plans are read from backend database rather than hardcoded prices.
- Contact form validates client-side and persists submissions via backend API.

### Potential Risks
- **Slow LCP from large hero image:** Uncompressed hero image slows first paint. **Mitigation:** Serve compressed WebP hero image (`< 150KB`), set `fetchpriority="high"`, and preload if needed.
- **Anchor vs route navigation confusion:** Clicking `Programs` while on `/about` must navigate to `/#programs` or `/programs` cleanly. **Mitigation:** Support dedicated route links in Navbar and smooth-scroll anchor links on `/`.

---

## Phase 5: Backend Architecture and MongoDB

### Objective
Build the modular Express.js backend connected to MongoDB Atlas (`fitzone` database), define all Mongoose models with strict indexes and validation, implement security middleware, centralized error handling, health check, and idempotent database seeders.

### Tasks
1. Configure `server/src/config/env.js` to validate required environment variables at startup (fail fast if `MONGODB_URI` or `JWT_SECRET` is missing).
2. Implement `server/src/config/db.js` connecting to MongoDB Atlas (`dbName: 'fitzone'`) with clean connection error handling and graceful shutdown.
3. Configure Express app (`server/src/app.js`) with security & parsing middleware in exact order:
   - `helmet` security headers
   - `cors` configured with strict allowlist (`CLIENT_URL` and comma-separated production origins) + `credentials: true`
   - **Important:** Mount `POST /api/payments/webhook` raw-body route (`express.raw({ type: 'application/json' })`) *before* `express.json()` so Razorpay webhook signatures verify accurately
   - `express.json({ limit: '100kb' })` and `cookieParser()` (if cookie-based JWT is used)
   - NoSQL injection & XSS input sanitization middleware
   - General API rate limiter + stricter auth/payment rate limiters
   - Health check endpoint `GET /api/health` (verifies Express + MongoDB connection state)
4. Create Mongoose schemas in `server/src/models/` matching PRD Section 9:
   - `User.js`: `name`, `email` (unique, lowercase, trimmed), `phone`, `passwordHash` (`select: false`), `role` (`enum: ['user', 'admin']`, default `'user'`), `isActive` (default `true`), `resetPasswordTokenHash`, `resetPasswordExpiresAt`, `timestamps: true`. Ensure `toJSON` / `toObject` never leak `passwordHash`.
   - `MembershipPlan.js`: `name`, `slug` (unique, lowercase), `durationMonths` (integer >= 1), `price` (number >= 0, INR), `currency` (default `'INR'`), `benefits` (`[String]`), `isPopular` (default `false`), `isActive` (default `true`), `timestamps: true`.
   - `Membership.js`: `userId` (ref `User`, indexed), `planId` (ref `MembershipPlan`), `paymentId` (ref `Payment`), `startDate`, `endDate`, `status` (`enum: ['pending', 'scheduled', 'active', 'expired', 'cancelled', 'suspended']`, indexed), `statusReason`, `updatedBy` (ref `User`), `timestamps: true`.
   - `Payment.js`: `userId` (ref `User`, indexed), `planId` (ref `MembershipPlan`), `membershipId` (ref `Membership`), `amount` (INR rupees or store clearly documented + paise helper; standardize on INR number matching plan `price` and store `amountPaise` or exact INR), `currency` (default `'INR'`), `provider` (default `'razorpay'`), `razorpayOrderId` (unique, indexed), `razorpayPaymentId` (unique, sparse), `razorpaySignature`, `status` (`enum: ['created', 'pending', 'paid', 'failed', 'refunded']`), `failureReason`, `verifiedAt`, `timestamps: true`.
   - `Contact.js`: `name`, `email`, `phone`, `subject`, `message`, `status` (`enum: ['new', 'read', 'resolved']`, default `'new'`), `createdAt` (via `timestamps: { createdAt: true, updatedAt: true }`).
   - `AuditLog.js`: `actorId` (ref `User`), `action`, `targetType`, `targetId`, `metadata`, `createdAt` (for PRD Section 6 & 15 admin action logging).
5. Implement centralized `ApiError`, `asyncHandler`, `notFoundHandler`, and `errorHandler` (handling Mongoose validation errors, duplicate key `11000`, invalid `CastError`, JWT errors).
6. Implement `POST /api/contact` controller & route with input validation + rate limiting.
7. Build idempotent seed script (`server/src/seed/seed.js`) to seed the 3 initial plans (`Monthly` ₹999 / 1 month, `Half-Yearly` ₹4,999 / 6 months / `isPopular: true`, `Yearly` ₹8,999 / 12 months) and a protected admin user via environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`).

### Files and Folders to Create
- `e:/fitzone/server/src/app.js`
- `e:/fitzone/server/src/config/env.js`
- `e:/fitzone/server/src/config/db.js`
- `e:/fitzone/server/src/models/User.js`
- `e:/fitzone/server/src/models/MembershipPlan.js`
- `e:/fitzone/server/src/models/Membership.js`
- `e:/fitzone/server/src/models/Payment.js`
- `e:/fitzone/server/src/models/Contact.js`
- `e:/fitzone/server/src/models/AuditLog.js`
- `e:/fitzone/server/src/utils/ApiError.js`
- `e:/fitzone/server/src/utils/asyncHandler.js`
- `e:/fitzone/server/src/middleware/errorMiddleware.js`
- `e:/fitzone/server/src/middleware/rateLimitMiddleware.js`
- `e:/fitzone/server/src/middleware/validateMiddleware.js`
- `e:/fitzone/server/src/controllers/contactController.js`
- `e:/fitzone/server/src/routes/contactRoutes.js`
- `e:/fitzone/server/src/seed/seed.js`

### Dependencies
- Phase 1 (`server/` initialization).

### Prerequisites
- MongoDB Atlas cluster created, database user credentials generated, and IP access configured for development.

### Expected Output
- Express server connects cleanly to MongoDB Atlas `fitzone` database, exposes `GET /api/health` and `POST /api/contact`, and seeds initial plans and admin account idempotently.

### Testing Checklist
- [ ] `GET /api/health` returns `200 OK` with `{ status: 'ok', db: 'connected' }`.
- [ ] Running `npm run seed` twice creates exactly 3 plans and 1 admin user without duplicate errors.
- [ ] `POST /api/contact` validates fields and stores a `Contact` document with `status: 'new'`.
- [ ] Invalid JSON or oversized payloads return structured JSON error responses without leaking stack traces in production mode.
- [ ] Security headers (`X-Content-Type-Options`, etc.) from `helmet` are present on responses.

### Acceptance Criteria
- All 5 PRD collections (`users`, `membershipplans`, `memberships`, `payments`, `contacts`) plus `auditlogs` exist with enforced schema constraints and indexes.
- Protected seed creates admin account; no public route can create an admin.

### Potential Risks
- **Mongoose 8 + Express 5 compatibility with `express-mongo-sanitize`:** `express-mongo-sanitize` mutates `req.query` which is read-only in Express 5. **Mitigation:** Use Express 4 (`^4.21.x`) or write a lightweight custom recursive sanitizer / strict Zod/Joi schema validation stripping `$` and `.` keys safely.
- **MongoDB Atlas IP whitelist failures during dev:** Local ISP dynamic IP changes block Atlas connections. **Mitigation:** Document Atlas Network Access setup in `README.md`.

---

## Phase 6: Authentication and Authorization

### Objective
Implement secure, production-grade user registration, login, logout, current-user retrieval, optional forgot/reset password flow, JWT protection, bcrypt password hashing, and Role-Based Access Control (RBAC) across both backend and frontend.

### Tasks
1. **Backend Auth Endpoints & Services:**
   - `POST /api/auth/register`: Validate `name`, `email`, `phone`, `password` (min 8 chars, mixed complexity), `confirmPassword`; reject duplicate email (`409 Conflict`); hash password with `bcrypt` (cost factor 12); hardcode `role: 'user'` (ignore any client-supplied `role`); issue JWT.
   - `POST /api/auth/login`: Verify email/password using `bcrypt.compare`; block deactivated accounts (`isActive === false` → `403 Forbidden`); issue JWT.
   - `POST /api/auth/logout`: Clear httpOnly auth cookie (if cookie strategy) and return `200 OK`.
   - `GET /api/auth/me`: Return authenticated user profile (never `passwordHash`).
   - `POST /api/auth/forgot-password` & `POST /api/auth/reset-password`: Generate cryptographically random reset token (`crypto.randomBytes`), store SHA-256 hash + 15-min expiry on `User`, send reset link via configurable email/dev logger, verify token and update hashed password.
2. **Auth & RBAC Middleware (`server/src/middleware/authMiddleware.js`):**
   - `protect`: Extract JWT from `httpOnly` cookie or `Authorization: Bearer <token>`, verify signature & expiry, reload user from DB (ensuring `isActive === true` and account still exists).
   - `authorizeRoles(...roles)`: Enforce `req.user.role` (e.g., `'admin'`) returning `403 Forbidden` otherwise.
   - Apply strict rate limiting (`authLimiter`) to `/auth/login`, `/auth/register`, and `/auth/forgot-password`.
3. **Token Storage Strategy Decision:**
   - Use **httpOnly, Secure (prod), SameSite cookie** OR **Bearer JWT** carefully: Note that cross-origin hosting (Vercel frontend + Render/Railway backend on different domains) requires `SameSite=None; Secure=true` for cookies, which can be blocked by strict Safari/browser third-party cookie policies. **Recommendation:** Support `Authorization: Bearer <token>` (or dual cookie + Bearer header) with short-lived JWT + clean client logout and 401 expiry handling—explicitly documented in `IMPLEMENTATION_PLAN.md` and `README.md`.
4. **Frontend Auth Pages (`LoginPage.jsx`, `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`):**
   - Implement Stitch-faithful `LoginPage` (email with icon, password with visibility toggle, inline field validation, error banner, forgot password link, register link) and `RegisterPage` (name, email, phone, password with 3-bar strength meter, confirm password, terms checkbox, error/success banners).
   - Wire forms to `AuthContext` (`login`, `register`) with redirect back to `location.state?.from` (e.g. `/checkout?plan=yearly`) or role-based default (`/dashboard` for user, `/admin` for admin).

### Files and Folders to Create
- `e:/fitzone/server/src/controllers/authController.js`
- `e:/fitzone/server/src/routes/authRoutes.js`
- `e:/fitzone/server/src/middleware/authMiddleware.js`
- `e:/fitzone/server/src/services/emailService.js`
- `e:/fitzone/client/src/api/authApi.js`
- `e:/fitzone/client/src/pages/auth/LoginPage.jsx`
- `e:/fitzone/client/src/pages/auth/RegisterPage.jsx`
- `e:/fitzone/client/src/pages/auth/ForgotPasswordPage.jsx`
- `e:/fitzone/client/src/pages/auth/ResetPasswordPage.jsx`

### Dependencies
- Phase 3 (Frontend `AuthContext`, `Input`, `Button`, `ProtectedRoute`, `AdminRoute`).
- Phase 5 (`User` model, `ApiError`, rate limiters).

### Prerequisites
- `JWT_SECRET` and `JWT_EXPIRES_IN` configured in `server/.env`.

### Expected Output
- Complete registration, login, logout, session persistence (`/auth/me`), forgot/reset password, and role-protected routes working end-to-end.

### Testing Checklist
- [ ] Registering with valid inputs creates user with `role: 'user'` and hashed password in MongoDB (`passwordHash` never returned in JSON).
- [ ] Registering with `{ role: 'admin' }` in request body still creates `'user'` (privilege escalation blocked).
- [ ] Duplicate email registration returns `409` with clear message.
- [ ] Login with wrong password returns `401`; deactivated user returns `403`.
- [ ] Accessing `/api/memberships/my` or `/api/admin/dashboard` without token returns `401`.
- [ ] Accessing `/api/admin/dashboard` with `"user"` JWT returns `403`.
- [ ] Rate limiter triggers `429` after excessive failed login attempts.

### Acceptance Criteria
- FR-01 and FR-02 satisfied completely.
- Public signup cannot assign admin privileges.
- Auth UI matches Stitch `fitzone_login` and `fitzone_register` layouts and validation states.

### Potential Risks
- **Password validation mismatch:** Stitch prototype allowed 6+ chars in JS (`pwdInput.value.length < 6`), whereas production standards expect stronger passwords (8+ chars, uppercase/lowercase/number). **Mitigation:** Enforce consistent strong password rules on both frontend and backend and display clear helper text.
- **Cross-site cookie blocking on Vercel + Render:** If using cookies across `.vercel.app` and `.onrender.com`, browsers may drop cookies. **Mitigation:** Use Bearer token header or configure custom domain / `SameSite=None; Secure`.

---

## Phase 7: Membership Management

### Objective
Implement the membership plans API, calendar-month date calculation engine, overlap prevention, renewal scheduling, membership history, and automatic expiry-processing mechanism.

### Tasks
1. **Calendar-Month Date Calculation Service (`server/src/services/membershipDateService.js`):**
   - Implement exact calendar-month addition (never fixed `30 * N` days): e.g., `31 Jan + 1 month → 28 Feb` (or `29 Feb` on leap year), `01 Sep 2026 + 6 months → 01 Mar 2027` (or inclusive/exclusive boundary rule standardized consistently—document exact end-of-day boundary rule!).
   - Calculate `remainingDays` accurately from `now` to `endDate` and cycle progress percentage.
2. **Membership Lifecycle & Rules Service (`server/src/services/membershipService.js`):**
   - **New Purchase Rule:** If user has no `active` or `scheduled` membership, `startDate = now`, `endDate = addCalendarMonths(now, plan.durationMonths)`, `status = 'active'`.
   - **Overlap Prevention & Renewal Scheduling Rule:**
     - By default, prevent creating a second concurrent `active` membership (`POST /api/payments/create-order` for standard purchase rejects if user already has an active + scheduled chain, or routes through renewal).
     - For renewals (`POST /api/memberships/renew` or checkout renewal flow): find the latest `active` or `scheduled` membership's `endDate`; schedule the new membership with `startDate = latestEndDate`, `endDate = addCalendarMonths(latestEndDate, plan.durationMonths)`, `status = 'scheduled'`.
   - **Expiry Processing Mechanism (`server/src/jobs/expiryJob.js` + lazy sync helper):**
     - Transition `active` memberships with `endDate <= now` to `status = 'expired'`.
     - Promote `scheduled` memberships whose `startDate <= now && endDate > now` to `status = 'active'`.
     - Run both on a scheduled interval (e.g., every 15 minutes / hourly via `setInterval` or `node-cron`) AND lazily inside membership read queries (`syncUserMemberships(userId)`) so users never see stale statuses even right after midnight.
3. **Public & Member Endpoints:**
   - `GET /api/plans`: List all `isActive: true` plans sorted by `durationMonths` ascending.
   - `GET /api/plans/:id`: Fetch single plan by ID or slug (`404` if not found/inactive).
   - `GET /api/memberships/my`: Sync expiries, return current `active` membership + any upcoming `scheduled` renewal + computed `remainingDays` and `progressPercent`.
   - `GET /api/memberships/history`: Return full chronological membership history for `req.user._id` populated with plan details (`name`, `durationMonths`, `price`).
   - `POST /api/memberships/renew`: Validate selected `planId`, confirm renewal eligibility, and delegate/prepare Razorpay renewal order creation (ensuring membership is **never** created/activated before verified payment!).

### Files and Folders to Create
- `e:/fitzone/server/src/services/membershipDateService.js`
- `e:/fitzone/server/src/services/membershipService.js`
- `e:/fitzone/server/src/jobs/expiryJob.js`
- `e:/fitzone/server/src/controllers/planController.js`
- `e:/fitzone/server/src/routes/planRoutes.js`
- `e:/fitzone/server/src/controllers/membershipController.js`
- `e:/fitzone/server/src/routes/membershipRoutes.js`

### Dependencies
- Phase 5 (`MembershipPlan`, `Membership` models).
- Phase 6 (`protect` auth middleware).

### Prerequisites
- Initial 3 plans seeded in MongoDB Atlas (`Monthly`, `Half-Yearly`, `Yearly`).

### Expected Output
- Reliable plan lookup APIs, accurate calendar-month validity calculations, overlap-safe renewal scheduling, preserved membership history, and automatic expiry transitions.

### Testing Checklist
- [ ] `addCalendarMonths('2026-01-31', 1)` handles end-of-month clamping cleanly without rolling into March.
- [ ] `GET /api/plans` returns only active plans; disabled plans are hidden from public listing.
- [ ] Renewal while an active membership exists schedules `startDate` immediately after current `endDate` with `status: 'scheduled'`.
- [ ] Expiry processor transitions past-due `active` memberships to `expired` and activates `scheduled` memberships once `startDate` is reached.
- [ ] `POST /api/memberships/renew` does NOT activate any membership without a verified Razorpay payment.

### Acceptance Criteria
- All PRD Section 6 & FR-03 rules enforced in backend business logic.
- Membership history is preserved across renewals and expirations.

### Potential Risks
- **Timezone drift between UTC and IST (`Asia/Kolkata`):** Server runs in UTC while gym operates in India (`₹`, IST). **Mitigation:** Store all dates as UTC ISO timestamps in MongoDB, perform calendar-month arithmetic consistently in UTC (or IST day boundaries), and format display dates consistently (`DD MMM YYYY`) in `Asia/Kolkata`.
- **Race condition on concurrent renewal requests:** User double-clicking renew creates two overlapping scheduled memberships. **Mitigation:** Compute schedule inside payment verification using atomic locking / MongoDB session or unique order guard.

---

## Phase 8: Razorpay Payment Integration

### Objective
Implement end-to-end Razorpay payment order creation, frontend Razorpay Checkout modal, backend HMAC-SHA256 signature verification, idempotent webhook handling, and atomic membership activation/scheduling—plus the full Checkout UI (`Checkout`, `Payment Success`, `Payment Failure`).

### Tasks
1. **Backend Razorpay Client & Payment Controller (`server/src/config/razorpay.js`, `server/src/controllers/paymentController.js`):**
   - `POST /api/payments/create-order` (protected + rate-limited):
     - Validate `planId` (and optional `mode: 'new' | 'renew'`).
     - Fetch `MembershipPlan` from MongoDB (`isActive === true`) — **never accept price or amount from frontend**.
     - Check overlap rule (block duplicate active purchase if not renewing, or allow renewal scheduling).
     - Call `razorpay.orders.create({ amount: plan.price * 100, currency: plan.currency, receipt, notes: { userId, planId, mode } })`.
     - Persist `Payment` document with `status: 'created'`, `amount: plan.price`, `currency: 'INR'`, `razorpayOrderId`.
     - Return `{ orderId, amount, currency, keyId, plan, userPrefill }`.
   - `POST /api/payments/verify` (protected + rate-limited):
     - Accept `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`.
     - Fetch `Payment` by `razorpayOrderId`; verify `payment.userId.equals(req.user._id)` (ownership check!).
     - Idempotency check: if `payment.status === 'paid'` and `payment.membershipId` exists, return `200 OK` with existing payment & membership without creating a duplicate.
     - Compute expected HMAC-SHA256 signature: `crypto.createHmac('sha256', RAZORPAY_KEY_SECRET).update(razorpay_order_id + '|' + razorpay_payment_id).digest('hex')` using `crypto.timingSafeEqual`.
     - Optionally cross-verify order/payment amount & currency via Razorpay API (`razorpay.orders.fetch` / `razorpay.payments.fetch`) to ensure amount & currency match DB `Payment`.
     - If invalid: mark payment `failed` (if not already paid) and return `400 Bad Request`.
     - If valid: atomically update `Payment` (`status: 'paid'`, `razorpayPaymentId`, `razorpaySignature`, `verifiedAt: new Date()`) and invoke `membershipService.activateOrScheduleFromPayment(payment)` linking `payment.membershipId` and `membership.paymentId`.
   - `GET /api/payments/my` (protected): Return authenticated user's payment history sorted newest first.
   - `POST /api/payments/webhook` (public, raw-body middleware, signature verified):
     - Verify `x-razorpay-signature` header against raw request body using `RAZORPAY_WEBHOOK_SECRET` and `crypto.timingSafeEqual`.
     - Handle `payment.captured` / `order.paid` idempotently (activates/schedules membership if client closed browser before `/verify` completed!).
     - Handle `payment.failed` (records `failed` status & `failureReason` without touching active memberships).
2. **Frontend Checkout Page (`client/src/pages/checkout/CheckoutPage.jsx`):**
   - Build Stitch-faithful Checkout layout: contextual header (`Back to Plans`, `FITZONE`, `256-Bit SSL`), 3-plan selector (`?plan=` query param pre-selection), Member Details summary, Order Summary card, and `PAY WITH RAZORPAY` CTA.
   - Dynamically load Razorpay script (`loadRazorpay()`), call `POST /api/payments/create-order`, open `new window.Razorpay(options)` with prefill & FITZONE `#B9FF66` theme color.
   - Handle `handler` callback → call `POST /api/payments/verify` → show loading verification overlay → render **Payment Success** view (with Payment ID, Amount Paid, Valid Until / Scheduled Start, CTA to `/dashboard`).
   - Handle `payment.failed` event & `modal.ondismiss` → render **Payment Failure** / **Cancelled** view with Reference ID, reason, `Retry Payment`, and `Contact Support` (`/contact`).

### Files and Folders to Create
- `e:/fitzone/server/src/config/razorpay.js`
- `e:/fitzone/server/src/services/paymentService.js`
- `e:/fitzone/server/src/controllers/paymentController.js`
- `e:/fitzone/server/src/routes/paymentRoutes.js`
- `e:/fitzone/server/src/routes/webhookRoutes.js`
- `e:/fitzone/client/src/api/paymentsApi.js`
- `e:/fitzone/client/src/pages/checkout/CheckoutPage.jsx`
- `e:/fitzone/client/src/components/checkout/PaymentSuccessView.jsx`
- `e:/fitzone/client/src/components/checkout/PaymentFailureView.jsx`

### Dependencies
- Phase 3 (UI components, `loadRazorpay`, `ProtectedRoute`).
- Phase 5 (`Payment` model, raw-body webhook mount in `app.js`).
- Phase 6 (`protect` middleware).
- Phase 7 (`MembershipPlan` pricing + `activateOrScheduleFromPayment`).

### Prerequisites
- Razorpay Test Mode API Key ID, Key Secret, and Webhook Secret configured in `.env`.

### Expected Output
- Secure, tamper-proof Razorpay checkout flow where memberships are created/activated **only** after backend cryptographic signature verification or verified webhook confirmation.

### Testing Checklist
- [ ] Successful test payment creates `paid` Payment record and `active` (or `scheduled`) Membership.
- [ ] Tampered `razorpay_signature` is rejected with `400` and does NOT activate membership.
- [ ] Calling `/payments/verify` with another user's `razorpayOrderId` returns `403`.
- [ ] Calling `/payments/verify` twice for the same order does NOT create a second Membership (idempotency verified).
- [ ] Dismissing Razorpay modal or triggering a test failure keeps membership inactive and renders failure/retry state.
- [ ] Webhook with valid `x-razorpay-signature` activates pending order; invalid signature returns `400`.

### Acceptance Criteria
- FR-04 and PRD Section 11 security rules 100% implemented.
- `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET` never leave `server/`.
- Frontend Checkout matches Stitch `fitzone_membership_checkout` design across Checkout, Success, and Failure states.

### Potential Risks
- **Raw body corruption on webhook route:** If `express.json()` runs globally before the webhook route, `JSON.stringify(req.body)` may differ from Razorpay's raw payload bytes and fail signature verification. **Mitigation:** Mount `webhookRoutes` in `app.js` *before* `express.json()`, using `express.raw({ type: 'application/json' })`.
- **Verify + Webhook race condition:** Both client `/verify` and Razorpay `payment.captured` webhook arrive within milliseconds of each other. **Mitigation:** Use atomic conditional update (`findOneAndUpdate({ _id, status: { $ne: 'paid' } }, ...)` or MongoDB transaction) before creating the `Membership`.

---

## Phase 9: Member Dashboard

### Objective
Build the authenticated Member Dashboard where members view their profile, current/scheduled membership status, validity dates, remaining days, cycle progress, membership history, payment history, and trigger plan renewals or upgrades.

### Tasks
1. Build frontend API modules (`client/src/api/membershipsApi.js`) for `/memberships/my`, `/memberships/history`, `/memberships/renew`, and `/payments/my`.
2. Implement `MemberDashboardPage.jsx` using `DashboardLayout` (`260px` sidebar with `Dashboard`, `My Membership`, `Payment History`, `Profile`, `Logout`) matching `fitzone_member_dashboard/code.html`:
   - **Overview / Membership Card:**
     - Handles all real states dynamically: `Active` (lime border, start/expiry dates in `DD MMM YYYY`, remaining days in `tabular-nums`, progress bar, `Renew Membership` CTA), `Scheduled Renewal` banner (shows upcoming renewal start/end dates), `Expired` (error border + `Renew Now` CTA), and `No Membership` (empty state + `Explore & Buy Plan` CTA).
   - **Quick Actions Row:** `Renew / Extend Plan`, `Upgrade Plan` (to `/checkout`), `Contact Support` (to `/contact`).
   - **My Membership & History Section:** Displays active, scheduled, and past memberships (`expired`, `cancelled`, `suspended`) with dates and status badges.
   - **Payment History Table:** Displays `razorpayPaymentId` (or order ID), Plan, Date, Amount (`₹`), and Status badge (`Paid`, `Pending`, `Failed`, `Refunded`), plus empty state if no transactions exist.
   - **Profile Section:** Displays member name, email, phone, account status, and member since date (with optional profile phone/name update endpoint if desired, or clean read-only + password reset link).

### Files and Folders to Create
- `e:/fitzone/client/src/api/membershipsApi.js`
- `e:/fitzone/client/src/pages/dashboard/MemberDashboardPage.jsx`
- `e:/fitzone/client/src/components/dashboard/MembershipStatusCard.jsx`
- `e:/fitzone/client/src/components/dashboard/MembershipHistoryTable.jsx`
- `e:/fitzone/client/src/components/dashboard/PaymentHistoryTable.jsx`
- `e:/fitzone/client/src/components/dashboard/MemberProfileSection.jsx`

### Dependencies
- Phase 3 (`DashboardLayout`, `Badge`, `DataTable`, `States`).
- Phase 6 (`AuthContext`, `ProtectedRoute`).
- Phase 7 (`GET /memberships/my`, `GET /memberships/history`).
- Phase 8 (`GET /payments/my`, `/checkout` renewal link).

### Prerequisites
- Member authentication and membership/payment backend endpoints functional.

### Expected Output
- Complete, responsive Member Portal where users manage and monitor their memberships and Razorpay transactions with real backend data.

### Testing Checklist
- [ ] User with no membership sees `No Active Membership` empty state and CTA to `/checkout`.
- [ ] User with active membership sees accurate start date, expiry date, remaining days, and cycle progress bar.
- [ ] User who completes a renewal sees both `Active` membership and `Scheduled` upcoming membership in dashboard/history.
- [ ] Payment history table renders accurate Razorpay IDs, amounts, dates, and status pills.
- [ ] Mobile sidebar drawer toggles properly on small viewports.

### Acceptance Criteria
- FR-05 and all Member Dashboard requirements in PRD Section 5 & 16 met.
- Zero hardcoded Stitch mock data (`Arjun Mehta`, static `pay_RZP948102`) remains.

### Potential Risks
- **Edge-case progress bar math:** If a membership is `scheduled` (future `startDate`) or newly activated (`0 days elapsed`), division by zero or negative percentages could occur. **Mitigation:** Clamp progress percentage strictly to `[0, 100]` and guard `totalDays > 0`.

---

## Phase 10: Admin Dashboard

### Objective
Build the role-protected Admin Console (backend admin APIs + frontend Admin Dashboard) enabling administrators to monitor KPIs, search/filter/toggle users, manage plans, manage memberships (activate/suspend/cancel), inspect Razorpay transactions, and triage contact messages with audit logging.

### Tasks
1. **Backend Admin Controller & Routes (`server/src/controllers/adminController.js`, `server/src/routes/adminRoutes.js`)** — all protected by `protect` + `authorizeRoles('admin')`:
   - `GET /api/admin/dashboard`: Aggregate & return PRD Section 15 metrics:
     - `totalMembers`, `activeMemberships`, `expiredMemberships`, `revenueCollected` (sum of `paid` payments), `pendingPayments`, `newRegistrations` (e.g., last 30 days), plus monthly revenue breakdown (last 6 months), plan distribution, recent registrations, recent payments, and unread contacts count.
   - `GET /api/admin/users`: Pagination + search (`name`/`email`/`phone`) + filter (`isActive`, membership status).
   - `PATCH /api/admin/users/:id/status`: Activate/deactivate user (`isActive`), prevent admin from deactivating themselves, log to `AuditLog`.
   - `GET /api/admin/memberships`: Pagination + status filter (`active`, `scheduled`, `expired`, `suspended`, `cancelled`, `pending`) populated with user & plan.
   - `PATCH /api/admin/memberships/:id/status`: Validate allowed status transitions (`active`, `suspended`, `cancelled`), record `statusReason` & `updatedBy`, log to `AuditLog`.
   - `POST /api/admin/plans`: Create new plan (`name`, `slug`, `durationMonths`, `price`, `benefits`, `isPopular`, `isActive`), log to `AuditLog`.
   - `PATCH /api/admin/plans/:id`: Update plan price, duration, benefits, `isPopular`, or disable (`isActive: false`), log to `AuditLog`.
   - `GET /api/admin/payments`: List/filter Razorpay transactions populated with user & plan.
   - `GET /api/admin/contacts`: List/filter contact messages (`new`, `read`, `resolved`).
   - `PATCH /api/admin/contacts/:id`: Update contact status (`new` → `read` → `resolved`), log to `AuditLog`.
2. **Frontend Admin Dashboard (`client/src/pages/admin/AdminDashboardPage.jsx`)** matching `fitzone_admin_dashboard/code.html`:
   - **Overview Tab:** 6 KPI cards (Total Members, Active Memberships, Expired Memberships, Revenue Collected, Pending Payments, New Registrations), 6-month revenue bar chart, Plan Distribution progress bars, Recent Registrations & Recent Payments lists.
   - **Users / Members Tab:** Live search input, status filter, user table, User Details modal, Activate/Deactivate confirmation action.
   - **Memberships Tab:** Membership table with status filter, Activate / Suspend / Cancel action buttons with confirmation dialog & optional reason.
   - **Plans Tab:** Plan cards (`Monthly`, `Half-Yearly`, `Yearly`, etc.) + `Create Plan` modal + `Edit Plan` modal (price, duration, benefits, popular toggle, active toggle).
   - **Payments Tab:** Transaction table (`razorpayPaymentId`/`razorpayOrderId`, User, Plan, Amount, Status badge, Date) with status filter.
   - **Contact Messages Tab:** Message list/table with unread badge count in sidebar, view full message modal, and `Mark Read` / `Mark Resolved` buttons.

### Files and Folders to Create
- `e:/fitzone/server/src/controllers/adminController.js`
- `e:/fitzone/server/src/routes/adminRoutes.js`
- `e:/fitzone/server/src/services/auditService.js`
- `e:/fitzone/client/src/api/adminApi.js`
- `e:/fitzone/client/src/pages/admin/AdminDashboardPage.jsx`
- `e:/fitzone/client/src/components/admin/AdminOverviewTab.jsx`
- `e:/fitzone/client/src/components/admin/AdminUsersTab.jsx`
- `e:/fitzone/client/src/components/admin/AdminMembershipsTab.jsx`
- `e:/fitzone/client/src/components/admin/AdminPlansTab.jsx`
- `e:/fitzone/client/src/components/admin/AdminPaymentsTab.jsx`
- `e:/fitzone/client/src/components/admin/AdminContactsTab.jsx`
- `e:/fitzone/client/src/components/admin/PlanFormModal.jsx`

### Dependencies
- Phase 3 (`DashboardLayout`, `DataTable`, `Modal`, `Badge`, `AdminRoute`).
- Phase 5 (`User`, `MembershipPlan`, `Membership`, `Payment`, `Contact`, `AuditLog`).
- Phase 6 (`protect`, `authorizeRoles('admin')`).
- Phase 7 & 8 (Memberships & Payments data).

### Prerequisites
- Seeded admin credentials to sign in and verify admin console operations.

### Expected Output
- Full-featured Admin Console backed by MongoDB aggregations, RBAC enforcement, and audit logging.

### Testing Checklist
- [ ] Non-admin user receives `403` on every `/api/admin/*` route and is redirected away from `/admin` in React.
- [ ] Admin dashboard KPIs accurately reflect live DB counts and revenue totals.
- [ ] Updating a plan price in Admin updates the price rendered on the public Home/Membership pages and used in new Razorpay orders.
- [ ] Suspending or cancelling a membership updates its status immediately and writes an `AuditLog` entry.
- [ ] Deactivating a user blocks subsequent logins for that user (`403`).
- [ ] Marking a contact message as `read` / `resolved` updates the sidebar unread badge count.

### Acceptance Criteria
- FR-06, FR-07 (admin side), and PRD Section 15 & 16 Admin criteria completely fulfilled.

### Potential Risks
- **Self-lockout:** Admin accidentally deactivating their own admin account. **Mitigation:** Backend explicitly rejects `PATCH /api/admin/users/:id/status` when `id === req.user._id`.
- **Existing active memberships affected by plan edits:** Editing plan price must NOT retroactively alter past `Payment` amounts or active `Membership` validity. **Mitigation:** `Payment` stores snapshot `amount`, and `Membership` stores fixed `startDate`/`endDate`.

---

## Phase 11: Testing and Security

### Objective
Perform comprehensive automated and manual testing across frontend, backend, database integrity, Razorpay payment edge cases, security hardening, accessibility, and responsive behavior prior to deployment.

### Tasks
1. **Backend Automated Test Suite (Vitest/Jest + Supertest + MongoDB Memory Server or isolated test DB):**
   - Auth tests: register, duplicate email, weak password, role escalation prevention, login, logout, `/me`, expired/invalid JWT, RBAC (`user` vs `admin`).
   - Membership tests: plan listing, calendar-month date edge cases (leap year, 31st-of-month), renewal scheduling after active membership, expiry transition job, history preservation.
   - Payment & Webhook tests: create order uses DB price (ignores client tampering), verify signature success, invalid signature rejection, wrong user order ownership rejection, duplicate verification idempotency, webhook `payment.captured` & `payment.failed` signature checks.
   - Admin & Contact tests: KPI stats, user toggle, membership suspend/cancel + audit log creation, plan update, contact submission + status update.
2. **Frontend & E2E Verification:**
   - Test all public pages, form validations, protected route redirects, Checkout flow (success, failure, modal dismiss), Member Dashboard states (`none`, `active`, `scheduled`, `expired`), and Admin Console CRUD.
   - Verify mobile (`375px`), tablet (`768px`), and desktop (`1280px+`) responsiveness with zero horizontal scrollbars.
   - Verify accessibility: keyboard tab navigation, visible focus outlines, color contrast, semantic landmarks, `aria-label` on icon buttons.
   - Run production Vite build (`npm run build`) and inspect bundle size / console warnings.
3. **Security Audit Pass:**
   - Confirm `.env` excluded from Git, no secrets in `client/` (`VITE_*` contains only `VITE_API_URL` and public `VITE_RAZORPAY_KEY_ID`).
   - Confirm Helmet headers, CORS origin allowlist, rate limiters on auth & payment routes, input sanitization, and no `passwordHash` leakage anywhere.

### Files and Folders to Create
- `e:/fitzone/server/tests/auth.test.js`
- `e:/fitzone/server/tests/membership.test.js`
- `e:/fitzone/server/tests/payment.test.js`
- `e:/fitzone/server/tests/admin.test.js`
- `e:/fitzone/server/tests/contact.test.js`
- `e:/fitzone/TEST_REPORT.md` (summary of executed test scenarios & results)

### Dependencies
- Phases 4, 6, 7, 8, 9, and 10 (all features implemented).

### Prerequisites
- Razorpay Test Mode credentials active for checkout & webhook simulation.
- Dedicated test database URI (or in-memory MongoDB) so test runs do not corrupt dev/seed data.

### Expected Output
- Verified passing backend API & payment security test suite, clean frontend production build, verified Razorpay test scenarios, and zero critical security/accessibility defects.

### Testing Checklist
- [ ] All backend unit & integration tests pass cleanly without skipped assertions.
- [ ] All 8 Razorpay scenarios from PRD Section 17 verified (success, failed, cancelled, invalid signature, duplicate verify, wrong amount, wrong order/user, webhook signature).
- [ ] `npm run build` in `client/` succeeds with zero errors.
- [ ] Lighthouse / DevTools check confirms responsive layout, semantic HTML, and acceptable bundle size.

### Acceptance Criteria
- 100% of PRD Section 16 Acceptance Criteria checked off and verified.
- All PRD Section 17 Testing Requirements passed.

### Potential Risks
- **Testing against live/shared Atlas DB:** Running destructive tests against dev/prod DB wipes seeded plans. **Mitigation:** Enforce `NODE_ENV=test` guard + isolated test database URI in test setup.

---

## Phase 12: Deployment

### Objective
Deploy the production FITZONE backend to Render or Railway, frontend to Vercel, connect MongoDB Atlas production database, configure Razorpay webhooks and environment variables, and verify live production health and end-to-end flows.

### Tasks
1. **MongoDB Atlas Production Setup:**
   - Verify production `fitzone` database, dedicated least-privilege DB user, TLS connection string, and production network access rules.
   - Run protected production seed script once to populate initial 3 plans and secure admin user.
2. **Backend Deployment (Render or Railway):**
   - Configure build/start commands (`npm install`, `npm start`), Node version, and health check path (`/api/health`).
   - Set production environment variables (`NODE_ENV=production`, `MONGODB_URI`, high-entropy `JWT_SECRET`, `JWT_EXPIRES_IN`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `CLIENT_URL=https://<vercel-domain>`).
3. **Frontend Deployment (Vercel):**
   - Configure root directory (`client`), build command (`npm run build`), output directory (`dist`), and SPA fallback rewrite (`vercel.json` rewriting `/*` → `/index.html` so deep links like `/checkout`, `/dashboard`, `/admin` don't 404 on refresh).
   - Set production environment variables (`VITE_API_URL=https://<backend-domain>/api`, `VITE_RAZORPAY_KEY_ID`).
4. **Razorpay Webhook & CORS Finalization:**
   - Register `https://<backend-domain>/api/payments/webhook` in Razorpay Dashboard (Test Mode first, then Live Mode after final validation) for `payment.captured`, `order.paid`, and `payment.failed` events.
   - Verify HTTPS on both domains and strict CORS allowlist matching exact Vercel URL.
5. **Post-Deployment Smoke Test & Documentation:**
   - Verify `/api/health`, public page loads, registration/login, test payment checkout, webhook delivery, member dashboard, and admin dashboard in live production URLs.
   - Finalize `README.md` with deployment URLs, API endpoint documentation, and operations runbook.

### Files and Folders to Create
- `e:/fitzone/client/vercel.json` (SPA rewrite rules for React Router)
- `e:/fitzone/server/render.yaml` (optional Render blueprint) or deployment config notes in `README.md`

### Dependencies
- Phase 11 (all tests passing and security audit signed off).

### Prerequisites
- Vercel account, Render/Railway account, MongoDB Atlas cluster, and Razorpay account (Test Mode validated before switching to Live Mode).

### Expected Output
- Live HTTPS frontend on Vercel, live HTTPS API on Render/Railway, connected MongoDB Atlas database, active Razorpay webhook endpoint, and complete project documentation.

### Testing Checklist
- [ ] Direct browser refresh on `/membership`, `/checkout`, `/dashboard`, and `/admin` does not return `404` on Vercel.
- [ ] `GET https://<backend-domain>/api/health` returns `200 OK`.
- [ ] CORS allows Vercel origin and blocks unauthorized third-party origins.
- [ ] End-to-end member journey (register → login → select plan → Razorpay test pay → verified → dashboard) succeeds in production environment.
- [ ] Razorpay webhook delivery logs return `200 OK` in Razorpay Dashboard.

### Acceptance Criteria
- Production frontend, backend, database, and payment gateway operating reliably over HTTPS with zero committed secrets.
- Both Member Journey and Admin Journey from PRD Section 20 verified end-to-end.

### Potential Risks
- **Vercel SPA 404 on deep routes:** Missing `vercel.json` causes `/dashboard` or `/reset-password/...` to return 404 on hard refresh. **Mitigation:** Include `vercel.json` rewrite rule `{ "source": "/(.*)", "destination": "/index.html" }`.
- **Render free-tier cold starts:** First API request after idle timeout can take 30–50s and cause Razorpay/Axios timeouts. **Mitigation:** Configure generous Axios timeout (`30000ms`), show clear loading feedback on frontend, and configure external uptime ping to `/api/health` or use always-on tier.
- **Razorpay Test vs Live key mismatch:** Mixing test keys on client with live keys on server breaks Checkout. **Mitigation:** Verify matching `RAZORPAY_KEY_ID` and `VITE_RAZORPAY_KEY_ID` per environment.
