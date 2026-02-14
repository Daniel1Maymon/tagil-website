import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';

export default async function AdminCouponsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();

  const coupons = await prisma.coupon.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t('admin.coupons')}</h1>
        <p className="text-neutral-600 mt-2">Manage your discount coupons</p>
      </div>

      <div className="bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-6 py-3 text-start text-xs font-medium text-neutral-500 uppercase">
                {t('admin.couponCode')}
              </th>
              <th className="px-6 py-3 text-start text-xs font-medium text-neutral-500 uppercase">
                {t('admin.discountType')}
              </th>
              <th className="px-6 py-3 text-start text-xs font-medium text-neutral-500 uppercase">
                Value
              </th>
              <th className="px-6 py-3 text-start text-xs font-medium text-neutral-500 uppercase">
                {t('admin.minOrder')}
              </th>
              <th className="px-6 py-3 text-start text-xs font-medium text-neutral-500 uppercase">
                {t('admin.status')}
              </th>
              <th className="px-6 py-3 text-start text-xs font-medium text-neutral-500 uppercase">
                Expires
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-neutral-200">
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td className="px-6 py-4 whitespace-nowrap font-mono font-semibold">
                  {coupon.code}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {coupon.type === 'PERCENTAGE' ? t('admin.percentage') : t('admin.fixed')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {coupon.type === 'PERCENTAGE' ? `${coupon.value}%` : `₪${coupon.value}`}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {coupon.minOrder ? `₪${coupon.minOrder}` : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      coupon.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {coupon.isActive ? t('admin.active') : t('admin.inactive')}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-600">
                  {coupon.expiresAt
                    ? new Date(coupon.expiresAt).toLocaleDateString(
                        locale === 'he' ? 'he-IL' : 'en-US'
                      )
                    : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {coupons.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-500">No coupons yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
