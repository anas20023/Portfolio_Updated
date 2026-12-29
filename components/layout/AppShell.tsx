'use client';

import { MotionConfig } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import {Telemetry} from '@/components/Telemetry';
import { Footer, type FooterInfo } from '@/components/layout/Footer';

export function AppShell({ children, name, resumeUrl, info }: { info:FooterInfo; children: React.ReactNode; name: string; resumeUrl: string }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <MotionConfig reducedMotion="user">
      <Telemetry/>
      <Navbar name={name} resumeUrl={resumeUrl} />
      <main id="main" className="min-h-[calc(100svh-10rem)]">
        {children}
      </main>
      <Footer info={info} resumeUrl={resumeUrl} name={name} />
    </MotionConfig>
  );
}

