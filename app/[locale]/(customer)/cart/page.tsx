'use client';

import { useCart } from '@/lib/cart-context';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function CartPage() {
  const t = useTranslations();
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const { items, removeItem, updateQuantity, getCartTotal } = useCart();

  const getSelectedOptionsKey = (item: any) => {
    return item.selectedOptions
      .map((opt: any) => `${opt.optionId}:${opt.value}`)
      .sort()
      .join('|');
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-3xl font-bold mb-4">{t('cart.title')}</h1>
          <p className="text-neutral-600 mb-8">{t('cart.empty')}</p>
          <Link
            href={`/${locale}`}
            className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition"
          >
            {t('cart.continueShopping')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">{t('cart.title')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const optionsKey = getSelectedOptionsKey(item);

            return (
              <div
                key={`${item.productId}-${optionsKey}`}
                className="bg-white p-6 rounded-lg border border-neutral-200 flex gap-6"
              >
                <div className="relative w-24 h-24 flex-shrink-0">
                  <Image
                    src={item.productImage || '/placeholder.jpg'}
                    alt={item.productName}
                    fill
                    className="object-cover rounded"
                  />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">{item.productName}</h3>

                  {item.selectedOptions.length > 0 && (
                    <div className="text-sm text-neutral-600 mb-2">
                      {item.selectedOptions.map((opt, idx) => (
                        <div key={idx}>
                          {opt.optionName}: {opt.value}
                          {opt.priceModifier > 0 && ` (+${formatPrice(opt.priceModifier, locale)})`}
                        </div>
                      ))}
                    </div>
                  )}

                  {item.notes && (
                    <div className="text-sm text-neutral-600 mb-2">
                      {t('products.notes')}: {item.notes}
                    </div>
                  )}

                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, optionsKey, item.quantity - 1)
                        }
                        className="w-8 h-8 border border-neutral-300 rounded hover:bg-neutral-100"
                      >
                        -
                      </button>
                      <span className="w-12 text-center">{item.quantity}</span>
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, optionsKey, item.quantity + 1)
                        }
                        className="w-8 h-8 border border-neutral-300 rounded hover:bg-neutral-100"
                      >
                        +
                      </button>
                    </div>

                    <span className="font-semibold text-lg">
                      {formatPrice(item.total, locale)}
                    </span>

                    <button
                      onClick={() => removeItem(item.productId, optionsKey)}
                      className="ms-auto text-red-600 hover:text-red-700 transition"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-lg border border-neutral-200 sticky top-24">
            <h2 className="text-xl font-semibold mb-4">{t('cart.title')}</h2>

            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-neutral-600">
                <span>{t('cart.subtotal')}</span>
                <span>{formatPrice(getCartTotal(), locale)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>{t('cart.total')}</span>
                <span className="text-primary-600">{formatPrice(getCartTotal(), locale)}</span>
              </div>
            </div>

            <button
              onClick={() => router.push(`/${locale}/checkout`)}
              className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition font-semibold"
            >
              {t('cart.checkout')}
            </button>

            <Link
              href={`/${locale}`}
              className="block text-center text-primary-600 mt-4 hover:text-primary-700"
            >
              {t('cart.continueShopping')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
