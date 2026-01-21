"use client";

import { SignInButton } from "@clerk/nextjs";

export function LoginButton() {
  return (
    <SignInButton mode="modal">
      <button
        style={{
          width: '100%',
          background: '#88bfbe',
          color: 'white',
          fontSize: '18px',
          fontWeight: 700,
          height: '64px',
          borderRadius: '9999px',
          boxShadow: '0 10px 25px rgba(136, 191, 190, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.3s',
        }}
      >
        <span>로그인</span>
        <span style={{ fontSize: '20px' }}>→</span>
      </button>
    </SignInButton>
  );
}
