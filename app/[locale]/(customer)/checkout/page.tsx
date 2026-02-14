'use client';

import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { useTranslations } from 'next-intl';
import { useParams, useRouter } from 'next/navigation';
import { formatPrice } from '@/lib/utils';
import { Calendar } from 'lucide-react';

export default function CheckoutPage() {
  const t = useTranslations();
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const { items, getCartTotal } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'PICKUP' | 'DELIVERY'>('PICKUP');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [fulfillmentDate, setFulfillmentDate] = useState('');
  const [fulfillmentTime, setFulfillmentTime] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [couponError, setCouponError] = useState('');

  if (items.length === 0) {
    router.push(`/${locale}/cart`);
    return null;
  }

  const subtotal = getCartTotal();
  const total = subtotal - discount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    setCouponError('');
    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, orderTotal: subtotal }),
      });

      const data = await response.json();

      if (!response.ok) {
        setCouponError(data.error || t('checkout.invalidCoupon'));
        return;
      }

      setAppliedCoupon(data.coupon);
      setDiscount(data.discount);
    } catch (err) {
      setCouponError(t('checkout.invalidCoupon'));
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscount(0);
    setCouponCode('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate delivery address
    if (fulfillmentType === 'DELIVERY' && !deliveryAddress.trim()) {
      setError(t('checkout.deliveryAddressRequired') || 'Delivery address is required');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          customerName,
          customerEmail,
          customerPhone,
          fulfillmentType,
          deliveryAddress: fulfillmentType === 'DELIVERY' ? deliveryAddress : null,
          fulfillmentDate,
          fulfillmentTime,
          couponId: appliedCoupon?.id,
          locale,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Something went wrong');
        setLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch (err) {
      setError('Something went wrong');
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-8">{t('checkout.title')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div>
            )}

            <div className="bg-white p-6 rounded-lg border border-neutral-200">
              <h2 className="text-xl font-semibold mb-4">{t('checkout.customerInfo')}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {t('auth.name')} *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-neutral-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {t('auth.email')} *
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    required
                    className="w-full px-4 py-2 border border-neutral-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {t('checkout.phoneOptional')}
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-4 py-2 border border-neutral-300 rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border border-neutral-200">
              <h2 className="text-xl font-semibold mb-4">{t('checkout.fulfillment')}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    {t('checkout.fulfillmentType')} *
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('PICKUP')}
                      className={`p-4 border-2 rounded-lg transition ${
                        fulfillmentType === 'PICKUP'
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-neutral-300'
                      }`}
                    >
                      {t('checkout.pickup')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillmentType('DELIVERY')}
                      className={`p-4 border-2 rounded-lg transition ${
                        fulfillmentType === 'DELIVERY'
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-neutral-300'
                      }`}
                    >
                      {t('checkout.delivery')}
                    </button>
                  </div>
                </div>

                {fulfillmentType === 'DELIVERY' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {t('checkout.deliveryAddress')} *
                    </label>
                    <textarea
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      required
                      rows={3}
                      className="w-full px-4 py-2 border border-neutral-300 rounded-lg"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {t('checkout.fulfillmentDate')} *
                    </label>
                    <input
                      type="date"
                      value={fulfillmentDate}
                      onChange={(e) => setFulfillmentDate(e.target.value)}
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-4 py-2 border border-neutral-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      {t('checkout.fulfillmentTime')} *
                    </label>
                    <select
                      value={fulfillmentTime}
                      onChange={(e) => setFulfillmentTime(e.target.value)}
                      required
                      className="w-full px-4 py-2 border border-neutral-300 rounded-lg"
                    >
                      <option value="">Select time</option>
                      <option value="09:00-12:00">09:00-12:00</option>
                      <option value="12:00-15:00">12:00-15:00</option>
                      <option value="15:00-18:00">15:00-18:00</option>
                      <option value="18:00-21:00">18:00-21:00</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg border border-neutral-200">
              <h2 className="text-xl font-semibold mb-4">{t('checkout.couponCode')}</h2>
              {!appliedCoupon ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder={t('checkout.couponCode')}
                    className="flex-1 px-4 py-2 border border-neutral-300 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="px-6 py-2 bg-neutral-200 hover:bg-neutral-300 rounded-lg transition"
                  >
                    {t('checkout.applyCoupon')}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-green-50 p-4 rounded-lg">
                  <div>
                    <span className="font-semibold">{appliedCoupon.code}</span>
                    <span className="text-sm text-neutral-600 ms-2">
                      (-{formatPrice(discount, locale)})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-red-600 hover:text-red-700"
                  >
                    {t('checkout.removeCoupon')}
                  </button>
                </div>
              )}
              {couponError && (
                <p className="text-red-600 text-sm mt-2">{couponError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-lg"
            >
              {loading ? t('common.loading') : t('checkout.placeOrder')}
            </button>
          </form>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-lg border border-neutral-200 sticky top-24">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

            <div className="space-y-3 mb-6">
              {items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span>{formatPrice(item.total, locale)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t">
              <div className="flex justify-between text-neutral-600">
                <span>{t('cart.subtotal')}</span>
                <span>{formatPrice(subtotal, locale)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>{t('checkout.discount')}</span>
                  <span>-{formatPrice(discount, locale)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>{t('cart.total')}</span>
                <span className="text-primary-600">{formatPrice(total, locale)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
