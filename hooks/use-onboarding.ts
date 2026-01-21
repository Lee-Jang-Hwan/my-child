"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useCurrentFamily } from "./use-current-family";

interface UseOnboardingResult {
  needsOnboarding: boolean;
  isLoading: boolean;
  checkOnboarding: () => void;
}

/**
 * Hook to check if user needs to complete onboarding
 * Redirects to /onboarding if user has no family
 */
export function useOnboarding(autoRedirect: boolean = true): UseOnboardingResult {
  const router = useRouter();
  const { isSignedIn, isLoaded: userLoaded } = useUser();
  const { family, loading: familyLoading } = useCurrentFamily();
  const [hasChecked, setHasChecked] = useState(false);

  const isLoading = !userLoaded || familyLoading;
  const needsOnboarding = userLoaded && isSignedIn && !familyLoading && !family;

  useEffect(() => {
    if (isLoading || hasChecked) return;

    if (autoRedirect && needsOnboarding) {
      setHasChecked(true);
      router.push("/onboarding");
    } else if (!needsOnboarding) {
      setHasChecked(true);
    }
  }, [isLoading, needsOnboarding, autoRedirect, router, hasChecked]);

  const checkOnboarding = () => {
    setHasChecked(false);
  };

  return {
    needsOnboarding,
    isLoading,
    checkOnboarding,
  };
}
