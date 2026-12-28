# Bechedaw.com

A community marketplace for pre-owned goods in Bangladesh. Sellers list
second-hand items, an admin reviews every listing before it goes live, and
buyers pay by card through Stripe. Sellers are paid only for confirmed orders.

This repository is the **Next.js client**. The REST API is a separate Express
project.

## Live site

|        | URL                                    |
| ------ | -------------------------------------- |
| Client | https://ph-a10.vercel.app              |
| API    | https://ph-a10-server-seven.vercel.app |

## Test credentials

| Role              | Email  | Password |
| ----------------- | ------ | -------- |
| Admin             | _TODO_ | _TODO_   |
| Seller (approved) | _TODO_ | _TODO_   |
| User (buyer)      | _TODO_ | _TODO_   |

These accounts are created by the API's seed script.

**Stripe test card:** `4242 4242 4242 4242`, any future expiry date, any CVC
and any postcode.

## Key features

### Everyone

- Home page with featured listings, categories, how it works and testimonials
- Browse listings with search, category, condition and price filters,
  sorting and pagination, all kept in the URL
- Listing detail pages with an image gallery, seller info, reviews and
  related listings
- Light and dark mode, responsive from phone to desktop

### Users (buyers)

- Email and password sign-up, with optional Google sign-in
- Wishlist, Stripe checkout and order history with PDF invoices
- Reviews for items they received
- Apply to become a seller

### Sellers

- Create, edit and delete listings with image upload. Deleted listings are
  hidden, but past orders keep their details.
- Manage sales and update order status
- Sales analytics with charts

### Admin

- Approve or reject seller applications and listings
- Remove abusive or fraudulent reviews
- Manage users (ban and unban), categories, orders and refunds
- Transactions and platform analytics

### Challenges

1. **AI shopping assistant:** a chat widget on public pages that answers
   questions and suggests matching listings.
2. **Advanced search:** combined filters, sorting and server-side pagination.
3. **JWT verification and role-based access:** auth runs in Next.js with
   BetterAuth. The API checks each request's JWT against BetterAuth's JWKS
   endpoint, and every route enforces its role.
4. **Analytics with MongoDB aggregation:** dashboards for admin, sellers and
   users, built from aggregation pipelines.

## How auth works

BetterAuth runs inside this Next.js app and shares the MongoDB database with
the API. The client calls the API with `Authorization: Bearer <jwt>`, and the
API verifies the token through JWKS, so no cookies cross origins.

The `users` collection holds profile fields only. **BetterAuth stores the
password hash in the `account` collection, not in `users`.**

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4,
shadcn/ui on Base UI, TanStack Query, BetterAuth and MongoDB.

### npm packages (client)

| Package                                                      | Used for                                |
| ------------------------------------------------------------ | --------------------------------------- |
| `next`, `react`, `react-dom`                                 | Framework                               |
| `better-auth`, `mongodb`                                     | Authentication and its database adapter |
| `@tanstack/react-query`                                      | Data fetching and caching               |
| `react-hook-form`, `@hookform/resolvers`, `zod`              | Forms and validation                    |
| `@base-ui/react`, `shadcn`, `class-variance-authority`, `cn` | UI components and class names           |
| `tailwindcss`, `@tailwindcss/postcss`, `tw-animate-css`      | Styling                                 |
| `motion`                                                     | Animations                              |
| `recharts`                                                   | Dashboard charts                        |
| `lucide-react`                                               | Icons                                   |
| `sonner`                                                     | Toasts                                  |
| `next-themes`                                                | Dark mode                               |
| `date-fns`                                                   | Date formatting                         |
| `jspdf`                                                      | PDF invoices                            |
| `server-only`                                                | Keeps server code out of client bundles |

Dev tools: `typescript`, `eslint`, `eslint-config-next`, `prettier` and
`prettier-plugin-tailwindcss`.

## Running locally

Requires Node.js 20 or later and a MongoDB database. Start the API first.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

The app runs at http://localhost:3000.

### Environment variables

| Name                                       | Purpose                                          |
| ------------------------------------------ | ------------------------------------------------ |
| `NEXT_PUBLIC_API_URL`                      | API base URL, including `/api/v1`                |
| `NEXT_PUBLIC_SITE_URL`                     | This app's public URL                            |
| `BETTER_AUTH_SECRET`                       | BetterAuth signing secret                        |
| `BETTER_AUTH_URL`                          | This app's URL; also the JWT issuer and audience |
| `MONGODB_URI`                              | MongoDB connection string, shared with the API   |
| `DB_NAME`                                  | Database name                                    |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional Google sign-in                          |

### Scripts

| Script              | Does                       |
| ------------------- | -------------------------- |
| `npm run dev`       | Development server         |
| `npm run build`     | Production build           |
| `npm run start`     | Serve the production build |
| `npm run lint`      | ESLint                     |
| `npm run typecheck` | TypeScript check           |
