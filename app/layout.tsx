import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tagil - Homemade Cakes',
  description: 'Order delicious homemade cakes',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
