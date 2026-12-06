# FITZONE — Build Your Stronger Self

**Version 1.0** | **December 2026** | **Web Application**  
`React + Vite` • `Node.js + Express` • `MongoDB Atlas` • `Razorpay`

---

## 1. Project Overview
**Fitzone** is a modern gym website and membership platform. Visitors can explore gym facilities, programs, trainers, and plans. Users can register, log in, purchase memberships through Razorpay, and manage their membership in a personal dashboard. Admins manage users, plans, memberships, payments, and contact submissions.

### Objectives
* Build a premium, responsive fitness website.
* Provide secure registration, login, and role-based access.
* Offer 1-month, 6-month, and 1-year membership plans.
* Enable online membership purchases with Razorpay.
* Activate memberships only after backend payment verification.
* Provide member dashboards and payment history.
* Provide admin tools for gym operations.

---

## 2. Technology Stack

| Area | Technology |
| :--- | :--- |
| **Frontend** | React.js + Vite |
| **Styling** | Tailwind CSS |
| **Routing** | React Router |
| **API Client** | Axios |
| **Backend** | Node.js + Express.js |
| **Database / ODM** | MongoDB Atlas + Mongoose |
| **Authentication** | JWT |
| **Password Hashing** | bcrypt |
| **Payments** | Razorpay |
| **UI Design** | Google Stitch |
| **Coding Agent** | Google Antigravity |
| **Hosting** | Vercel (Frontend), Render/Railway (Backend) |

---

## 3. User Roles

* **Guest / Visitor:** Browse homepage, programs, trainers, facilities, and membership plans; register or login; submit contact form.
* **Registered User / Member:** Login/logout and manage profile; purchase or renew membership; view current membership, validity, and payment history.
* **Admin:** View admin dashboard and metrics; manage users, plans, memberships, payments, and contact messages; activate, suspend, or cancel memberships with authorization.

---

## 4. Scope

### MVP In Scope
* Responsive landing page and public sections.
* Authentication and protected routes.
* Membership pricing and purchase flow.
* Razorpay checkout and backend signature verification.
* Member dashboard, payment history, and expiry handling.
* Admin dashboard and management screens.
* Contact form.

### Future Scope (Post-MVP)
* Mobile apps, diet planner, workout tracking, and AI fitness coach.
* QR attendance, biometric access, referral rewards, and loyalty points.
* Automatic recurring subscriptions and online class booking.

---

## 5. Pages & UI Requirements

| Page | Requirements |
| :--- | :--- |
| **Home** | Navbar, hero, about, programs, trainers, facilities, membership pricing, testimonials, contact, footer. |
| **About** | Gym introduction, mission, vision, fitness philosophy. |
| **Programs** | Strength, muscle building, weight loss, cardio, functional training, personal training cards. |
| **Trainers** | Photo, name, specialty, experience, description. |
| **Facilities** | Equipment, free weights, cardio, functional area, lockers (where offered). |
| **Membership** | Plan cards, duration, price, benefits, select plan CTA. |
| **Login** | Email/password, validation, forgot password, register link. |
| **Register** | Name, email, phone, password, confirm password, terms checkbox. |
| **Checkout** | Selected plan, amount, summary, Razorpay CTA, success/failure states. |
| **User Dashboard** | Membership status, plan, dates, remaining days, progress, renewal, transactions. |
| **Admin** | Overview, users, memberships, plans, payments, contact messages, settings. |
| **Contact** | Name, email, phone, subject, message, validation and submission feedback. |

---

## 6. Membership Plans & Rules

| Plan | Duration | Proposed Price |
| :--- | :--- | :--- |
| **Monthly** | 1 calendar month | ₹999 |
| **Half-Yearly** | 6 calendar months | ₹4,999 |
| **Yearly** | 12 calendar months | ₹8,999 |

* Prices are stored in the database so admins can update them dynamically.
* Membership is activated **only** after payment is verified on the backend.
* Durations are calculated using calendar months (not fixed 30-day approximations).
* Overlapping memberships are prevented by default; renewals can be scheduled to start after an existing membership expires.
* Expired memberships transition to `expired` status via an expiry-processing mechanism while preserving history.

---

## 7. Database Schema (`fitzone`)

* **`users`**: `name`, `email` (unique), `phone`, `passwordHash`, `role` (`"user"` | `"admin"`), `isActive`, `timestamps`
* **`membershipplans`**: `name`, `slug`, `durationMonths`, `price`, `currency` (`INR`), `benefits`, `isPopular`, `isActive`, `timestamps`
* **`memberships`**: `userId`, `planId`, `paymentId`, `startDate`, `endDate`, `status` (`pending`/`scheduled`/`active`/`expired`/`cancelled`/`suspended`), `timestamps`
* **`payments`**: `userId`, `planId`, `membershipId`, `amount`, `currency`, `provider`, `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, `status` (`created`/`pending`/`paid`/`failed`/`refunded`), `verifiedAt`, `timestamps
