import './globals.css';

export const metadata = { title: 'Transport Payments', description: 'Booking and payments' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-white text-slate-900">{children}</body>
    </html>
  );
}
