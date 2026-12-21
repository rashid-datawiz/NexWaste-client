import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import { Toaster } from 'sonner';
import { AiChatWidget } from '@/components/ai/ai-chat-widget';
import { AuthProvider } from '@/providers/auth-provider';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'NexWaste — Smart Waste Collection & Recycling Platform',
    template: '%s | NexWaste',
  },
  description:
    'Responsible waste collection, verified per-kilogram pricing, transparent sorting, and measurable closed-loop community recycling.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="min-h-screen flex flex-col bg-white text-ink-body antialiased">
        <AuthProvider>
          {children}
          <AiChatWidget />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#064b2a',
                border: '1px solid #65b741',
                color: '#ffffff',
                fontFamily: 'var(--font-sans)',
                fontSize: '13.5px',
                borderRadius: '3px',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
