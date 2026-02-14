import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import { sendOrderConfirmation } from '@/lib/email';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    try {
      const {
        orderNumber,
        trackingToken,
        customerName,
        customerEmail,
        customerPhone,
        fulfillmentType,
        deliveryAddress,
        fulfillmentDate,
        fulfillmentTime,
        couponId,
        items,
        locale: localeRaw,
      } = session.metadata!;

      const locale = (localeRaw === 'he' ? 'he' : 'en') as 'en' | 'he';
      const parsedItems = JSON.parse(items);
      const subtotal = parsedItems.reduce((sum: number, item: any) => sum + item.total, 0);
      let discount = 0;

      if (couponId) {
        const coupon = await prisma.coupon.findUnique({
          where: { id: couponId },
        });

        if (coupon && coupon.isActive) {
          if (coupon.type === 'PERCENTAGE') {
            discount = (subtotal * coupon.value) / 100;
          } else if (coupon.type === 'FIXED') {
            discount = coupon.value;
          }
        }
      }

      const total = Math.max(subtotal - discount, 0);

      // Check if order already exists (idempotency)
      const existingOrder = await prisma.order.findUnique({
        where: { stripeSessionId: session.id },
      });

      if (existingOrder) {
        console.log('Order already exists for session:', session.id);
        return NextResponse.json({ received: true });
      }

      // Validate fulfillment date
      const fulfillmentDateObj = new Date(fulfillmentDate);
      if (isNaN(fulfillmentDateObj.getTime())) {
        throw new Error('Invalid fulfillment date');
      }

      const order = await prisma.order.create({
        data: {
          orderNumber,
          trackingToken,
          customerName,
          customerEmail,
          customerPhone: customerPhone || null,
          fulfillmentType: fulfillmentType as 'PICKUP' | 'DELIVERY',
          deliveryAddress: deliveryAddress || null,
          fulfillmentDate: fulfillmentDateObj,
          fulfillmentTime,
          subtotal,
          discount,
          total,
          couponId: couponId || null,
          status: 'PENDING',
          paymentStatus: 'PAID',
          stripeSessionId: session.id,
          stripePaymentId: session.payment_intent as string,
          items: {
            create: parsedItems.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              selectedOptions: item.selectedOptions,
              notes: item.notes || null,
              total: item.total,
            })),
          },
        },
      });

      const trackingUrl = `${process.env.NEXTAUTH_URL}/${locale}/track/${trackingToken}`;

      await sendOrderConfirmation(
        customerEmail,
        orderNumber,
        trackingUrl,
        locale
      );

      console.log('Order created:', order.id);
    } catch (error) {
      console.error('Error creating order:', error);
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
