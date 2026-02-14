import { ReactNode } from 'react';
import Navigation from '@/components/customer/Navigation';

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">{children}</main>
      <footer className="bg-neutral-100 border-t border-neutral-200 py-8">
        <div className="container mx-auto px-4 text-center text-neutral-600">
          <p>&copy; {new Date().getFullYear()} Tagil. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
