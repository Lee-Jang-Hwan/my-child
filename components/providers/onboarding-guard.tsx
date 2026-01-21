"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useCurrentFamily } from "@/hooks/use-current-family";
import { Loader2 } from "lucide-react";

interface OnboardingGuardProps {
  children: React.ReactNode;
}

const ONBOARDING_PATH = "/onboarding";
const PUBLIC_PATHS = ["/", "/sign-in", "/sign-up", "/invite"];

/**
 * Component that redirects users to onboarding if they haven't set up their family
 */
export function OnboardingGuard({ children }: OnboardingGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isSignedIn, isLoaded: userLoaded } = useUser();
  const { family, loading: familyLoading } = useCurrentFamily();
  const [isReady, setIsReady] = useState(false);

  console.log("[OnboardingGuard] State:", {
    pathname,
    userLoaded,
    isSignedIn,
    familyLoading,
    hasFamily: !!family,
    familyId: family?.id,
    isReady
  });

  useEffect(() => {
    console.log("[OnboardingGuard] useEffect running");

    // Skip for public paths - always ready
    const isPublicPath = PUBLIC_PATHS.some(
      (path) => pathname === path || pathname?.startsWith("/invite/")
    );
    if (isPublicPath) {
      console.log("[OnboardingGuard] Public path, setting ready");
      setIsReady(true);
      return;
    }

    // Skip if already on onboarding - always ready
    if (pathname === ONBOARDING_PATH) {
      console.log("[OnboardingGuard] On onboarding, setting ready");
      setIsReady(true);
      return;
    }

    // Wait for Clerk to load
    if (!userLoaded) {
      console.log("[OnboardingGuard] Waiting for Clerk to load");
      return;
    }

    // If not signed in, let the page handle redirect
    if (!isSignedIn) {
      console.log("[OnboardingGuard] Not signed in, setting ready");
      setIsReady(true);
      return;
    }

    // Wait for family loading to complete
    if (familyLoading) {
      console.log("[OnboardingGuard] Waiting for family data to load");
      return;
    }

    // If signed in but no family, redirect to onboarding
    if (!family) {
      console.log("[OnboardingGuard] Signed in but no family, redirecting to onboarding");
      router.push(ONBOARDING_PATH);
      return;
    }

    // User is signed in and has a family - ready to show content
    console.log("[OnboardingGuard] All checks passed, setting ready");
    setIsReady(true);
  }, [userLoaded, familyLoading, isSignedIn, family, pathname, router]);

  // Show loading spinner while checking
  if (!isReady && pathname !== ONBOARDING_PATH) {
    console.log("[OnboardingGuard] Not ready, showing loading");
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <p className="text-sm text-gray-500">로딩 중...</p>
        </div>
      </div>
    );
  }

  console.log("[OnboardingGuard] Rendering children");
  return <>{children}</>;
}
