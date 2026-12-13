'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import BannerSlotRenderer from '@/components/BannerSlotRenderer';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

interface PublicChromeShellProps {
  children: ReactNode;
}

export default function PublicChromeShell({
  children,
}: PublicChromeShellProps) {
  const pathname = usePathname();
  const isAdminRoute = Boolean(pathname && pathname.startsWith('/adminpath'));

  if (isAdminRoute) {
    return <main className="min-h-screen flex-1">{children}</main>;
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <BannerSlotRenderer pathname={pathname}>{children}</BannerSlotRenderer>
      </main>
      <SiteFooter />
    </>
  );
}