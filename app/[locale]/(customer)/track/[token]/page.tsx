import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { formatPrice } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { format } from 'date-fns';

export default async function OrderTrackingPage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  const t = await getTranslations();

  const order = await prisma.order.findUnique({
    where: { trackingToken: token },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      coupon: true,
    },
  });

  if (!order) {
    notFound();
  }

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-blue-100 text-blue-800',
    IN_PROGRESS: 'bg-purple-100 text-purple-800',
    READY: 'bg-green-100 text-green-800',
    COMPLETED: 'bg-neutral-100 text-neutral-800',
    CANCELLED: 'bg-red-100 text-red-800',
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {t('order.orderNumber')}: {order.orderNumber}
          </h1>
          <div className="flex items-center gap-4">
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                statusColors[order.status]
              }`}
            >
              {t(`order.status.${order.status}`)}
            </span>
            <span className="text-neutral-600">
              {format(new Date(order.createdAt), 'PPP')}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-lg border border-neutral-200">
              <h2 className="text-xl font-semibold mb-4">Order Items</h2>
              <div className="space-y-4">
                {order.items.map((item) => {
                  const productName =
                    locale === 'he' ? item.product.name_he : item.product.name_en;
                  const selectedOptions = item.selectedOptions as any[];

                  return (
                    <div
                      key={item.id}
                      className="flex justify-between items-start pb-4 border-b last:border-0"
                    >
                      <div>
                        <h3 className="font-semibold">{productName}</h3>
                        {selectedOptions && selectedOptions.length > 0 && (
                          <div className="text-sm text-neutral-600 mt-1">
                            {selectedOptions.map((opt: any, idx: number) => (
                              <div key={idx}>
                                {opt.optionName}: {opt.value}
                              </div>
                            ))}
                          </div>
                        )}
                        {item.notes && (
                          <p className="text-sm text-neutral-600 mt-1">
                            Note: {item.notes}
                          </p>
                        )}
                        <p className="text-sm text-neutral-600 mt-1">
                          Quantity: {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold">
                        {formatPrice(item.total, locale)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border border-neutral-200">
              <h2 className="text-xl font-semibold mb-4">
                {t('checkout.fulfillment')}
              </h2>
              <div className="space-y-2 text-neutral-700">
                <p>
                  <span className="font-medium">Type:</span>{' '}
                  {t(`checkout.${order.fulfillmentType.toLowerCase()}`)}
                </p>
                {order.deliveryAddress && (
                  <p>
                    <span className="font-medium">Address:</span>{' '}
                    {order.deliveryAddress}
                  </p>
                )}
                <p>
                  <span className="font-medium">Date:</span>{' '}
                  {format(new Date(order.fulfillmentDate), 'PPP')}
                </p>
                <p>
                  <span className="font-medium">Time:</span> {order.fulfillmentTime}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-lg border border-neutral-200 space-y-4">
              <h2 className="text-xl font-semibold">Order Summary</h2>

              <div className="space-y-2">
                <div className="flex justify-between text-neutral-600">
                  <span>{t('cart.subtotal')}</span>
                  <span>{formatPrice(order.subtotal, locale)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>{t('checkout.discount')}</span>
                    <span>-{formatPrice(order.discount, locale)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg pt-2 border-t">
                  <span>{t('cart.total')}</span>
                  <span className="text-primary-600">
                    {formatPrice(order.total, locale)}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h3 className="font-semibold mb-2">Customer Info</h3>
                <div className="text-sm text-neutral-600 space-y-1">
                  <p>{order.customerName}</p>
                  <p>{order.customerEmail}</p>
                  {order.customerPhone && <p>{order.customerPhone}</p>}
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-600">Payment</span>
                  <span
                    className={`font-semibold ${
                      order.paymentStatus === 'PAID'
                        ? 'text-green-600'
                        : 'text-yellow-600'
                    }`}
                  >
                    {t(`order.paymentStatus.${order.paymentStatus}`)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
