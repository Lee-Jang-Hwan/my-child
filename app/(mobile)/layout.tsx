import { BottomNav } from "@/components/mobile/bottom-nav";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', background: 'white', minHeight: '100vh' }}>
      <main className="mobile-content" style={{ paddingBottom: '80px', paddingTop: 0 }}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
