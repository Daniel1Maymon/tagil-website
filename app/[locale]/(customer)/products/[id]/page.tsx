import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/customer/ProductDetailClient';

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      options: true,
    },
  });

  if (!product || !product.isActive) {
    notFound();
  }

  return <ProductDetailClient product={product} locale={locale} />;
}
