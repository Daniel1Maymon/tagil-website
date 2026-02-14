# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Tagil** is a minimalist cake ordering website for a home bakery. Built with Next.js 15, TypeScript, Prisma, and Stripe. Features bilingual support (Hebrew RTL + English LTR), guest checkout with magic link tracking, and a simple admin panel.

**Core Philosophy**: Keep it minimal. Avoid over-engineering. No complex scheduling, capacity management, or blocked dates. See `prompt.md` for full requirements.

## Development Commands

```bash
# Development
npm run dev                    # Start dev server (auto-assigns port if 3000 taken)

# Database (Prisma)
npm run db:push               # Push schema changes (no migration)
npm run db:migrate            # Create and run migration
npm run db:seed               # Seed database with sample data
npm run db:studio             # Open Prisma Studio GUI

# Stripe (local webhook testing)
npm run stripe:listen         # Forward webhooks to localhost
                             # Note: Update port in command if dev server is not on 3000

# Production
npm run build                 # Build for production
npm run start                 # Start production server
npm run lint                  # Run ESLint
```

## Architecture Overview

### Routing Structure (App Router)

```
app/[locale]/    
|                                     # Locale-based routing (en, he)
├── hookd                             # Reusable hooks                   
├── (customer)/                       # Customer-facing pages (with customer navigation)
│   ├── page.tsx                      # Home/catalog
│   ├── products/[id]/page.tsx        # Product detail
│   ├── cart/page.tsx                 # Shopping cart
│   ├── checkout/page.tsx             # Checkout form
│   ├── checkout/success/page.tsx     # Order confirmation
│   └── track/[token]/page.tsx        # Order tracking (magic link, no auth)
├── (admin)/                          # Admin pages (protected, with admin sidebar)
│   └── admin/
│       ├── dashboard/page.tsx        # Orders management
│       └── products/page.tsx         # Products list
└── auth/                             # Authentication (not in layout groups)
    ├── login/page.tsx
    └── register/page.tsx
```

**Key Pattern**: Layout groups `(customer)` and `(admin)` provide different navigation without affecting URL structure.

### Critical Flow: Order Creation

Orders are **NOT** created on checkout submission. They're created by Stripe webhook after successful payment:

1. **Checkout page** → User fills form, applies coupon
2. **POST /api/stripe/checkout** → Creates Stripe Checkout session with order data in metadata
3. User completes payment on Stripe
4. **POST /api/stripe/webhook** → Stripe calls webhook with `checkout.session.completed` event
5. Webhook extracts metadata, creates Order + OrderItems in database
6. **Email sent** with tracking link (magic token)
7. Stripe redirects to `/checkout/success`

**Critical**:
- Order data lives in Stripe session metadata until payment succeeds
- Webhook has idempotency check (`stripeSessionId` unique constraint)
- Tracking token is generated during checkout, stored in metadata, used to create magic link

### Database Schema Notes

**Current Setup**: SQLite for development (file: `dev.db`)
**Production**: PostgreSQL (update `schema.prisma` provider and `DATABASE_URL`)

**SQLite Workaround**: `Product.tags` field is `String` (JSON) instead of `String[]` because SQLite doesn't support arrays. Components parse with `JSON.parse(product.tags)`. When switching to PostgreSQL, change back to `String[]` and update components.

**Key Models**:
- `Order` - Has `stripeSessionId` (unique), `trackingToken` (unique), `orderNumber` (unique)
- `OrderItem` - `selectedOptions` stored as JSON (product option selections)
- `Coupon` - Validated server-side in checkout API before Stripe session creation
- `User` - `role` enum (CUSTOMER, ADMIN) for access control

### Internationalization (i18n)

- **Middleware** (`middleware.ts`) handles locale routing and NextAuth
- **Config** (`i18n/request.ts`) - Must return `{ locale, messages }` from `getRequestConfig`
- **Messages** (`messages/en.json`, `messages/he.json`) - Translation files
- **RTL Support** - Tailwind configured with `tailwindcss-rtl`, direction set in layout based on locale

**Pattern**: Use `useTranslations()` in client components, `getTranslations()` in server components/pages.

### Authentication Flow

- **NextAuth.js** with Credentials (email/password) + Google OAuth
- **Role-based access**: Middleware checks `token.role === 'ADMIN'` for `/admin/*` routes
- **Guest checkout**: Authentication is optional, orders can be placed without account
- **No customer dashboard**: Authentication exists for admin access only (per requirements)

### State Management

**Cart**: Client-side context (`lib/cart-context.tsx`) with localStorage persistence
- Cart items include `selectedOptions` (product customizations)
- Total calculated client-side but re-validated server-side in checkout API

**No global state library** - Uses React Context where needed, server components where possible.

## Important Files

### Core Business Logic
- `lib/cart-context.tsx` - Cart state, localStorage sync, total calculations
- `lib/utils.ts` - `generateOrderNumber()`, `generateTrackingToken()`, `formatPrice()`
- `app/api/stripe/checkout/route.ts` - Validates checkout data, creates Stripe session
- `app/api/stripe/webhook/route.ts` - Creates orders, sends confirmation emails (idempotent)
- `app/api/coupons/validate/route.ts` - Server-side coupon validation

### Authentication & Authorization
- `lib/auth.ts` - NextAuth configuration, role callbacks
- `middleware.ts` - Protects admin routes, handles i18n routing

### Email
- `lib/email.ts` - Resend integration, bilingual templates for order confirmation and status updates

### Configuration
- `.env` - **CRITICAL**: `NEXTAUTH_URL` must match dev server port (defaults to 3002 if 3000 taken)
- `next.config.js` - i18n plugin, image remote patterns
- `tailwind.config.ts` - RTL plugin, custom colors

## Development Patterns

### Adding a New Product Option Type
1. Add enum value to `prisma/schema.prisma` (`OptionType` enum)
2. Run `npm run db:migrate`
3. Update product forms (when implemented) to include new type
4. Product detail client already handles dynamic options from database

### Adding Translation
1. Add key to `messages/en.json` and `messages/he.json`
2. Use `t('your.key')` in components
3. Restart dev server to pick up changes

### Modifying Order Status
1. Update `OrderStatus` enum in `prisma/schema.prisma`
2. Add status to status update email logic in `lib/email.ts`
3. Update admin UI status colors in `components/admin/OrderDetailModal.tsx`

### Switching to PostgreSQL
1. Update `prisma/schema.prisma`:
   - Change `provider = "sqlite"` to `provider = "postgresql"`
   - Change `Product.tags` from `String` to `String[]`
   - Add back `@db.Text` attributes removed for SQLite
2. Update `.env` with PostgreSQL `DATABASE_URL`
3. Run `npm run db:migrate`
4. Update components that parse tags as JSON to use tags directly as array

## Environment Variables

**Required for full functionality**:
```env
DATABASE_URL                         # Database connection string
NEXTAUTH_URL                         # App URL (must match dev server port!)
NEXTAUTH_SECRET                      # Random secret for JWT
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY  # Stripe public key
STRIPE_SECRET_KEY                    # Stripe secret key
STRIPE_WEBHOOK_SECRET                # Stripe webhook signing secret
RESEND_API_KEY                       # Resend email API key
EMAIL_FROM                           # Sender email address
```

**Optional**:
```env
GOOGLE_CLIENT_ID                     # Google OAuth
GOOGLE_CLIENT_SECRET                 # Google OAuth
```

## Common Gotchas

1. **Port Mismatch**: If dev server starts on port 3002 (3000 taken), update `NEXTAUTH_URL` in `.env` or redirects/tracking links will break

2. **Tags Field**: Currently stored as JSON string due to SQLite. Must parse with `JSON.parse()` in components. Don't forget to update when switching to PostgreSQL.

3. **Order Creation**: Orders are created by webhook, not by checkout submission. Test with Stripe CLI webhook forwarding: `stripe listen --forward-to localhost:PORT/api/stripe/webhook`

4. **Admin Access**: To access admin panel, login with seeded admin account (`admin@tagil.com` / `admin123`) then navigate to `/[locale]/admin/dashboard`. No automatic redirect or nav link exists.

5. **Idempotency**: Webhook checks for existing order by `stripeSessionId`. Never remove this check or duplicate orders will be created on webhook retries.

6. **Required Field Validation**: Both client-side (HTML `required`) and server-side validation exist in checkout API. Always validate on server even if client validates.

7. **Locale in URLs**: All customer pages require locale prefix (`/en/...` or `/he/...`). Middleware handles redirects to default locale.

## Admin Panel Access

**No UI link exists** - Admin must manually navigate:
1. Login at `/[locale]/auth/login` with admin credentials
2. Navigate to `/[locale]/admin/dashboard`

**Seeded admin credentials**:
- Email: `admin@tagil.com`
- Password: `admin123`

## Testing Order Flow Without Stripe

Currently, order creation requires Stripe webhook. To test end-to-end:
1. Get Stripe test API keys from dashboard
2. Run `stripe listen --forward-to localhost:PORT/api/stripe/webhook`
3. Use test card: `4242 4242 4242 4242`, any future expiry, any CVC

## Known Limitations

Per `prompt.md` requirements (intentional):
- No customer account dashboard or order history page
- No product filtering/search on catalog
- No product create/edit UI forms (use database/Prisma Studio)
- No coupons management UI (use database/Prisma Studio)
- No lead time, capacity management, or blocked dates system
- Guest checkout only (authentication for admin access only)
