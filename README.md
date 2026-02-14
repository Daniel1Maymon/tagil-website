# Tagil Cake Ordering Website

A modern, bilingual (Hebrew/English) cake ordering website built with Next.js 15, featuring Stripe payments, i18n support, and an admin panel.

## Features

- **Bilingual Support**: Full Hebrew (RTL) and English support
- **Product Catalog**: Browse cakes with customizable options (size, flavor, addons)
- **Shopping Cart**: Persistent cart with localStorage
- **Stripe Checkout**: Secure payment processing
- **Order Tracking**: Magic link order tracking for customers
- **Admin Panel**: Manage products, orders, and coupons
- **Email Notifications**: Order confirmation and status updates
- **Responsive Design**: Mobile-first design with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Frontend**: React 19, TypeScript, Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js (Email/Password + Google OAuth)
- **Payments**: Stripe
- **Email**: Resend
- **i18n**: next-intl

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Stripe account
- Resend account (for emails)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up environment variables:

Copy `.env.example` to `.env` and fill in your credentials:

```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/tagil"

# NextAuth
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth (optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Email
RESEND_API_KEY="re_..."
EMAIL_FROM="orders@tagil.com"
```

3. Set up the database:

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed with sample data
npm run db:seed
```

4. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Stripe Webhook Setup (Local Development)

1. Install Stripe CLI: https://stripe.com/docs/stripe-cli

2. Login to Stripe CLI:

```bash
stripe login
```

3. Forward webhook events to your local server:

```bash
npm run stripe:listen
```

4. Copy the webhook signing secret to your `.env` file as `STRIPE_WEBHOOK_SECRET`

## Test Credentials

After seeding the database:

- **Admin**: admin@tagil.com / admin123
- **Customer**: customer@example.com / customer123

## Project Structure

```
├── app/
│   ├── [locale]/              # i18n routing
│   │   ├── (customer)/        # Customer pages
│   │   ├── (admin)/           # Admin panel
│   │   └── auth/              # Authentication pages
│   └── api/                   # API routes
├── components/
│   ├── customer/              # Customer components
│   └── admin/                 # Admin components
├── lib/                       # Utilities and configurations
├── messages/                  # i18n translations
├── prisma/                    # Database schema and seeds
└── public/                    # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push Prisma schema to database
- `npm run db:migrate` - Create and run migrations
- `npm run db:seed` - Seed database with sample data
- `npm run db:studio` - Open Prisma Studio
- `npm run stripe:listen` - Listen for Stripe webhooks (local)

## Deployment

### Vercel

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Database

Use Vercel Postgres or any PostgreSQL provider:

1. Create a PostgreSQL database
2. Run migrations: `npx prisma migrate deploy`
3. Seed the database: `npm run db:seed`

### Stripe Webhooks (Production)

1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://yourdomain.com/api/stripe/webhook`
3. Select event: `checkout.session.completed`
4. Copy webhook signing secret to `STRIPE_WEBHOOK_SECRET`

## Features by Role

### Customer

- Browse products in English or Hebrew
- View product details with customizable options
- Add items to cart with notes
- Checkout with Stripe
- Guest checkout (no account required)
- Track order status via magic link
- Receive email notifications

### Admin

- View all orders in dashboard
- Update order status
- Manage products (create, edit, activate/deactivate)
- Manage coupons (create, edit, set expiration)
- View order details and customer information

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
