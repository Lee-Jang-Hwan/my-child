"use client";

import { SignedOut, SignInButton, SignedIn, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { Button } from "@/components/ui/button";

// Routes that use their own header (hide Navbar)
const MOBILE_ROUTES = [
  "/",
  "/dashboard",
  "/children",
  "/posts",
  "/family",
  "/settings",
  "/onboarding",
  "/invite",
  "/sign-in",
  "/sign-up",
];

const Navbar = () => {
  const pathname = usePathname();

  // Hide navbar on mobile routes (they have their own header)
  const isMobileRoute = MOBILE_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(route + "/")
  );

  if (isMobileRoute) {
    return null;
  }

  return (
    <header className="flex justify-between items-center p-4 gap-4 h-16 max-w-7xl mx-auto">
      <Link href="/" className="text-2xl font-bold">
        우리 아이 건강 노트
      </Link>
      <div className="flex gap-4 items-center">
        <SignedOut>
          <SignInButton mode="modal">
            <Button>로그인</Button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    </header>
  );
};

export default Navbar;
