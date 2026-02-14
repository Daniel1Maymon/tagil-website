# 🚀 Quick Start - Get Running in 5 Minutes

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- Stripe account (free test mode)
- Resend account (free tier)

## 1. Clone & Install (1 min)

```bash
npm install
```

## 2. Environment Setup (2 min)

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
# Database - REQUIRED
DATABASE_URL="postgresql://user:password@localhost:5432/tagil"

# Auth - REQUIRED
NEXTAUTH_SECRET="$(openssl rand -base64 32)"
NEXTAUTH_URL="http://localhost:3000"

# Stripe - REQUIRED (get from dashboard.stripe.com)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..." # Get this in step 4

# Email - REQUIRED (get from resend.com)
RESEND_API_KEY="re_..."
EMAIL_FROM="orders@yourdomain.com"

# Google OAuth - OPTIONAL
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

## 3. Database Setup (1 min)

```bash
# Initialize database with schema
npx prisma db push

# Add sample data (3 cakes, 2 coupons, 2 users)
npm run db:seed
```

## 4. Stripe Webhook (30 seconds)

In a **separate terminal**:

```bash
# Install Stripe CLI (one time)
brew install stripe/stripe-cli/stripe  # macOS
# OR download from stripe.com/docs/stripe-cli

# Login
stripe login

# Start webhook forwarding
npm run stripe:listen
```

Copy the webhook secret from output and add to `.env`:
```env
STRIPE_WEBHOOK_SECRET="whsec_..."
```

## 5. Start App (30 seconds)

```bash
npm run dev
```

Visit: [http://localhost:3000](http://localhost:3000)

## 🎉 You're Running!

### Test Accounts

**Admin Panel**: [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard)
- Email: `admin@tagil.com`
- Password: `admin123`

**Customer Account**:
- Email: `customer@example.com`
- Password: `customer123`

### Test Cards (Stripe)

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- Expiry: Any future date
- CVC: Any 3 digits

### Test Coupons

- `WELCOME10` - 10% off orders over ₪100
- `SUMMER25` - ₪25 off orders over ₪150

## 📱 Try It Out

1. Browse products on homepage
2. Click a cake → select options → add to cart
3. Go to cart → proceed to checkout
4. Fill in details → apply coupon `WELCOME10`
5. Complete checkout with test card `4242 4242 4242 4242`
6. Check email for confirmation
7. Login to admin panel to see the order

## 🌍 Languages

- Default: Hebrew (RTL)
- Toggle to English in navbar
- Or visit `/en` or `/he` directly

## 🔧 Common Issues

**Database Error?**
```bash
# Make sure PostgreSQL is running
brew services start postgresql@15  # macOS

# Check connection
psql $DATABASE_URL
```

**Stripe Webhook Not Working?**
- Ensure `stripe:listen` is running in separate terminal
- Check webhook secret matches in `.env`

**No Emails?**
- Verify Resend API key
- Check Resend dashboard for errors

**Build Error?**
```bash
npx prisma generate
npm run dev
```

## 📚 Next Steps

- Read [SETUP.md](./SETUP.md) for detailed testing checklist
- Read [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) for what was built
- Read [README.md](./README.md) for deployment instructions

## 🛠️ Useful Commands

```bash
npm run dev          # Start development server
npm run db:studio    # Open Prisma Studio (database GUI)
npm run db:seed      # Re-seed database
npm run stripe:listen # Start Stripe webhook listener
```

## 🎨 Customize

- **Colors**: Edit `tailwind.config.ts`
- **Products**: Run `npm run db:seed` or add via admin panel
- **Translations**: Edit `messages/en.json` and `messages/he.json`
- **Email Templates**: Edit `lib/email.ts`

## 💾 Database Management

View/edit database directly:
```bash
npm run db:studio
# Opens at http://localhost:5555
```

## 🐛 Need Help?

1. Check terminal for errors
2. Check browser console
3. Review [SETUP.md](./SETUP.md)
4. Use Prisma Studio to inspect database
5. Check Stripe Dashboard for payment issues

---

**That's it! You should be up and running.** 🎉

The app is fully functional with:
- ✅ Product catalog (Hebrew + English)
- ✅ Shopping cart
- ✅ Stripe checkout
- ✅ Order tracking
- ✅ Admin panel
- ✅ Email notifications
- ✅ Sample data

**Time to first order: ~5 minutes**
