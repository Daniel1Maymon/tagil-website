'use client';

import { useState } from 'react';
import { Order, OrderItem, Product } from '@prisma/client';
import { formatPrice } from '@/lib/utils';
import { format } from 'date-fns';
import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';

type OrderWithItems = Order & {
  items: (OrderItem & {
    product: Product;
  })[];
};

interface OrderDetailModalProps {
  order: OrderWithItems;
  locale: string;
  onClose: () => void;
}

export default function OrderDetailModal({
  order,
  locale,
  onClose,
}: OrderDetailModalProps) {
  const t = useTranslations();
  const router = useRouter();
  const [status, setStatus] = useState(order.status);
  const [updating, setUpdating] = useState(false);

  const handleUpdateStatus = async () => {
    if (status === order.status) {
      onClose();
      return;
    }

    setUpdating(true);
    try {
      const response = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        router.refresh();
        onClose();
      }
    } catch (error) {
      console.error('Failed to update order:', error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-neutral-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{t('admin.orderPrefix')} {order.orderNumber}</h2>
            <p className="text-sm text-neutral-600 mt-1">
              {format(new Date(order.createdAt), 'PPP')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-neutral-700 transition"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">{t('admin.customerInformation')}</h3>
              <div className="text-sm text-neutral-700 space-y-1">
                <p>{order.customerName}</p>
                <p>{order.customerEmail}</p>
                {order.customerPhone && <p>{order.customerPhone}</p>}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">{t('checkout.fulfillment')}</h3>
              <div className="text-sm text-neutral-700 space-y-1">
                <p>
                  <span className="font-medium">{t('admin.type')}:</span>{' '}
                  {t(`checkout.${order.fulfillmentType.toLowerCase()}`)}
                </p>
                {order.deliveryAddress && (
                  <p>
                    <span className="font-medium">{t('admin.address')}:</span> {order.deliveryAddress}
                  </p>
                )}
                <p>
                  <span className="font-medium">{t('admin.date')}:</span>{' '}
                  {format(new Date(order.fulfillmentDate), 'PPP')}
                </p>
                <p>
                  <span className="font-medium">{t('admin.time')}:</span> {order.fulfillmentTime}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">{t('admin.orderItems')}</h3>
            <div className="space-y-3">
              {order.items.map((item) => {
                const productName =
                  locale === 'he' ? item.product.name_he : item.product.name_en;
                const selectedOptions = item.selectedOptions as any[];

                return (
                  <div
                    key={item.id}
                    className="flex justify-between items-start p-4 bg-neutral-50 rounded-lg"
                  >
                    <div>
                      <h4 className="font-semibold">{productName}</h4>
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
                        <p className="text-sm text-neutral-600 mt-1">{t('admin.note')}: {item.notes}</p>
                      )}
                      <p className="text-sm text-neutral-600 mt-1">{t('admin.qty')}: {item.quantity}</p>
                    </div>
                    <span className="font-semibold">{formatPrice(item.total, locale)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <div className="flex gap-2 items-center">
                  <span className="font-medium">{t('admin.payment')}:</span>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      order.paymentStatus === 'PAID'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {t(`order.paymentStatus.${order.paymentStatus}`)}
                  </span>
                </div>

                <div>
                  <label className="block font-medium mb-2">{t('admin.updateStatus')}</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="px-4 py-2 border border-neutral-300 rounded-lg"
                  >
                    <option value="PENDING">{t('order.status.PENDING')}</option>
                    <option value="CONFIRMED">{t('order.status.CONFIRMED')}</option>
                    <option value="IN_PROGRESS">{t('order.status.IN_PROGRESS')}</option>
                    <option value="READY">{t('order.status.READY')}</option>
                    <option value="COMPLETED">{t('order.status.COMPLETED')}</option>
                    <option value="CANCELLED">{t('order.status.CANCELLED')}</option>
                  </select>
                </div>
              </div>

              <div className="text-end space-y-2">
                <div className="flex justify-between gap-8 text-neutral-600">
                  <span>{t('cart.subtotal')}</span>
                  <span>{formatPrice(order.subtotal, locale)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between gap-8 text-green-600">
                    <span>{t('checkout.discount')}</span>
                    <span>-{formatPrice(order.discount, locale)}</span>
                  </div>
                )}
                <div className="flex justify-between gap-8 font-bold text-lg pt-2 border-t">
                  <span>{t('cart.total')}</span>
                  <span className="text-primary-600">{formatPrice(order.total, locale)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={handleUpdateStatus}
              disabled={updating || status === order.status}
              className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {updating ? t('common.loading') : t('common.save')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
