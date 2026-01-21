"use client";

import { useState, useEffect, useCallback } from "react";

interface MobileDetectResult {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  width: number;
  height: number;
  orientation: "portrait" | "landscape";
  isTouchDevice: boolean;
}

const MOBILE_BREAKPOINT = 640;  // sm
const TABLET_BREAKPOINT = 1024; // lg

/**
 * Hook for detecting mobile viewport and device characteristics
 *
 * @example
 * const { isMobile, isTablet, orientation } = useMobileDetect();
 *
 * if (isMobile) {
 *   // Render mobile-specific UI
 * }
 */
export function useMobileDetect(): MobileDetectResult {
  const [state, setState] = useState<MobileDetectResult>(() => {
    // SSR-safe initial state
    if (typeof window === "undefined") {
      return {
        isMobile: true, // Default to mobile for SSR
        isTablet: false,
        isDesktop: false,
        width: 0,
        height: 0,
        orientation: "portrait",
        isTouchDevice: false,
      };
    }

    return getDeviceInfo();
  });

  const handleResize = useCallback(() => {
    setState(getDeviceInfo());
  }, []);

  useEffect(() => {
    // Set initial state on mount
    setState(getDeviceInfo());

    // Debounced resize handler
    let timeoutId: ReturnType<typeof setTimeout>;
    const debouncedResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(handleResize, 100);
    };

    window.addEventListener("resize", debouncedResize);
    window.addEventListener("orientationchange", handleResize);

    return () => {
      window.removeEventListener("resize", debouncedResize);
      window.removeEventListener("orientationchange", handleResize);
      clearTimeout(timeoutId);
    };
  }, [handleResize]);

  return state;
}

/**
 * Get current device information
 */
function getDeviceInfo(): MobileDetectResult {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const isMobile = width < MOBILE_BREAKPOINT;
  const isTablet = width >= MOBILE_BREAKPOINT && width < TABLET_BREAKPOINT;
  const isDesktop = width >= TABLET_BREAKPOINT;
  const orientation = width > height ? "landscape" : "portrait";
  const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;

  return {
    isMobile,
    isTablet,
    isDesktop,
    width,
    height,
    orientation,
    isTouchDevice,
  };
}

/**
 * Simple hook that only returns isMobile boolean
 * Use this for simple mobile/desktop branching
 */
export function useIsMobile(): boolean {
  const { isMobile } = useMobileDetect();
  return isMobile;
}

/**
 * Hook that returns true if device has touch capability
 */
export function useIsTouchDevice(): boolean {
  const { isTouchDevice } = useMobileDetect();
  return isTouchDevice;
}

/**
 * Hook for responsive breakpoint detection
 * Returns current breakpoint name based on Tailwind CSS defaults
 */
export function useBreakpoint(): "xs" | "sm" | "md" | "lg" | "xl" | "2xl" {
  const { width } = useMobileDetect();

  if (width < 640) return "xs";
  if (width < 768) return "sm";
  if (width < 1024) return "md";
  if (width < 1280) return "lg";
  if (width < 1536) return "xl";
  return "2xl";
}

/**
 * Check if current viewport matches a media query
 *
 * @example
 * const isLargeScreen = useMediaQuery("(min-width: 1024px)");
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    setMatches(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, [query]);

  return matches;
}
