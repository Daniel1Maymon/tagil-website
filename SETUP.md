# Tagil Website - Setup & Testing Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

You need a PostgreSQL database. Options:

**Local PostgreSQL:**
```bash
# Install PostgreSQL if not already installed
# macOS:
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb tagil
```

**Or use a cloud provider:**
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
- [Neon](https://neon.tech)
- [Supabase](https://supabase.com)

### 3. Configure Environment Variables

Create a `.env` file (or `.env.local`) based on `.env.example`:

```bash
cp .env.example .env
```

**Required variables:**

```env
# Database - Replace with your PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/tagil"

# NextAuth - Generate a random secret
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

# Stripe - Get from https://dashboard.stripe.com/test/apikeys
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..." # Get this from step 5

# Resend - Get from https://resend.com/api-keys
RESEND_API_KEY="re_..."
EMAIL_FROM="orders@yourdomain.com"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

### 4. Initialize Database

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (for development)
npx prisma db push

# Or create a migration (for production)
# npx prisma migrate dev --name init

# Seed with sample data (includes admin user, products, coupons)
npm run db:seed
```

### 5. Set Up Stripe Webhooks (Local Development)

Install Stripe CLI:
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Or download from https://stripe.com/docs/stripe-cli
```

Login and start webhook forwarding:
```bash
stripe login
npm run stripe:listen
```

Copy the webhook signing secret from the output and add it to your `.env`:
```env
STRIPE_WEBHOOK_SECRET="whsec_..."
```

### 6. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Test Accounts

After running `npm run db:seed`:

**Admin Account:**
- Email: `admin@tagil.com`
- Password: `admin123`
- Access: [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard)

**Customer Account:**
- Email: `customer@example.com`
- Password: `customer123`

## Testing Checklist

### Customer Flow

1. **Browse Products**
   - [ ] Visit homepage (Hebrew by default)
   - [ ] Switch to English using language toggle
   - [ ] Verify RTL layout works correctly in Hebrew
   - [ ] View 3 sample products (Chocolate Cake, Vanilla Dream, Cheesecake)

2. **Product Details**
   - [ ] Click on a product
   - [ ] Select different options (size, flavor, addons)
   - [ ] Verify price updates correctly
   - [ ] Add quantity
   - [ ] Add special notes
   - [ ] Add to cart

3. **Shopping Cart**
   - [ ] View cart at `/cart`
   - [ ] Verify items persisted (refresh page)
   - [ ] Update quantity
   - [ ] Remove item
   - [ ] Add multiple items with different options

4. **Checkout**
   - [ ] Click "Proceed to Checkout"
   - [ ] Fill in customer information
   - [ ] Select fulfillment type (Pickup or Delivery)
   - [ ] If delivery, enter address
   - [ ] Select date and time
   - [ ] Apply coupon code: `WELCOME10` (10% off orders over ₪100)
   - [ ] Verify discount applied
   - [ ] Click "Place Order"

5. **Payment (Stripe Test Mode)**
   - [ ] Redirected to Stripe Checkout
   - [ ] Use test card: `4242 4242 4242 4242`
   - [ ] Expiry: Any future date
   - [ ] CVC: Any 3 digits
   - [ ] Complete payment

6. **Order Confirmation**
   - [ ] Redirected to success page
   - [ ] Check email for order confirmation (if Resend configured)
   - [ ] Cart should be empty
   - [ ] Note the order number

7. **Order Tracking**
   - [ ] Click tracking link from email
   - [ ] Or visit `/track/[token]` (token from email)
   - [ ] View order details and status

### Admin Flow

1. **Login**
   - [ ] Visit `/admin/dashboard`
   - [ ] Login with admin credentials
   - [ ] Should redirect to admin dashboard

2. **Orders Management**
   - [ ] View list of all orders
   - [ ] See the order you just created
   - [ ] Click eye icon to view order details
   - [ ] Update order status to "CONFIRMED"
   - [ ] Customer should receive email notification (if configured)
   - [ ] Change status through workflow: PENDING → CONFIRMED → IN_PROGRESS → READY → COMPLETED

3. **Products Management**
   - [ ] Navigate to Products page
   - [ ] View 3 sample products
   - [ ] Click Edit on a product
   - [ ] Toggle active/inactive status
   - [ ] Verify inactive products don't show on storefront

4. **Coupons Management**
   - [ ] Navigate to Coupons page
   - [ ] View 2 sample coupons (WELCOME10, SUMMER25)
   - [ ] Note expiration dates and minimum order amounts

### Stripe Webhook Testing

1. **With Stripe CLI Running:**
   - [ ] Complete a test order
   - [ ] Check terminal running `stripe:listen`
   - [ ] Should see `checkout.session.completed` event
   - [ ] Verify order created in database
   - [ ] Verify email sent

2. **Without Stripe CLI:**
   - Orders will be created manually or webhook won't fire
   - In production, configure webhook in Stripe Dashboard

### Internationalization (i18n)

1. **Hebrew (RTL)**
   - [ ] Visit `/he` or click language toggle
   - [ ] Verify layout is right-to-left
   - [ ] Navigation should be on right side
   - [ ] Text alignment correct
   - [ ] Forms work correctly
   - [ ] Product names in Hebrew
   - [ ] All UI text in Hebrew

2. **English (LTR)**
   - [ ] Visit `/en` or click language toggle
   - [ ] Verify layout is left-to-right
   - [ ] All UI text in English
   - [ ] Product names in English

### Responsive Design

- [ ] Test on mobile (iPhone/Android size)
- [ ] Test on tablet
- [ ] Test on desktop
- [ ] Navigation should be responsive
- [ ] Forms should be usable on mobile
- [ ] Product grid adapts to screen size

### Edge Cases

1. **Empty States**
   - [ ] Empty cart
   - [ ] No products (admin panel)
   - [ ] No orders (admin panel)

2. **Validation**
   - [ ] Try checkout without required fields
   - [ ] Try invalid coupon code
   - [ ] Try coupon below minimum order amount

3. **Guest Checkout**
   - [ ] Logout if logged in
   - [ ] Complete full order flow without login
   - [ ] Should work identically to logged-in flow

## Common Issues & Solutions

### Database Connection Error

```
Error: Can't reach database server
```

**Solution:** Verify PostgreSQL is running and DATABASE_URL is correct.

```bash
# Check if PostgreSQL is running (macOS)
brew services list

# Test connection
psql $DATABASE_URL
```

### Stripe Webhook Not Working

**Issue:** Orders not created after payment

**Solution:**
1. Ensure `stripe:listen` is running
2. Check webhook secret in `.env` matches CLI output
3. Verify webhook endpoint is `/api/stripe/webhook`

### Email Not Sending

**Issue:** No confirmation emails

**Solution:**
1. Verify `RESEND_API_KEY` is set
2. Check Resend dashboard for errors
3. Verify `EMAIL_FROM` is a verified domain in Resend

### Build Errors

**Issue:** TypeScript or build errors

**Solution:**
```bash
# Clear Next.js cache
rm -rf .next

# Regenerate Prisma Client
npx prisma generate

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Cannot Access Admin Panel

**Issue:** Redirected to login

**Solution:**
1. Ensure logged in with admin account
2. Verify user has `role: 'ADMIN'` in database:
   ```bash
   npx prisma studio
   # Check Users table
   ```

## Production Deployment

See [README.md](./README.md) for Vercel deployment instructions.

**Key points:**
1. Set all environment variables in Vercel dashboard
2. Use production Stripe keys
3. Configure Stripe webhook in dashboard (not CLI)
4. Use production database (Vercel Postgres, Neon, etc.)
5. Update `NEXTAUTH_URL` to production domain
6. Run migrations: `npx prisma migrate deploy`
7. Run seed: `npm run db:seed` (one time)

## Prisma Studio

To view/edit database directly:

```bash
npm run db:studio
```

Opens at [http://localhost:5555](http://localhost:5555)

## Need Help?

- Check error logs in terminal
- Use Prisma Studio to inspect database
- Check Stripe Dashboard for payment issues
- Check Resend Dashboard for email issues
- Review `.env` variables

## What's Included

✅ Full i18n support (Hebrew RTL + English)
✅ Product catalog with options
✅ Shopping cart with persistence
✅ Stripe checkout integration
✅ Order tracking
✅ Admin dashboard
✅ Order management
✅ Email notifications
✅ Responsive design
✅ Sample products and coupons

## What's Not Included (Future Enhancements)

- Product image upload (uses URLs for now)
- Advanced coupon features (usage limits, user-specific)
- Customer order history page
- Product search and advanced filtering
- Analytics dashboard
- Inventory management
- Multi-currency support
- SMS notifications
