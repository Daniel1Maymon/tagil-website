import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendOrderStatusUpdate } from '@/lib/email';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });

    if (['CONFIRMED', 'IN_PROGRESS', 'READY', 'COMPLETED'].includes(status)) {
      const trackingUrl = `${process.env.NEXTAUTH_URL}/track/${order.trackingToken}`;
      await sendOrderStatusUpdate(
        order.customerEmail,
        order.orderNumber,
        status,
        trackingUrl
      );
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error('Order update error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
