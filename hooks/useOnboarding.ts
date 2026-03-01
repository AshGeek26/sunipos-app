import { useMemo } from "react";
import type { Owner } from "@/types/owner";
import type { Business, OnboardingStep } from "@/types/business";

export type WizardStep = "profile" | "identity" | "business" | "payment" | "cashiers" | "complete";

export function useOnboarding(
  owner: Owner | undefined,
  businesses: Business[] | undefined,
) {
  return useMemo(() => {
    if (!owner) return { step: "profile" as WizardStep, business: null };

    // Has owner filled profile?
    if (!owner.fullName || !owner.phone) {
      return { step: "profile" as WizardStep, business: null };
    }

    // Is identity verified?
    if (!owner.identityVerified) {
      return { step: "identity" as WizardStep, business: null };
    }

    // Any businesses?
    const biz = businesses?.[0] ?? null;
    if (!biz) {
      return { step: "business" as WizardStep, business: null };
    }

    // Payment setup done?
    if (!biz.paystackSubaccountCode) {
      return { step: "payment" as WizardStep, business: biz };
    }

    // If onboardingStep isn't "complete", show cashiers step
    if (biz.onboardingStep !== "complete") {
      return { step: "cashiers" as WizardStep, business: biz };
    }

    return { step: "complete" as WizardStep, business: biz };
  }, [owner, businesses]);
}
