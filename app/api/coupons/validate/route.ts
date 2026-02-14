import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, orderTotal } = body;

    if (!code) {
      return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: 'Invalid coupon code' }, { status: 400 });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return NextResponse.json({ error: 'Coupon has expired' }, { status: 400 });
    }

    if (coupon.minOrder && orderTotal < coupon.minOrder) {
      return NextResponse.json(
        { error: `Minimum order amount is ${coupon.minOrder}` },
        { status: 400 }
      );
    }

    let discount = 0;
    if (coupon.type === 'PERCENTAGE') {
      discount = (orderTotal * coupon.value) / 100;
    } else if (coupon.type === 'FIXED') {
      discount = coupon.value;
    }

    discount = Math.min(discount, orderTotal);

    return NextResponse.json({
      coupon,
      discount,
    });
  } catch (error) {
    console.error('Coupon validation error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
