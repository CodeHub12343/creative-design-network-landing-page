'use client';

import type { ReactNode } from 'react';

import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Shell } from '@/styles/primitives';

/**
 * The mobile column every page lives in: 390px artboards, fluid to 430px,
 * centred on wider screens. `bare` drops the header and footer for the
 * focused order screens, which carry their own chrome.
 */
export function Screen({
  children,
  bare,
  header = true,
  footer = true,
}: {
  children: ReactNode;
  bare?: boolean;
  header?: boolean;
  footer?: boolean;
}) {
  return (
    <Shell>
      {!bare && header && <SiteHeader />}
      {children}
      {!bare && footer && <SiteFooter />}
    </Shell>
  );
}
