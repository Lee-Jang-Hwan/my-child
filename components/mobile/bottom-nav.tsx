"use client";

import dynamic from "next/dynamic";

// Dynamic import with ssr: false to completely prevent server-side rendering
// This eliminates hydration mismatches
const BottomNavClient = dynamic(
  () => import("./bottom-nav-client").then((mod) => mod.BottomNavClient),
  {
    ssr: false,
    loading: () => (
      <nav
        style={{
          position: 'fixed',
          bottom: '0px',
          left: '0px',
          right: '0px',
          height: '64px',
          backgroundColor: 'white',
          borderTop: '1px solid #e5e7eb',
          zIndex: 9999,
        }}
      />
    )
  }
);

export function BottomNav() {
  return <BottomNavClient />;
}
