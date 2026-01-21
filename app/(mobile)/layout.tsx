import { BottomNav } from "@/components/mobile/bottom-nav";

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', background: 'white', minHeight: '100vh' }}>
      <main style={{ paddingBottom: '80px' }}>
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
