'use client';

import { useState } from 'react';
import { Order, OrderItem, Product } from '@prisma/client';
import { formatPrice } from '@/lib/utils';
import { format } from 'date-fns';
import { useTranslations } from 'next-intl';
import { Eye } from 'lucide-react';
import OrderDetailModal from './OrderDetailModal';

type OrderWithItems = Order & {
  items: (OrderItem & {
    product: Product;
  })[];
};

interface OrdersTableProps {
  orders: OrderWithItems[];
  locale: string;
}

export default function OrdersTable({ orders, locale }: OrdersTableProps) {
  const t = useTranslations();
  const [selectedOrder, setSelectedOrder] = useState<OrderWithItems | null>(null);

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-blue-100 text-blue-800',
    IN_PROGRESS: 'bg-purple-100 text-purple-800',
    READY: 'bg-green-100 text-green-800',
    COMPLETED: 'bg-neutral-100 text-neutral-800',
    CANCELLED: 'bg-red-100 text-red-800',
  };

  return (
    <>
      <div className="bg-white rounded-lg border border-neutral-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-3 text-start text-sm font-semibold text-neutral-900">
                  {t('admin.orderNumberShort')}
                </th>
                <th className="px-6 py-3 text-start text-sm font-semibold text-neutral-900">
                  {t('admin.customer')}
                </th>
                <th className="px-6 py-3 text-start text-sm font-semibold text-neutral-900">
                  {t('admin.date')}
                </th>
                <th className="px-6 py-3 text-start text-sm font-semibold text-neutral-900">
                  {t('checkout.fulfillment')}
                </th>
                <th className="px-6 py-3 text-start text-sm font-semibold text-neutral-900">
                  {t('admin.total')}
                </th>
                <th className="px-6 py-3 text-start text-sm font-semibold text-neutral-900">
                  {t('admin.payment')}
                </th>
                <th className="px-6 py-3 text-start text-sm font-semibold text-neutral-900">
                  {t('admin.status')}
                </th>
                <th className="px-6 py-3 text-start text-sm font-semibold text-neutral-900">
                  {t('admin.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 text-sm font-medium text-neutral-900">
                    {order.orderNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-700">
                    <div>{order.customerName}</div>
                    <div className="text-xs text-neutral-500">{order.customerEmail}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-700">
                    {format(new Date(order.createdAt), 'MMM dd, yyyy')}
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-700">
                    <div>{t(`checkout.${order.fulfillmentType.toLowerCase()}`)}</div>
                    <div className="text-xs text-neutral-500">
                      {format(new Date(order.fulfillmentDate), 'MMM dd')} {order.fulfillmentTime}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-neutral-900">
                    {formatPrice(order.total, locale)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        order.paymentStatus === 'PAID'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {t(`order.paymentStatus.${order.paymentStatus}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[order.status]}`}>
                      {t(`order.status.${order.status}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-primary-600 hover:text-primary-700 transition"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          locale={locale}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </>
  );
}
