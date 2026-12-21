import type { ReactNode } from 'react';
import { Footer } from './footer';
import { Navbar } from './navbar';

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-ink-body">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
