import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { Toaster } from 'sonner';
import { AiChatWidget } from '@/components/ai/ai-chat-widget';
import { AuthProvider } from '@/providers/auth-provider';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'NexWaste — Smart Waste Collection & Recycling Platform',
    template: '%s | NexWaste',
  },
  description:
    'Engineered waste collection, verified per-kilogram pricing, transparent sorting, and closed-loop community recycling.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} dark`}>
      <body className="min-h-screen flex flex-col bg-canvas text-ink selection:bg-brand-green/25">
        <AuthProvider>
          {children}
          <AiChatWidget />
          <Toaster
            theme="dark"
            position="top-right"
            toastOptions={{
              style: {
                background: '#08162b',
                border: '1px solid #2b4a70',
                color: '#f2f6fb',
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
