import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { Plus, Edit } from 'lucide-react';

export default async function AdminProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();

  const products = await prisma.product.findMany({
    include: {
      options: true,
      _count: {
        select: { orderItems: true },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">{t('admin.products')}</h1>
          <p className="text-neutral-600 mt-2">{t('admin.manageProducts')}</p>
        </div>
        <Link
          href={`/${locale}/admin/products/new`}
          className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
        >
          <Plus size={20} />
          {t('admin.newProduct')}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const tags = JSON.parse(product.tags || '[]') as string[];
          return (
          <div
            key={product.id}
            className="bg-white rounded-lg border border-neutral-200 overflow-hidden"
          >
            <div className="relative h-48">
              <Image
                src={product.image || '/placeholder.jpg'}
                alt={product.name_en}
                fill
                className="object-cover"
              />
              {!product.isActive && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  <span className="bg-red-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    {t('admin.inactive')}
                  </span>
                </div>
              )}
            </div>

            <div className="p-4">
              <h3 className="font-semibold text-lg mb-2">{product.name_en}</h3>
              <p className="text-sm text-neutral-600 mb-2">{product.name_he}</p>

              <div className="flex items-center justify-between mb-3">
                <span className="text-primary-600 font-bold">
                  {formatPrice(product.basePrice, locale)}
                </span>
                <span className="text-sm text-neutral-500">
                  {product._count.orderItems} {t('admin.ordersCount')}
                </span>
              </div>

              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-1 bg-neutral-100 text-neutral-700 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <Link
                href={`/${locale}/admin/products/${product.id}/edit`}
                className="w-full flex items-center justify-center gap-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-4 py-2 rounded-lg transition"
              >
                <Edit size={16} />
                {t('common.edit')}
              </Link>
            </div>
          </div>
        );
        })}
      </div>

      {products.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-neutral-200">
          <p className="text-neutral-500 mb-4">{t('admin.noProductsYet')}</p>
          <Link
            href={`/${locale}/admin/products/new`}
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700"
          >
            <Plus size={20} />
            {t('admin.createFirstProduct')}
          </Link>
        </div>
      )}
    </div>
  );
}
