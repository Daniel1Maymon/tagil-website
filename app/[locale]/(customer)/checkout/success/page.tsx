'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCart } from '@/lib/cart-context';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutSuccessPage() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const params = useParams();
  const locale = params.locale as string;
  const { clearCart } = useCart();
  const [mounted, setMounted] = useState(false);

  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!mounted) {
      clearCart();
      setMounted(true);
    }
  }, [mounted, clearCart]);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8 flex justify-center">
          <CheckCircle size={80} className="text-green-600" />
        </div>

        <h1 className="text-4xl font-bold mb-4">{t('order.thankYou')}</h1>
        <p className="text-xl text-neutral-600 mb-8">{t('order.confirmation')}</p>

        <div className="bg-white p-8 rounded-lg border border-neutral-200 mb-8">
          <p className="text-neutral-600 mb-4">{t('order.emailSent')}</p>
          <p className="text-sm text-neutral-500">
            {t('order.trackingLink')}
          </p>
        </div>

        <div className="space-y-4">
          <Link
            href={`/${locale}`}
            className="inline-block bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition font-semibold"
          >
            {t('nav.home')}
          </Link>
        </div>
      </div>
    </div>
  );
}
