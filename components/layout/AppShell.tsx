'use client';

import { MotionConfig } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export function AppShell({ children, name, resumeUrl }: { children: React.ReactNode; name: string; resumeUrl: string }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <MotionConfig reducedMotion="user">
      <Navbar name={name} resumeUrl={resumeUrl} />
      <main id="main" className="min-h-[calc(100svh-10rem)]">
        {children}
      </main>
      <Footer name={name} />
    </MotionConfig>
  );
}

