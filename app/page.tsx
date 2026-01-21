import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { LoginButton } from "@/components/landing/login-button";

export default async function Home() {
  const { userId } = await auth();

  // If user is logged in, redirect to dashboard
  if (userId) {
    redirect("/dashboard");
  }

  // Landing page for non-logged in users
  return (
    <div
      style={{
        minHeight: '100dvh',
        width: '100%',
        maxWidth: '480px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        position: 'relative',
        background: '#FDFBF7',
      }}
    >
      {/* Background decorations */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(219, 234, 254, 0.4), rgba(243, 232, 255, 0.2), rgba(255, 237, 213, 0.4))',
          zIndex: 0,
        }}
      />

      {/* Sun decoration */}
      <div
        style={{
          position: 'absolute',
          top: '40px',
          right: '16px',
          fontSize: '60px',
          opacity: 0.8,
          zIndex: 1,
        }}
      >
        ☀️
      </div>

      {/* Cloud decorations */}
      <div
        style={{
          position: 'absolute',
          top: '80px',
          left: '-10px',
          fontSize: '50px',
          opacity: 0.5,
          zIndex: 1,
        }}
      >
        ☁️
      </div>
      <div
        style={{
          position: 'absolute',
          top: '140px',
          right: '-10px',
          fontSize: '60px',
          opacity: 0.3,
          zIndex: 1,
        }}
      >
        ☁️
      </div>

      {/* Star and heart decorations */}
      <div
        style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          fontSize: '24px',
          opacity: 0.6,
          zIndex: 1,
        }}
      >
        ⭐
      </div>
      <div
        style={{
          position: 'absolute',
          top: '120px',
          left: '32px',
          fontSize: '20px',
          opacity: 0.6,
          zIndex: 1,
        }}
      >
        💕
      </div>

      {/* Bear illustration */}
      <div
        style={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 2,
        }}
      >
        {/* Ears */}
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '144px', position: 'absolute', top: '-4px', left: '0' }}>
          <div style={{ width: '32px', height: '32px', background: '#e4cbb4', borderRadius: '50%', border: '4px solid #dcbba0' }} />
          <div style={{ width: '32px', height: '32px', background: '#e4cbb4', borderRadius: '50%', border: '4px solid #dcbba0' }} />
        </div>
        {/* Face */}
        <div
          style={{
            width: '144px',
            height: '128px',
            background: '#e4cbb4',
            borderRadius: '40px',
            border: '4px solid #dcbba0',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            position: 'relative',
            marginTop: '16px',
          }}
        >
          {/* Eyes */}
          <div style={{ display: 'flex', gap: '32px', marginBottom: '8px' }}>
            <div style={{ width: '12px', height: '12px', background: '#334155', borderRadius: '50%' }} />
            <div style={{ width: '12px', height: '12px', background: '#334155', borderRadius: '50%' }} />
          </div>
          {/* Muzzle */}
          <div
            style={{
              width: '56px',
              height: '40px',
              background: '#f3e6d8',
              borderRadius: '50%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: '16px', height: '10px', background: '#334155', borderRadius: '50%', marginBottom: '4px' }} />
            <div style={{ width: '12px', height: '6px', borderBottom: '2px solid #334155', borderRadius: '50%' }} />
          </div>
          {/* Cheeks */}
          <div style={{ position: 'absolute', top: '55%', left: '20px', width: '16px', height: '8px', background: 'rgba(251, 113, 133, 0.3)', borderRadius: '50%' }} />
          <div style={{ position: 'absolute', top: '55%', right: '20px', width: '16px', height: '8px', background: 'rgba(251, 113, 133, 0.3)', borderRadius: '50%' }} />
        </div>
      </div>

      {/* Wave background at bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '55%',
          zIndex: 0,
        }}
      >
        <svg
          style={{ position: 'absolute', bottom: 0, width: '100%', height: '100%', color: 'rgba(136, 191, 190, 0.1)' }}
          preserveAspectRatio="none"
          viewBox="0 0 1440 320"
        >
          <path
            d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,160C960,139,1056,150,1152,160C1248,170,1344,180,1392,185L1440,190L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
            fill="currentColor"
          />
        </svg>
        <svg
          style={{ position: 'absolute', bottom: 0, width: '100%', height: '80%', color: 'rgba(136, 191, 190, 0.2)' }}
          preserveAspectRatio="none"
          viewBox="0 0 1440 320"
        >
          <path
            d="M0,128L48,144C96,160,192,192,288,186.7C384,181,480,139,576,122.7C672,107,768,117,864,138.7C960,160,1056,192,1152,197.3C1248,203,1344,181,1392,170.7L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Gradient overlay at bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '50%',
          background: 'linear-gradient(to top, #FDFBF7 0%, rgba(253, 251, 247, 0.95) 50%, transparent 100%)',
          zIndex: 1,
        }}
      />

      {/* Logo section */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          paddingTop: '64px',
          paddingBottom: '16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(8px)',
            borderRadius: '16px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            border: '1px solid rgba(255, 255, 255, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px',
            fontSize: '32px',
          }}
        >
          👶
        </div>
        <h1
          style={{
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#475569',
          }}
        >
          우리 아이
        </h1>
      </div>

      {/* Spacer */}
      <div style={{ flexGrow: 1 }} />

      {/* Bottom section with text and buttons */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '0 24px 48px',
          gap: '32px',
        }}
      >
        {/* Main heading */}
        <div style={{ textAlign: 'center', maxWidth: '320px' }}>
          <h2
            style={{
              fontSize: '40px',
              lineHeight: 1.1,
              fontWeight: 800,
              color: '#1e293b',
              letterSpacing: '-0.02em',
              marginBottom: '12px',
            }}
          >
            아이의 건강을
            <br />
            <span style={{ color: '#88bfbe', position: 'relative' }}>
              함께 기록해요
            </span>
          </h2>
          <p
            style={{
              color: '#64748b',
              fontSize: '18px',
              fontWeight: 500,
              lineHeight: 1.5,
            }}
          >
            소중한 순간을 가족과 함께 공유하세요
          </p>
        </div>

        {/* Buttons */}
        <div style={{ width: '100%', maxWidth: '320px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <LoginButton />

          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#94a3b8', fontSize: '12px' }}>
              © 2025 봄내AI해적단. All rights reserved.
            </p>
          </div>
        </div>

        {/* Bottom indicator */}
        <div
          style={{
            width: '128px',
            height: '4px',
            background: '#e2e8f0',
            borderRadius: '9999px',
            marginTop: '8px',
          }}
        />
      </div>
    </div>
  );
}
