import { Product } from '@prisma/client';
import Image from 'next/image';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  locale: string;
}

export default function ProductCard({ product, locale }: ProductCardProps) {
  const name = locale === 'he' ? product.name_he : product.name_en;
  const description = locale === 'he' ? product.description_he : product.description_en;
  const tags = JSON.parse(product.tags || '[]') as string[];

  return (
    <Link href={`/${locale}/products/${product.id}`}>
      <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition border border-neutral-200 overflow-hidden">
        <div className="relative h-64 w-full">
          <Image
            src={product.image || '/placeholder.jpg'}
            alt={name}
            fill
            className="object-cover"
          />
        </div>
        <div className="p-4">
          <h3 className="text-xl font-semibold mb-2">{name}</h3>
          {description && (
            <p className="text-neutral-600 text-sm mb-3 line-clamp-2">{description}</p>
          )}
          <div className="flex items-center justify-between">
            <span className="text-primary-600 font-bold text-lg">
              {formatPrice(product.basePrice, locale)}
            </span>
            {tags.length > 0 && (
              <div className="flex gap-1">
                {tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-1 bg-primary-50 text-primary-700 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
