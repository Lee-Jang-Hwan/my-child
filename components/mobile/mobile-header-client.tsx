"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

interface MobileHeaderClientProps {
  title: string;
  showBack?: boolean;
  rightAction?: ReactNode;
}

export function MobileHeaderClient({ title, showBack = false, rightAction }: MobileHeaderClientProps) {
  const router = useRouter();

  return (
    <header
      style={{
        position: 'sticky',
        top: '0px',
        zIndex: 40,
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
      }}
    >
      <div style={{ maxWidth: '480px', margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '56px',
            padding: '0 16px',
          }}
        >
          {/* Left section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '32px' }}>
            {showBack && (
              <button
                type="button"
                onClick={() => router.back()}
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                <ChevronLeft style={{ width: '20px', height: '20px', color: '#374151' }} />
              </button>
            )}
          </div>

          {/* Center section */}
          <h1 style={{ fontSize: '18px', fontWeight: 600, color: '#000', margin: 0 }}>
            {title}
          </h1>

          {/* Right section */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '32px',
              justifyContent: 'flex-end',
            }}
          >
            {rightAction || null}
          </div>
        </div>
      </div>
    </header>
  );
}
