"use client";

import { useEffect, useState, useCallback } from "react";
import { useCurrentFamily } from "./use-current-family";
import { getChildrenByFamily } from "@/actions/children";
import type { Child } from "@/types/child";

/**
 * Hook to fetch children for current family
 */
export function useChildren() {
  const { family, loading: familyLoading } = useCurrentFamily();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChildren = useCallback(async () => {
    if (familyLoading) {
      return;
    }

    if (!family) {
      setChildren([]);
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const result = await getChildrenByFamily(family.id);

      if (result.success && result.children) {
        setChildren(result.children);
      } else {
        setError(result.error || "아이 목록을 불러오는데 실패했습니다");
      }
    } catch (err) {
      console.error("Failed to fetch children:", err);
      setError("아이 목록을 불러오는데 실패했습니다");
    } finally {
      setLoading(false);
    }
  }, [family, familyLoading]);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  const refetch = useCallback(async () => {
    if (!family) return;

    try {
      setLoading(true);
      const result = await getChildrenByFamily(family.id);

      if (result.success && result.children) {
        setChildren(result.children);
      }
    } catch (err) {
      console.error("Failed to refetch children:", err);
    } finally {
      setLoading(false);
    }
  }, [family]);

  return { children, loading, error, refetch };
}
