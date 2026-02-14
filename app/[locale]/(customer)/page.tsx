import { prisma } from '@/lib/prisma';
import ProductCard from '@/components/customer/ProductCard';
import { useTranslations } from 'next-intl';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">
          {locale === 'he' ? 'העוגות שלי' : 'Our Cakes'}
        </h1>
        <p className="text-neutral-600">
          {locale === 'he'
            ? 'עוגות ביתיות טריות שנאפות עם אהבה'
            : 'Fresh homemade cakes baked with love'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} locale={locale} />
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-neutral-500">
            {locale === 'he' ? 'אין מוצרים זמינים כרגע' : 'No products available at the moment'}
          </p>
        </div>
      )}
    </div>
  );
}
