import { ReactNode } from 'react';
import AdminNavigation from '@/components/admin/AdminNavigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== 'ADMIN') {
    redirect(`/${locale}/auth/login`);
  }

  return (
    <div className="min-h-screen flex">
      <AdminNavigation />
      <main className="flex-1 bg-neutral-50">{children}</main>
    </div>
  );
}
