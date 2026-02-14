import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { generateOrderNumber, generateTrackingToken } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      items,
      customerName,
      customerEmail,
      customerPhone,
      fulfillmentType,
      deliveryAddress,
      fulfillmentDate,
      fulfillmentTime,
      couponId,
      locale,
    } = body;

    // Validation
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    if (!customerName || !customerEmail) {
      return NextResponse.json({ error: 'Customer information is required' }, { status: 400 });
    }

    if (!fulfillmentType || !['PICKUP', 'DELIVERY'].includes(fulfillmentType)) {
      return NextResponse.json({ error: 'Invalid fulfillment type' }, { status: 400 });
    }

    if (fulfillmentType === 'DELIVERY' && !deliveryAddress) {
      return NextResponse.json({ error: 'Delivery address is required' }, { status: 400 });
    }

    if (!fulfillmentDate) {
      return NextResponse.json({ error: 'Fulfillment date is required' }, { status: 400 });
    }

    // Validate date format and is not in the past
    const fulfillmentDateObj = new Date(fulfillmentDate);
    if (isNaN(fulfillmentDateObj.getTime())) {
      return NextResponse.json({ error: 'Invalid fulfillment date' }, { status: 400 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (fulfillmentDateObj < today) {
      return NextResponse.json({ error: 'Fulfillment date cannot be in the past' }, { status: 400 });
    }

    // Validate time slot
    const validTimeSlots = ['09:00-12:00', '12:00-15:00', '15:00-18:00', '18:00-21:00'];
    if (!fulfillmentTime || !validTimeSlots.includes(fulfillmentTime)) {
      return NextResponse.json({ error: 'Invalid fulfillment time' }, { status: 400 });
    }

    const subtotal = items.reduce((sum: number, item: any) => sum + item.total, 0);
    let discount = 0;

    if (couponId) {
      const { prisma } = await import('@/lib/prisma');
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

    const orderNumber = generateOrderNumber();
    const trackingToken = generateTrackingToken();

    const lineItems = items.map((item: any) => {
      let description = item.productName;
      if (item.selectedOptions && item.selectedOptions.length > 0) {
        description += ' - ' + item.selectedOptions.map((opt: any) => opt.value).join(', ');
      }
      if (item.notes) {
        description += ` (${item.notes})`;
      }

      return {
        price_data: {
          currency: 'ils',
          product_data: {
            name: item.productName,
            description,
            images: item.productImage ? [item.productImage] : [],
          },
          unit_amount: Math.round((item.total * 100) / item.quantity),
        },
        quantity: item.quantity,
      };
    });

    if (discount > 0) {
      lineItems.push({
        price_data: {
          currency: 'ils',
          product_data: {
            name: locale === 'he' ? 'הנחה' : 'Discount',
          },
          unit_amount: -Math.round(discount * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${process.env.NEXTAUTH_URL}/${locale}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/${locale}/checkout`,
      customer_email: customerEmail,
      metadata: {
        orderNumber,
        trackingToken,
        customerName,
        customerEmail,
        customerPhone: customerPhone || '',
        fulfillmentType,
        deliveryAddress: deliveryAddress || '',
        fulfillmentDate,
        fulfillmentTime,
        couponId: couponId || '',
        items: JSON.stringify(items),
        locale,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('Stripe checkout error:', error);
    const errorMessage = error?.message || 'Something went wrong';
    return NextResponse.json({
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error?.stack : undefined
    }, { status: 500 });
  }
}
