import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import OrdersTable from '@/components/admin/OrdersTable';

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();

  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t('admin.orders')}</h1>
        <p className="text-neutral-600 mt-2">{t('admin.manageOrders')}</p>
      </div>

      <OrdersTable orders={orders} locale={locale} />
    </div>
  );
}
