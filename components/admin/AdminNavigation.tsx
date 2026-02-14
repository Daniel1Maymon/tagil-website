'use client';

import { useTranslations } from 'next-intl';
import { useParams, usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShoppingBag, Package, Tag, LayoutDashboard, Globe } from 'lucide-react';

export default function AdminNavigation() {
  const t = useTranslations();
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const locale = params.locale as string;

  const toggleLocale = () => {
    const newLocale = locale === 'en' ? 'he' : 'en';
    const newPathname = pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(newPathname);
  };

  const navItems = [
    {
      href: `/${locale}/admin/dashboard`,
      icon: LayoutDashboard,
      label: t('admin.dashboard'),
    },
    {
      href: `/${locale}/admin/products`,
      icon: Package,
      label: t('admin.products'),
    },
    {
      href: `/${locale}/admin/coupons`,
      icon: Tag,
      label: t('admin.coupons'),
    },
  ];

  return (
    <aside className="w-64 bg-white border-e border-neutral-200 flex flex-col">
      <div className="p-6 border-b border-neutral-200">
        <h1 className="text-2xl font-bold text-primary-600">{t('common.siteName')}</h1>
        <p className="text-sm text-neutral-600 mt-1">{t('admin.dashboard')}</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 font-semibold'
                      : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <Icon size={20} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-neutral-200 space-y-2">
        <button
          onClick={toggleLocale}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded transition"
        >
          <Globe size={16} />
          {locale === 'en' ? 'עברית' : 'English'}
        </button>
        <Link
          href={`/${locale}`}
          className="block text-center text-sm text-neutral-600 hover:text-neutral-900"
        >
          {t('admin.backToSite')}
        </Link>
      </div>
    </aside>
  );
}
