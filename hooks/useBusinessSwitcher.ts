import { useEffect } from "react";
import { useBusinessStore } from "@/stores/business.store";
import { useBusinesses } from "./useBusinesses";
import type { Business } from "@/types/business";

export function useBusinessSwitcher() {
  const { data: businesses } = useBusinesses();
  const activeBusinessId = useBusinessStore((s) => s.activeBusinessId);
  const setActiveBusinessId = useBusinessStore((s) => s.setActiveBusinessId);

  // Auto-select first business if none active
  useEffect(() => {
    if (!activeBusinessId && businesses && businesses.length > 0) {
      setActiveBusinessId(businesses[0].id);
    }
  }, [activeBusinessId, businesses, setActiveBusinessId]);

  const activeBusiness: Business | null =
    businesses?.find((b) => b.id === activeBusinessId) ?? businesses?.[0] ?? null;

  return {
    businesses: businesses ?? [],
    activeBusiness,
    activeBusinessId: activeBusiness?.id ?? null,
    setActiveBusinessId,
  };
}
