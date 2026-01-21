"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Baby, Plus, Settings } from "lucide-react";

const navItems = [
  {
    label: "홈",
    href: "/dashboard",
    icon: Home,
  },
  {
    label: "아이들",
    href: "/children",
    icon: Baby,
  },
  {
    label: "추가",
    href: "/posts/new",
    icon: Plus,
  },
  {
    label: "설정",
    href: "/settings",
    icon: Settings,
  },
];

export function BottomNavClient() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        position: 'fixed',
        bottom: '0px',
        left: '0px',
        right: '0px',
        zIndex: 9999,
        backgroundColor: 'white',
        borderTop: '1px solid #e5e7eb',
      }}
    >
      <div style={{ maxWidth: '480px', margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            height: '64px',
          }}
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  flex: 1,
                  height: '100%',
                  textDecoration: 'none',
                  color: isActive ? '#000' : '#6b7280',
                  transition: 'color 0.2s',
                }}
              >
                <Icon style={{ width: '24px', height: '24px' }} />
                <span style={{ fontSize: '12px', fontWeight: 500 }}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
