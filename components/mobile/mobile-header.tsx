"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

interface MobileHeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: ReactNode;
}

// Dynamic import with ssr: false to completely prevent server-side rendering
// This eliminates hydration mismatches
const MobileHeaderClient = dynamic(
  () => import("./mobile-header-client").then((mod) => mod.MobileHeaderClient),
  {
    ssr: false,
    loading: () => (
      <header
        style={{
          height: '56px',
          background: 'white',
          borderBottom: '1px solid #e5e7eb',
        }}
      />
    )
  }
);

export function MobileHeader({ title, showBack = false, rightAction }: MobileHeaderProps) {
  return <MobileHeaderClient title={title} showBack={showBack} rightAction={rightAction} />;
}
