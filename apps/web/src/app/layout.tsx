import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Crochet Courses Platform',
  description: 'Learn crochet with expert-led courses',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

