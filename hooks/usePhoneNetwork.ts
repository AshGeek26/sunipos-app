import { useMemo } from "react";
import { detectProvider } from "@/lib/validation";
import type { MobileProvider } from "@/types/transaction";

export function usePhoneNetwork(phone: string): MobileProvider | null {
  return useMemo(() => detectProvider(phone), [phone]);
}
