# QuickCourt

A full-stack padel court booking platform built for Romania. Users can discover clubs, book courts, pay online or in cash, and split the cost with friends via group bookings.

---

## Features

**For Players**
- Browse padel clubs on a map with filtering and search
- Book courts with flexible start/end time selection
- Pay by card (Stripe) or cash at the club
- Split the court cost 4 ways — share a join code with friends
- View booking history, cancel or leave group bookings
- Leave reviews and ratings for clubs

**For Club Owners**
- Create and manage clubs and courts
- Define dynamic pricing rules by day of week and time window
- View bookings, daily stats, and revenue analytics

**For Platform Staff**
- Platform-wide dashboard with booking and revenue trends
- Advanced analytics: heatmaps, predictions, performance comparisons

---

## Tech Stack

### Frontend

| Category | Technology |
|---|---|
| Framework | React 18 + TypeScript |
| Build Tool | Vite |
| Routing | React Router v7 |
| UI Components | Material UI (MUI) v7 + Radix UI primitives |
| Styling | Tailwind CSS v4 + Emotion |
| Server State | TanStack Query (React Query) v5 |
| Forms | React Hook Form |
| Charts | Recharts |
| Payments | Stripe.js + @stripe/react-stripe-js |
| Animations | Motion (Framer Motion) |
| Notifications | Sonner |
| Auth Client | Better Auth |

### Backend

| Category | Technology |
|---|---|
| Runtime | Node.js + TypeScript |
| Framework | Express v5 |
| Database | PostgreSQL 17 (Docker) |
| ORM | Drizzle ORM |
| Authentication | Better Auth (sessions + Google OAuth) |
| Payments | Stripe (payment intents + webhooks) |
| Validation | Zod |
| Email | Nodemailer |

---

## Project Structure

```
hackathon-proiect/
├── client/                  # React + Vite frontend (port 5173)
│   └── src/app/
│       ├── pages/           # Route-level page components
│       ├── components/      # Reusable UI components
│       ├── hooks/           # Custom React hooks
│       ├── api/             # API client functions
│       ├── context/         # Auth context
│       └── routes.tsx       # Router configuration
│
├── server/                  # Express backend (port 3001)
│   ├── controllers/         # Request handlers
│   ├── routes/              # Route definitions
│   ├── middlewares/         # Auth + role guards
│   ├── db/
│   │   ├── schema.ts        # Drizzle schema + relations
│   │   └── index.ts         # DB connection
│   └── utils/               # Pricing calculation, email
│
├── docker-compose.yml       # PostgreSQL container
└── package.json             # Monorepo root (runs both client + server)
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Docker (for PostgreSQL)

### 1. Install dependencies

```bash
npm install
cd client && npm install
cd ../server && npm install
```

### 2. Set up environment variables

Create a `.env` file in the project root:

```env
# Database
DATABASE_URL=postgresql://hack:yourpassword@localhost:5432/hackathon
POSTGRES_PASSWORD=yourpassword

# Auth
BETTER_AUTH_SECRET=your_secret_here
BETTER_AUTH_URL=http://localhost:3001

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Client
VITE_STRIPE_PUBLIC_KEY=pk_test_...
```

### 3. Start the database

```bash
docker-compose up -d
```

### 4. Push the database schema

```bash
cd server && npm run db:push
```

### 5. Start the development server

```bash
npm run dev
```

This runs both the Vite frontend (`localhost:5173`) and the Express backend (`localhost:3001`) concurrently.

---

## Stripe Webhooks (Local Development)

To receive Stripe payment events locally, use the [Stripe CLI](https://stripe.com/docs/stripe-cli):

```bash
stripe listen --forward-to localhost:3001/payments/webhook
```

Copy the webhook signing secret printed by the CLI and set it as `STRIPE_WEBHOOK_SECRET` in your `.env`.

---

## Database Scripts

```bash
cd server

# Apply schema changes
npm run db:push

# Reset database (drop + reinitialize)
npm run db:reset
```

---

## Payment Flow

1. User selects a court, date, and time
2. Server calculates price (accounting for dynamic pricing rules)
3. Server creates a Stripe Payment Intent and returns a `clientSecret`
4. Frontend renders Stripe's card form using the `clientSecret`
5. Stripe processes the payment and notifies the server via webhook
6. Server updates booking and payment status on webhook receipt

**Split bookings** work the same way but divide the total price across 4 players. Each player completes their own payment intent — the organizer at booking time, joiners when they enter the join code.

---

## Roles

| Role | Access |
|---|---|
| `user` | Book courts, manage own bookings, leave reviews |
| `owner` | Manage their club(s), courts, pricing, view analytics |
| `staff` | Platform-wide analytics and booking overview |(WIP)
