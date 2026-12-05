import './globals.css';

export const metadata = {
  title: 'InfinityProp | Residential, Commercial & Agricultural Properties',
  description: 'Explore verified residential, commercial and agricultural properties with private admin records powered by Supabase and Auth0.',
  icons: { icon: '/img/favicon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
