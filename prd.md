# FITZONE

**BUILD YOUR STRONGER SELF.**

## Product Requirements Document (PRD)

**Version 1.0 | December 2026 | Web Application**  
`React + Vite • Node.js + Express • MongoDB Atlas • Razorpay`

---

## 1. Project Overview

Fitzone is a modern gym website and membership platform. Visitors can explore gym facilities, programs, trainers, and plans. Users can register, log in, purchase membership through Razorpay, and manage their membership in a personal dashboard. Admins manage users, plans, memberships, payments, and contact submissions.

### Objectives

- Build a premium, responsive fitness website.
- Provide secure registration, login, and role-based access.
- Offer 1-month, 6-month, and 1-year membership plans.
- Enable online membership purchases with Razorpay.
- Activate memberships only after backend payment verification.
- Provide member dashboards and payment history.
- Provide admin tools for gym operations.

---

## 2. Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React.js + Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API Client | Axios |
| Backend | Node.js + Express.js |
| Database / ODM | MongoDB Atlas + Mongoose |
| Authentication | JWT |
| Password hashing | bcrypt |
| Payments | Razorpay |
| UI design | Google Stitch |
| Coding agent | Google Antigravity |
| Hosting | Vercel (frontend), Render/Railway (backend) |

---

## 3. User Roles

### Guest / Visitor

- Browse homepage, programs, trainers, facilities, and membership plans.
- Register or login.
- Submit contact form.

### Registered User / Member

- Login/logout and manage profile.
- Purchase or renew membership.
- View current membership, validity, and payment history.

### Admin

- View admin dashboard and metrics.
- Manage users, plans, memberships, and payments.
- Manage contact messages.
- Activate, suspend, or cancel memberships with authorization.

---

## 4. Scope

### MVP In Scope

- Responsive landing page and public sections.
- Authentication and protected routes.
- Membership pricing and purchase flow.
- Razorpay checkout and backend signature verification.
- Member dashboard, payment history, expiry handling.
- Admin dashboard and management screens.
- Contact form.

### Future Scope (Not MVP)

- Mobile apps, diet planner, workout tracking, AI fitness coach.
- QR attendance, biometric access, referral rewards, loyalty points.
- Automatic recurring subscriptions and online class booking.

---

## 5. Pages & UI Requirements

| Page | Requirements |
| --- | --- |
| Home | Navbar; hero; about; programs; trainers; facilities; membership pricing; testimonials; contact; footer. |
| About | Gym introduction, mission, vision, fitness philosophy. |
| Programs | Strength, muscle building, weight loss, cardio, functional training, personal training cards. |
| Trainers | Photo, name, specialty, experience, description. |
| Facilities | Equipment, free weights, cardio, functional area, lockers (where offered). |
| Membership | Plan cards, duration, price, benefits, select plan CTA. |
| Login | Email/password, validation, forgot password, register link. |
| Register | Name, email, phone, password, confirm password, terms checkbox. |
| Checkout | Selected plan, amount, summary, Razorpay CTA, success/failure states. |
| User Dashboard | Membership status, plan, dates, remaining days, progress, renewal, transactions. |
| Admin | Overview, users, memberships, plans, payments, contact messages, settings. |
| Contact | Name, email, phone, subject, message, validation and submission feedback. |

---

## 6. Membership Plans & Rules

| Plan | Duration | Proposed Price |
| --- | --- | --- |
| Monthly | 1 calendar month | ₹999 |
| Half-Yearly | 6 calendar months | ₹4,999 |
| Yearly | 12 calendar months | ₹8,999 |

- Prices are proposed initial values and should be stored in the database so admins can update them.
- Membership is activated only after payment is verified on the backend.
- Calculate durations using calendar months, not fixed 30-day approximations.
- Prevent overlapping memberships by default.
- Renewals may be scheduled to start after an existing membership expires.
- Expired memberships should transition to expired status through an expiry-processing mechanism.
- Preserve membership history.
- Admin may suspend/cancel memberships subject to permissions and audit records.

---

## 7. Functional Requirements

### FR-01 Registration

- Validate required fields and email format.
- Prevent duplicate email.
- Hash passwords with bcrypt.
- Validate password strength and confirmation.
- Return clear success/error messages.

### FR-02 Login & Auth

- Verify credentials and issue JWT.
- Protect user and admin routes.
- Logout and handle expired/invalid tokens.
- Use secure token handling appropriate for production.

### FR-03 Plans & Membership

- List active plans.
- Backend retrieves plan price from database.
- Create membership only after verified payment.
- Store dates and status; support renewal/scheduling and history.

### FR-04 Payment

- Create Razorpay order on backend.
- Open checkout on frontend.
- Verify signature on backend.
- Check amount, currency, order, and user ownership.
- Save payment and avoid duplicate processing.
- Support webhook signature verification.

### FR-05 Dashboard

- Display profile and membership details.
- Show start/expiry dates and remaining days.
- Show payment history and renewal CTA.

### FR-06 Admin

- Dashboard statistics.
- Search/filter users.
- Manage plans and memberships.
- View transactions.
- Manage contact submissions.

### FR-07 Contact

- Validate contact fields.
- Store submission or send via configured email service.
- Admin can mark new/read/resolved.

---

## 8. User Flows

### New member purchase flow

1. Visit Fitzone and explore plans.
2. Register and log in.
3. Select membership plan.
4. Backend validates plan and creates Razorpay order.
5. Frontend opens Razorpay checkout.
6. User completes payment.
7. Backend verifies payment signature and order details.
8. Payment is saved; membership is activated or scheduled.
9. Dashboard shows membership details.

### Renewal flow

1. Log in and view membership.
2. Choose renewal plan.
3. Create order and complete payment.
4. Backend verifies payment.
5. Create renewal membership, scheduled after current membership when applicable.
6. Dashboard updates.

---

## 9. Database Requirements

- **Database:** `fitzone`
- **Collections:** `users`, `membershipplans`, `memberships`, `payments`, `contacts`

### User

- **Fields:** `name`, `email` (unique), `phone`, `password hash`, `role` (`"user"` | `"admin"`), `isActive`, `timestamps`.
- Never return password hashes.
- Public registration must not assign admin role.

### MembershipPlan

- **Fields:** `name`, `slug`, `durationMonths`, `price`, `currency` (`INR`), `benefits`, `isPopular`, `isActive`, `timestamps`.

### Membership

- **Fields:** `userId`, `planId`, `paymentId`, `startDate`, `endDate`, `status` (`pending`/`scheduled`/`active`/`expired`/`cancelled`/`suspended`), `timestamps`.

### Payment

- **Fields:** `userId`, `planId`, `membershipId`, `amount`, `currency`, `provider`, `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, `status` (`created`/`pending`/`paid`/`failed`/`refunded`), `verifiedAt`, `timestamps`.

### Contact

- **Fields:** `name`, `email`, `phone`, `subject`, `message`, `status` (`new`/`read`/`resolved`), `createdAt`.

---

## 10. REST API Requirements

**Development base URL:** `http://localhost:5000/api`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login |
| POST | `/auth/logout` | Logout |
| GET | `/auth/me` | Current user |
| POST | `/auth/forgot-password` | Forgot password (if included) |
| POST | `/auth/reset-password` | Reset password (if included) |
| GET | `/plans` | List active plans |
| GET | `/plans/:id` | Plan details |
| GET | `/memberships/my` | Current memberships |
| GET | `/memberships/history` | Membership history |
| POST | `/memberships/renew` | Renewal flow |
| POST | `/payments/create-order` | Create Razorpay order |
| POST | `/payments/verify` | Verify payment |
| GET | `/payments/my` | Payment history |
| POST | `/payments/webhook` | Razorpay webhook with signature verification |
| GET | `/admin/dashboard` | Admin statistics |
| GET | `/admin/users` | List/search users |
| GET | `/admin/memberships` | List memberships |
| GET | `/admin/payments` | List payments |
| POST | `/admin/plans` | Create plan |
| PATCH | `/admin/plans/:id` | Update plan |
| PATCH | `/admin/memberships/:id/status` | Update membership status |
| PATCH | `/admin/users/:id/status` | Update user status |
| POST | `/contact` | Submit contact form |
| GET | `/admin/contacts` | View contact messages |
| PATCH | `/admin/contacts/:id` | Update contact status |

---

## 11. Payment Flow & Security

1. Authenticated user selects plan.
2. Backend validates plan and reads current price from database.
3. Backend creates Razorpay order.
4. Frontend opens Razorpay checkout.
5. Frontend sends payment identifiers/details to backend.
6. Backend verifies Razorpay signature and checks order, amount, currency, and user ownership.
7. Payment is marked paid only after successful verification.
8. Membership is activated or scheduled.
9. Webhook events are verified and handled idempotently.

### Security Rules

- Never expose Razorpay secret or JWT secret to frontend.
- Never trust frontend payment-success callback alone.
- Prevent duplicate verification and membership creation.
- Use test credentials in development.
- Keep payment/order records for audit and support.

---

## 12. Authentication & Security

- JWT authentication with expiry and secure token handling.
- bcrypt password hashing.
- Helmet security headers.
- CORS allowlist.
- Rate limiting for login, registration, and payment endpoints.
- Input validation and sanitization.
- Centralized error handling.
- Role-based authorization for admin endpoints.
- Environment variables for secrets.
- Do not commit `.env` files.
- Secure MongoDB and Razorpay credentials.
- Admin account created through protected seed/process, not public signup.

### Environment Variables (example names)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=
```

---

## 13. UI/UX Design System

| Token | Value |
| --- | --- |
| Primary | `#B9FF66` |
| Background | `#101211` |
| Card background | `#1B1D1B` |
| Main text | `#F5F5F5` |
| Secondary text | `#A1A1A1` |
| Border | `#303330` |
| Success | `#22C55E` |
| Error | `#EF4444` |

- Premium gym aesthetic; dark theme with lime accents.
- Bold typography and high-quality fitness imagery.
- Clean spacing, reusable components, consistent buttons/cards.
- Responsive layouts for mobile, tablet, desktop.
- Accessible labels, keyboard focus, contrast.
- Loading, error, empty, success states and toast notifications.

---

## 14. Non-Functional Requirements

| Category | Requirement |
| --- | --- |
| Performance | Optimize images, lazy load, avoid oversized bundles. |
| Security | Secure auth, payment verification, validation, access control. |
| Scalability | Modular frontend and backend architecture. |
| Maintainability | Reusable components, clear folder structure, documentation. |
| Availability | Stable hosting and health checks. |
| Usability | Clear navigation and straightforward checkout. |
| Responsive | Mobile, tablet and desktop. |
| SEO | Metadata and semantic HTML for public pages. |
| Accessibility | Keyboard navigation, readable contrast, labels. |
| Reliability | Centralized error handling and data integrity. |

---

## 15. Admin Dashboard

### Overview Metrics

- Total registered members
- Active memberships
- Expired memberships
- Revenue collected
- Pending payments
- New registrations

### Admin Modules

- **Users:** search, filter, view details, activate/deactivate.
- **Memberships:** list, plan, dates, status, activate/suspend/cancel.
- **Plans:** create/update/disable, price, duration, benefits.
- **Payments:** transaction ID, user, plan, amount, status, date.
- **Contact:** view, mark read, resolve.

Only authorized admin users can access admin APIs. Important admin actions should be logged.

---

## 16. Acceptance Criteria

### Website

- [ ] Homepage loads and navigation works.
- [ ] Programs, trainers, facilities and plans render.
- [ ] Responsive layout works.
- [ ] Contact form validates and submits.

### Authentication

- [ ] Register/login/logout work.
- [ ] Duplicate email rejected.
- [ ] Password hashed.
- [ ] Protected routes enforced.
- [ ] Admin routes inaccessible to ordinary users.

### Membership

- [ ] Three plans available with correct prices/durations.
- [ ] Purchase and renewal flow works.
- [ ] Dates are correct.
- [ ] Membership activates after verified payment.
- [ ] Expiry/status updates correctly.
- [ ] History retained.

### Payment

- [ ] Checkout opens.
- [ ] Test payment succeeds.
- [ ] Signature verification works.
- [ ] Failed payment does not activate.
- [ ] Duplicate requests do not create duplicates.
- [ ] Payment history saved.

### Admin

- [ ] Admin dashboard loads.
- [ ] Users/plans/memberships/payments can be managed.
- [ ] Contact submissions can be managed.

---

## 17. Testing Requirements

### Frontend

- Navigation, forms, plan selection, checkout UI, dashboard.
- Mobile responsiveness.
- Loading, error, and empty states.

### Backend

- Register/login, authentication, authorization.
- Membership endpoints.
- Order creation and payment verification.
- Admin endpoints and validation.

### Razorpay Test Scenarios

- Successful payment, failed payment, checkout cancellation.
- Invalid signature, duplicate verification.
- Wrong amount, wrong order/user.
- Webhook signature verification.

---

## 18. Development Roadmap

| Phase | Deliverable |
| --- | --- |
| 1 | Environment setup: Node.js, Git, Antigravity |
| 2 | Google Stitch UI design |
| 3 | React frontend setup |
| 4 | Landing page and reusable UI |
| 5 | Express backend setup |
| 6 | MongoDB Atlas models/connection |
| 7 | Authentication |
| 8 | Membership system |
| 9 | Razorpay integration |
| 10 | User dashboard |
| 11 | Admin dashboard |
| 12 | Testing and bug fixing |
| 13 | Deployment |

---

## 19. Deployment

- **Frontend:** Vercel.
- **Backend:** Render or Railway.
- **Database:** MongoDB Atlas.
- **Payments:** Razorpay; test mode during development, live mode after validation.
- Configure production CORS, environment variables, HTTPS, health check, and webhook URL.
- Never commit secrets to GitHub.

---

## 20. Final Deliverables

- Responsive Fitzone website and UI designs.
- React frontend source code.
- Express backend source code.
- MongoDB Atlas integration and models.
- Authentication and role-based access.
- Membership management.
- Razorpay payment integration.
- User dashboard and admin dashboard.
- Contact form.
- API documentation.
- Testing results.
- GitHub repository, README and deployment.

### Project Success Definition

- **Member journey:** Visit website → Register → Login → Select membership → Pay through Razorpay → Payment verified → Membership activated/scheduled → View dashboard.
- **Admin journey:** Login → View dashboard → Manage members → Manage memberships → Manage plans → View payments → Monitor revenue.
