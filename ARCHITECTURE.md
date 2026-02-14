# Tagil - Project Architecture

## Overview

Tagil is a minimalist cake ordering website for a home bakery. The architecture prioritizes simplicity and focuses on essential e-commerce functionality without unnecessary complexity.

**Tech Stack**:
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Database**: SQLite (dev) / PostgreSQL (production)
- **ORM**: Prisma
- **Payment**: Stripe
- **Email**: Resend
- **Authentication**: NextAuth.js
- **Internationalization**: next-intl (Hebrew RTL + English LTR)
- **Styling**: Tailwind CSS with RTL support

## Core Philosophy

**Minimal and Focused**: No over-engineering, no complex features like scheduling, capacity management, or blocked dates. The system handles product catalog, cart, checkout, payment, and order tracking.

## System Architecture

### High-Level Flow

```
User Browse → Add to Cart → Checkout → Stripe Payment → Webhook Creates Order → Email Tracking Link
```

### Application Structure

```
tagil-website/
├── app/[locale]/               # Locale-based routing (en, he)
│   ├── (customer)/            # Customer-facing pages
│   ├── (admin)/               # Admin panel
│   └── auth/                  # Authentication pages
├── components/                # React components
├── lib/                       # Business logic & utilities
├── messages/                  # i18n translation files
├── prisma/                    # Database schema & migrations
└── public/                    # Static assets
```

## Routing Architecture

### App Router Structure

The project uses Next.js 15 App Router with layout groups for different sections:

```
app/[locale]/
├── (customer)/                       # Customer routes (has customer nav)
│   ├── page.tsx                      # Home/catalog
│   ├── products/[id]/page.tsx        # Product detail
│   ├── cart/page.tsx                 # Shopping cart
│   ├── checkout/page.tsx             # Checkout form
│   ├── checkout/success/page.tsx     # Order confirmation
│   └── track/[token]/page.tsx        # Order tracking (magic link)
│
├── (admin)/                          # Admin routes (has admin sidebar)
│   └── admin/
│       ├── dashboard/page.tsx        # Orders management
│       └── products/page.tsx         # Products list
│
└── auth/                             # Auth routes (standalone)
    ├── login/page.tsx
    └── register/page.tsx
```

**Key Pattern**: Layout groups `(customer)` and `(admin)` provide different navigation/layouts without affecting the URL structure. All URLs are prefixed with locale (`/en/...` or `/he/...`).

## Data Architecture

### Database Schema

**Current**: SQLite for development (`dev.db`)
**Production**: PostgreSQL (requires schema updates)

**Core Models**:

```prisma
User
├── id, email, password (hashed)
├── name, role (CUSTOMER | ADMIN)
└── orders → Order[]

Product
├── id, name, description, price
├── image, tags (JSON string - SQLite limitation)
└── options → ProductOption[]

ProductOption
├── id, type (SIZE | FLAVOR | FILLING | TOPPING | TEXT)
├── label, values (JSON array)
└── required, product → Product

Order
├── id, orderNumber (unique)
├── stripeSessionId (unique - idempotency)
├── trackingToken (unique - magic links)
├── status (PENDING | CONFIRMED | PREPARING | READY | DELIVERED | CANCELLED)
├── customerEmail, customerName, customerPhone
├── deliveryDate, deliveryAddress, deliveryMethod
├── subtotal, discount, total
├── couponCode, userId (optional)
└── items → OrderItem[]

OrderItem
├── id, productName, price, quantity
├── selectedOptions (JSON - product customizations)
└── order → Order

Coupon
├── code (unique), discountType (PERCENTAGE | FIXED)
├── discountValue, maxUses, usedCount
├── validFrom, validUntil, isActive
└── applicableProducts (JSON array)
```

**SQLite Workaround**: `Product.tags` is stored as JSON string due to SQLite array limitations. Components parse with `JSON.parse()`. When migrating to PostgreSQL, change to `String[]` type.

## Critical Flow: Order Creation

Orders are **NOT** created on checkout submission. They're created asynchronously by Stripe webhook after payment succeeds:

### Order Creation Flow

```
1. User Submits Checkout Form
   ↓
2. POST /api/stripe/checkout
   - Validates form data
   - Validates coupon (if provided)
   - Creates Stripe Checkout session
   - Stores order data in session.metadata:
     * customerEmail, customerName, customerPhone
     * deliveryDate, deliveryAddress, deliveryMethod
     * trackingToken (generated here)
     * cart items with selectedOptions
     * coupon info
   - Returns session.url
   ↓
3. User Redirected to Stripe
   - Completes payment (test card: 4242 4242 4242 4242)
   ↓
4. Stripe Calls Webhook
   POST /api/stripe/webhook
   - Receives checkout.session.completed event
   - Extracts metadata from session
   - **Creates Order + OrderItems in database**
   - Sends confirmation email with tracking link
   - (Idempotent: checks stripeSessionId before creating)
   ↓
5. Stripe Redirects User
   → /checkout/success?session_id=xxx
   ↓
6. User Receives Email
   - Magic tracking link: /track/[token]
```

### Why This Architecture?

- **Idempotency**: Stripe may retry webhooks. Using `stripeSessionId` as unique constraint prevents duplicate orders.
- **Payment Guarantee**: Order only exists if payment succeeded.
- **Decoupling**: Frontend doesn't need to wait for order creation, improving UX.

**Critical**: Order data lives in Stripe session metadata until webhook fires. Never create orders before payment confirmation.

## Authentication & Authorization

### NextAuth.js Setup

**Providers**:
- **Credentials**: Email/password (bcrypt hashed)
- **Google OAuth**: Optional (requires env vars)

**Role-Based Access**:
```typescript
// middleware.ts
if (pathname.includes('/admin') && token?.role !== 'ADMIN') {
  return NextResponse.redirect('/auth/login')
}
```

**Session Structure**:
```typescript
{
  user: { id, email, name, role },
  expires: "..."
}
```

### Access Patterns

- **Guest Checkout**: No authentication required for placing orders
- **Admin Panel**: Requires login + ADMIN role
- **Order Tracking**: Magic link with token (no auth needed)

**No customer dashboard**: Authentication exists solely for admin access (per requirements).

## State Management

### Cart (Client-Side)

**Implementation**: React Context API (`lib/cart-context.tsx`)

```typescript
CartContext {
  items: CartItem[]
  addItem(product, selectedOptions)
  removeItem(productId)
  updateQuantity(productId, quantity)
  clearCart()
  total: number
}

CartItem {
  product: Product
  quantity: number
  selectedOptions: Record<string, string>  // { "Size": "Large", "Flavor": "Chocolate" }
}
```

**Persistence**: localStorage (`tagil-cart` key)
**Validation**: Total recalculated server-side in checkout API

### No Global State Library

- Server Components fetch data directly (no state needed)
- Client state handled by React Context where necessary
- Form state managed by React Hook Form or native form state

## Internationalization (i18n)

### Architecture

**Library**: next-intl

**Setup**:
```
middleware.ts          → Handles locale routing
i18n/request.ts        → Config, returns { locale, messages }
messages/en.json       → English translations
messages/he.json       → Hebrew translations (RTL)
```

### Locale Routing

All routes prefixed with locale:
- `/en/products/123`
- `/he/products/123`

Middleware redirects root `/` to default locale.

### RTL Support

**Tailwind Plugin**: `tailwindcss-rtl`

```typescript
// Layout sets direction
<html dir={locale === 'he' ? 'rtl' : 'ltr'}>
```

Components use RTL-aware utilities:
- `ms-4` instead of `ml-4` (margin-start)
- `pe-2` instead of `pr-2` (padding-end)

### Usage Patterns

```typescript
// Server Components
const t = await getTranslations('namespace')

// Client Components
const t = useTranslations('namespace')

// Usage
t('key.path')
```

## API Architecture

### API Routes

```
app/api/
├── stripe/
│   ├── checkout/route.ts       # Create Stripe session
│   └── webhook/route.ts        # Handle payment events
├── coupons/
│   └── validate/route.ts       # Validate coupon codes
└── admin/
    └── orders/
        └── [id]/
            └── route.ts        # Update order status
```

### Checkout API

**POST /api/stripe/checkout**

**Input**:
```typescript
{
  items: CartItem[]
  customerEmail: string
  customerName: string
  customerPhone: string
  deliveryDate: string
  deliveryAddress: string
  deliveryMethod: "DELIVERY" | "PICKUP"
  couponCode?: string
}
```

**Process**:
1. Validate required fields
2. Validate coupon (if provided)
3. Calculate totals (with discount)
4. Generate tracking token
5. Create Stripe Checkout session with metadata
6. Return session URL

**Output**:
```typescript
{ url: "https://checkout.stripe.com/..." }
```

### Webhook API

**POST /api/stripe/webhook**

**Signature Verification**: Uses `STRIPE_WEBHOOK_SECRET` to verify request authenticity.

**Handled Events**:
- `checkout.session.completed`: Creates order, sends email

**Idempotency**: Checks for existing order by `stripeSessionId` before creating.

## Email Architecture

### Implementation

**Provider**: Resend
**Templates**: React Email components

**Email Types**:
1. **Order Confirmation**: Sent after payment
   - Order details, tracking link
   - Bilingual (matches order locale)

2. **Order Status Update**: Sent when admin changes status
   - Status change notification
   - Bilingual

### Email Structure

```typescript
// lib/email.ts
sendOrderConfirmation(order, locale)
sendOrderStatusUpdate(order, locale, newStatus)
```

**Magic Tracking Link**:
```
${process.env.NEXTAUTH_URL}/${locale}/track/${order.trackingToken}
```

**Critical**: `NEXTAUTH_URL` must match dev server port or links break.

## Frontend Architecture

### Component Structure

```
components/
├── customer/              # Customer-facing components
│   ├── ProductCard.tsx
│   ├── ProductOptions.tsx
│   ├── CheckoutForm.tsx
│   └── ...
├── admin/                 # Admin panel components
│   ├── OrderDetailModal.tsx
│   ├── OrderStatusBadge.tsx
│   └── ...
└── ui/                    # Shared UI components
    ├── Button.tsx
    ├── Input.tsx
    └── ...
```

### Server vs Client Components

**Default to Server Components**:
- Product lists
- Product details page
- Admin dashboard

**Use Client Components for**:
- Cart (needs useState, localStorage)
- Forms (needs form state)
- Modals (needs state)
- Interactive elements

## Security Architecture

### Payment Security

- **PCI Compliance**: No card data touches server (Stripe Checkout handles it)
- **Webhook Verification**: All webhook requests verified with signing secret
- **Metadata Only**: Order data stored in Stripe metadata, not in our DB until payment succeeds

### Authentication Security

- **Password Hashing**: bcrypt with salt rounds
- **Session Management**: NextAuth.js with JWT
- **CSRF Protection**: Built into Next.js forms
- **Role-Based Access**: Middleware enforces admin routes

### Data Validation

- **Client-Side**: HTML5 required fields, React validation
- **Server-Side**: All API routes validate input (never trust client)
- **Coupon Validation**: Server-side only (prevents discount manipulation)

## Environment Configuration

### Required Variables

```env
# Database
DATABASE_URL="file:./dev.db"              # SQLite for dev

# Auth
NEXTAUTH_URL="http://localhost:3002"      # Must match dev port!
NEXTAUTH_SECRET="random-secret"           # Generate with openssl rand -base64 32

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Email
RESEND_API_KEY="re_..."
EMAIL_FROM="noreply@tagil.com"
```

### Optional Variables

```env
# Google OAuth
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

## Development Workflow

### Starting Development

```bash
npm run dev                # Starts on 3000, or 3002 if taken
npm run db:studio          # Open Prisma Studio
npm run stripe:listen      # Forward webhooks to localhost
```

### Testing Order Flow

1. Start dev server
2. Start Stripe CLI webhook forwarding:
   ```bash
   stripe listen --forward-to localhost:3002/api/stripe/webhook
   ```
3. Place order with test card: `4242 4242 4242 4242`
4. Check webhook creates order and sends email

### Database Workflow

```bash
# Schema changes
npm run db:push            # Push schema (no migration, dev only)
npm run db:migrate         # Create migration (production)

# Data
npm run db:seed            # Seed with sample data
npm run db:studio          # GUI for data management
```

## Production Considerations

### Database Migration

**Switch from SQLite to PostgreSQL**:

1. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"  // was "sqlite"
     url      = env("DATABASE_URL")
   }

   model Product {
     tags String[]  // was String (JSON)
   }
   ```

2. Update `.env`:
   ```env
   DATABASE_URL="postgresql://user:pass@host:5432/db"
   ```

3. Run migration:
   ```bash
   npm run db:migrate
   ```

4. Update components parsing tags:
   ```typescript
   // Before (SQLite)
   const tags = JSON.parse(product.tags)

   // After (PostgreSQL)
   const tags = product.tags  // Already array
   ```

### Deployment Checklist

- [ ] Update `DATABASE_URL` to PostgreSQL
- [ ] Update `NEXTAUTH_URL` to production domain
- [ ] Set production Stripe keys
- [ ] Set production Resend API key
- [ ] Configure Stripe webhook endpoint in dashboard
- [ ] Run database migrations
- [ ] Seed initial admin user
- [ ] Test complete order flow
- [ ] Verify emails send correctly
- [ ] Test both locales (en, he)

## Known Limitations (By Design)

Per project requirements, the following are intentionally NOT implemented:

- **Customer Account Dashboard**: No order history, profile pages
- **Product Management UI**: Use Prisma Studio or SQL
- **Coupon Management UI**: Use Prisma Studio or SQL
- **Product Search/Filter**: Browse-only catalog
- **Capacity Management**: No blocked dates, lead time enforcement
- **Inventory Tracking**: Assume unlimited availability
- **Product Create/Edit Forms**: Manual database management

## Common Gotchas

1. **Port Mismatch**: If dev server uses port 3002, update `NEXTAUTH_URL` in `.env`

2. **Tags Field**: Stored as JSON string due to SQLite. Parse with `JSON.parse()` in components.

3. **Order Creation Timing**: Orders created by webhook, not checkout submission.

4. **Admin Access**: No UI link to admin panel. Navigate manually to `/[locale]/admin/dashboard`.

5. **Webhook Testing**: Requires Stripe CLI or deployed webhook endpoint. Won't work without it.

6. **Locale URLs**: All routes need locale prefix. Root `/` redirects to default locale.

7. **Idempotency**: Never remove `stripeSessionId` uniqueness or duplicate orders will occur.

## Utilities & Helpers

### Key Utility Functions

**lib/utils.ts**:
- `generateOrderNumber()`: Creates unique 8-digit order number
- `generateTrackingToken()`: Creates 32-char URL-safe token
- `formatPrice(amount, locale)`: Formats price with currency symbol

**lib/cart-context.tsx**:
- Cart state management
- localStorage persistence
- Total calculation with selected options

**lib/email.ts**:
- Resend client configuration
- Bilingual email templates
- Order confirmation and status update emails

**lib/auth.ts**:
- NextAuth configuration
- Role-based callbacks
- Session customization

## Performance Considerations

### Optimizations

- **Server Components**: Default for most pages (faster initial load)
- **Image Optimization**: Next.js Image component with remote patterns
- **Static Generation**: Catalog pages can be statically generated
- **Lazy Loading**: Cart context only loads on client

### Scalability Notes

- SQLite → PostgreSQL required for production scale
- Consider Stripe webhook queue for high volume
- Email sending is async (doesn't block webhook response)
- Order tracking doesn't require authentication (scales well)

## Monitoring & Debugging

### Logs to Monitor

- Stripe webhook events (check for failures)
- Email sending (Resend dashboard)
- Order creation errors (webhook logs)
- Authentication failures

### Debug Tools

- **Prisma Studio**: Database inspection
- **Stripe CLI**: Webhook testing
- **Next.js Dev**: Hot reload, error overlay
- **Browser DevTools**: Client state, network

---

**Last Updated**: 2026-02-13
**Next.js Version**: 15
**Node Version**: 18+
