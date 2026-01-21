"use client";

import { useEffect, useState, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import { getFamilyByOwner, getFamilyByMember } from "@/actions/families";
import type { FamilyWithMembers } from "@/types/family";

/**
 * Hook to get current user's family
 * First checks if user is an owner, then checks if they're a member
 */
export function useCurrentFamily() {
  const { user, isLoaded } = useUser();
  const [family, setFamily] = useState<FamilyWithMembers | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFamily = useCallback(async () => {
    if (!isLoaded) {
      console.log("[useCurrentFamily] Clerk not loaded yet");
      return;
    }

    if (!user) {
      console.log("[useCurrentFamily] No user, setting loading to false");
      setLoading(false);
      setFamily(null);
      return;
    }

    console.log("[useCurrentFamily] Starting fetch for user:", user.id);

    try {
      setError(null);

      // Try as owner first
      console.log("[useCurrentFamily] Trying getFamilyByOwner");
      const ownerResult = await getFamilyByOwner(user.id);
      console.log("[useCurrentFamily] Owner result:", JSON.stringify(ownerResult, null, 2));

      if (ownerResult.success && ownerResult.family) {
        console.log("[useCurrentFamily] Found family as owner:", ownerResult.family.id);
        setFamily(ownerResult.family);
        setLoading(false);
        return;
      }

      // Try as member
      console.log("[useCurrentFamily] Trying getFamilyByMember");
      const memberResult = await getFamilyByMember(user.id);
      console.log("[useCurrentFamily] Member result:", JSON.stringify(memberResult, null, 2));

      if (memberResult.success && memberResult.family) {
        console.log("[useCurrentFamily] Found family as member:", memberResult.family.id);
        setFamily(memberResult.family);
        setLoading(false);
        return;
      }

      // No family found
      console.log("[useCurrentFamily] No family found for user");
      setFamily(null);
      setLoading(false);
    } catch (err) {
      console.error("[useCurrentFamily] Error fetching family:", err);
      setError("가족 정보를 불러오는데 실패했습니다");
      setFamily(null);
      setLoading(false);
    }
  }, [user, isLoaded]);

  useEffect(() => {
    fetchFamily();
  }, [fetchFamily]);

  const refetch = useCallback(() => {
    setLoading(true);
    fetchFamily();
  }, [fetchFamily]);

  return { family, loading, error, refetch };
}
