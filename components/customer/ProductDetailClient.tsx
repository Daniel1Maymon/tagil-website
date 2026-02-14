'use client';

import { useState } from 'react';
import { Product, ProductOption } from '@prisma/client';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';

type ProductWithOptions = Product & {
  options: ProductOption[];
};

interface SelectedOption {
  optionId: string;
  optionName: string;
  value: string;
  priceModifier: number;
}

export default function ProductDetailClient({
  product,
  locale,
}: {
  product: ProductWithOptions;
  locale: string;
}) {
  const t = useTranslations();
  const router = useRouter();
  const { addItem } = useCart();
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const name = locale === 'he' ? product.name_he : product.name_en;
  const description = locale === 'he' ? product.description_he : product.description_en;
  const tags = JSON.parse(product.tags || '[]') as string[];

  const calculateTotalPrice = () => {
    const optionsTotal = selectedOptions.reduce(
      (sum, opt) => sum + opt.priceModifier,
      0
    );
    return (product.basePrice + optionsTotal) * quantity;
  };

  const handleOptionChange = (option: ProductOption, valueObj: any) => {
    const optionName = locale === 'he' ? option.name_he : option.name_en;

    if (option.multiSelect) {
      const existing = selectedOptions.find(
        (opt) => opt.optionId === option.id && opt.value === valueObj.value_en
      );

      if (existing) {
        setSelectedOptions(
          selectedOptions.filter(
            (opt) => !(opt.optionId === option.id && opt.value === valueObj.value_en)
          )
        );
      } else {
        setSelectedOptions([
          ...selectedOptions,
          {
            optionId: option.id,
            optionName,
            value: locale === 'he' ? valueObj.value_he : valueObj.value_en,
            priceModifier: valueObj.priceModifier || 0,
          },
        ]);
      }
    } else {
      const filtered = selectedOptions.filter((opt) => opt.optionId !== option.id);
      setSelectedOptions([
        ...filtered,
        {
          optionId: option.id,
          optionName,
          value: locale === 'he' ? valueObj.value_he : valueObj.value_en,
          priceModifier: valueObj.priceModifier || 0,
        },
      ]);
    }
  };

  const isOptionSelected = (option: ProductOption, valueObj: any) => {
    return selectedOptions.some(
      (opt) => opt.optionId === option.id && opt.value === (locale === 'he' ? valueObj.value_he : valueObj.value_en)
    );
  };

  const canAddToCart = () => {
    return product.options
      .filter((opt) => opt.required)
      .every((opt) => selectedOptions.some((sel) => sel.optionId === opt.id));
  };

  const handleAddToCart = () => {
    if (!canAddToCart()) return;

    addItem({
      productId: product.id,
      productName: name,
      productImage: product.image,
      quantity,
      unitPrice: product.basePrice,
      selectedOptions,
      notes,
      total: calculateTotalPrice(),
    });

    router.push(`/${locale}/cart`);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="relative h-96 lg:h-[600px] rounded-lg overflow-hidden">
          <Image
            src={product.image || '/placeholder.jpg'}
            alt={name}
            fill
            className="object-cover"
          />
        </div>

        <div>
          <h1 className="text-4xl font-bold mb-4">{name}</h1>
          {description && (
            <p className="text-neutral-600 text-lg mb-6">{description}</p>
          )}

          <div className="mb-6">
            <span className="text-3xl font-bold text-primary-600">
              {formatPrice(calculateTotalPrice(), locale)}
            </span>
            {selectedOptions.length > 0 && (
              <span className="text-neutral-500 text-sm ms-2">
                ({t('products.basePrice')}: {formatPrice(product.basePrice, locale)})
              </span>
            )}
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-6">
            {product.options.map((option) => {
              const optionName = locale === 'he' ? option.name_he : option.name_en;
              const values = option.values as any[];

              return (
                <div key={option.id}>
                  <label className="block text-sm font-semibold mb-3">
                    {optionName}
                    {option.required && <span className="text-red-500 ms-1">*</span>}
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    {values.map((valueObj, idx) => {
                      const displayValue =
                        locale === 'he' ? valueObj.value_he : valueObj.value_en;
                      const selected = isOptionSelected(option, valueObj);

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleOptionChange(option, valueObj)}
                          className={`p-3 border-2 rounded-lg transition ${
                            selected
                              ? 'border-primary-600 bg-primary-50'
                              : 'border-neutral-300 hover:border-neutral-400'
                          }`}
                        >
                          <div className="font-medium">{displayValue}</div>
                          {valueObj.priceModifier > 0 && (
                            <div className="text-sm text-neutral-600">
                              +{formatPrice(valueObj.priceModifier, locale)}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div>
              <label className="block text-sm font-semibold mb-3">
                {t('products.quantity')}
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-24 px-4 py-2 border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-3">
                {t('products.notes')}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('products.notesPlaceholder')}
                rows={3}
                className="w-full px-4 py-2 border border-neutral-300 rounded-lg"
              />
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!canAddToCart()}
              className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-lg"
            >
              {t('products.addToCart')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
