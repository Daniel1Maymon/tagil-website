'use client';

import { useTranslations } from 'next-intl';
import { useParams, usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShoppingCart, User, Globe } from 'lucide-react';
import { useCart } from '@/lib/cart-context';

export default function Navigation() {
  const t = useTranslations();
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const locale = params.locale as string;
  const { getCartCount } = useCart();
  const cartCount = getCartCount();

  const toggleLocale = () => {
    const newLocale = locale === 'en' ? 'he' : 'en';
    const newPathname = pathname.replace(`/${locale}`, `/${newLocale}`);
    window.location.href = newPathname;
  };

  return (
    <nav className="bg-white border-b border-neutral-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href={`/${locale}`} className="text-2xl font-bold text-primary-600">
            {t('common.siteName')}
          </Link>

          <div className="flex items-center gap-6">
            <Link
              href={`/${locale}`}
              className="text-neutral-700 hover:text-primary-600 transition"
            >
              {t('nav.home')}
            </Link>
            <Link
              href={`/${locale}/cart`}
              className="flex items-center gap-2 text-neutral-700 hover:text-primary-600 transition relative"
            >
              <div className="relative">
                <ShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              {t('nav.cart')}
            </Link>
            <button
              onClick={toggleLocale}
              className="flex items-center gap-2 text-neutral-700 hover:text-primary-600 transition"
              aria-label="Toggle language"
            >
              <Globe size={20} />
              {locale === 'en' ? 'עב' : 'EN'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
