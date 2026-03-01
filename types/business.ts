export type OnboardingStep =
  | "account_created"
  | "profile_completed"
  | "identity_verified"
  | "payment_setup"
  | "complete";

export interface Business {
  id: string;
  ownerId: string;
  businessCode: string;
  businessName: string | null;
  businessCategory: string | null;
  businessLocationLat: number | null;
  businessLocationLng: number | null;
  businessLocationAddress: string | null;
  paystackSubaccountCode: string | null;
  settlementBankCode: string | null;
  settlementAccountNumber: string | null;
  settlementAccountName: string | null;
  onboardingStep: OnboardingStep;
  businessVerified: boolean;
  businessVerifiedAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBusinessRequest {
  businessName: string;
  businessCategory: string;
  businessLocationLat?: number | undefined;
  businessLocationLng?: number | undefined;
  businessLocationAddress?: string | undefined;
  copySettlementFrom?: string | undefined;
}

export interface UpdateBusinessRequest {
  businessName?: string | undefined;
  businessCategory?: string | undefined;
  businessLocationLat?: number | undefined;
  businessLocationLng?: number | undefined;
  businessLocationAddress?: string | undefined;
}

export interface PaymentSetupRequest {
  bankCode: string;
  accountNumber: string;
  businessName: string;
}

export interface UpdateSettingsRequest {
  bankCode: string;
  accountNumber: string;
}

export interface SettlementAccount {
  bankCode: string;
  accountNumber: string;
  accountName: string;
  businessId: string;
  businessName: string;
}
