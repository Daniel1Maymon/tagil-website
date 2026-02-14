# Tagil – Minimal Cake Ordering Website

Build a minimalist, production-ready cake ordering website for a home bakery named **Tagil (תַּגִּיל)**.

The system must be simple, small, professional, and easy for a non-technical user to manage.  
Avoid over-engineering. No complex scheduling logic.

---

## General

- Primary language: Hebrew (RTL support required)
- Secondary language: English (language toggle)
- Ultra-minimalist UI (clean typography, whitespace, neutral colors)
- Mobile-first design

---

## Customer Features

### 1. Catalog
- List of cakes with image, name, short description, base price, tags.
- Clean product cards.
- Simple filtering (optional but lightweight).

### 2. Product Page
Each cake supports:
- Size selection (select input)
- Flavor selection (select input)
- Optional add-ons (multi-select)
- Free text notes field ("Notes to Tagil")

Important:
Options must be predefined per product.  
Customers cannot create fully custom cakes outside defined options.

---

### 3. Order Flow

- Add to cart
- Choose fulfillment method:
  - Pickup
  - Delivery (with address fields)
- Select date and time using a simple datetime picker  
  (No capacity logic. No lead-time logic. No blocked days system.)

- Apply coupon code:
  - Support percentage and fixed discount
  - Support expiration date
  - Optional minimum order amount

- Stripe Checkout payment
- After successful payment:
  - Create order
  - Send confirmation email
  - Show confirmation page with order number

---

### 4. Order Tracking

- Generate secure tracking link (magic link token)
- Tracking page shows:
  - Order summary
  - Selected options
  - Fulfillment details
  - Order status timeline

No registration required to track.

---

### 5. Authentication (Optional)

- Email + password
- Google OAuth
- Registration is NOT required for checkout.

---

## Admin Features (Simple & Minimal)

### Orders
- Table view:
  - Order number
  - Customer name
  - Date
  - Fulfillment type
  - Payment status
  - Order status
- View full order details
- Update order status

### Products
- Create / edit / delete cakes
- Define allowed options per product
- Set base price
- Upload images
- Active/inactive toggle

### Coupons
- Create / edit / delete coupons
- Fields:
  - Code
  - Discount type (% or fixed)
  - Value
  - Expiration date
  - Minimum order (optional)
  - Active toggle

---

## Stripe Requirements

- Use Stripe Checkout
- Store Stripe session/payment identifiers
- Use webhook to confirm payment before marking order as paid
- Ensure webhook is idempotent

---

## Data Model (Minimal Required)

- users
- products
- productOptions
- coupons
- orders
- orderItems

Keep schema simple. Avoid unnecessary complexity.

---

## Constraints

- No lead time system
- No capacity management
- No blocked dates
- No working hours configuration
- No advanced analytics dashboard

Keep everything small, clean, and intuitive.

---

Proceed with sensible defaults and avoid adding features not explicitly described above.