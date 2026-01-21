"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

interface FabButtonProps {
  href: string;
  label?: string;
}

export function FabButton({ href, label = "추가" }: FabButtonProps) {
  return (
    <Link href={href} style={{ textDecoration: 'none' }}>
      <button
        style={{
          position: 'fixed',
          bottom: '80px',
          right: '16px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: '#000',
          color: 'white',
          border: 'none',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
        aria-label={label}
      >
        <Plus style={{ width: '24px', height: '24px' }} />
      </button>
    </Link>
  );
}
