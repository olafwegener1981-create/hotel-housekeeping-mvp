import './globals.css';

export const metadata = {
  title: 'Grand Hotel – Housekeeping MVP',
  description: 'Smart Housekeeping & Guest Preferences Prototype',
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body className="antialiased">{children}</body>
    </html>
  );
}
